import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ClipboardCheck, Truck, User } from "lucide-react";
import { getShipments, assignShipment } from "../../../services/shipmentService";
import { getDrivers } from "../../../services/driverService";
import { getVehicles } from "../../../services/vehicleService";
import Button from "../../../components/ui/Button";
import { InlineAlert, PageHeader } from "../../../components/ui/Feedback";
import { FormField, selectClass } from "../../../components/ui/FormField";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

export default function AssignShipment() {
  useDocumentTitle("Dispatch Assignments");
  const [searchParams] = useSearchParams();
  const requestedShipmentId = searchParams.get("shipmentId") || "";

  const [shipments, setShipments] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [form, setForm] = useState({
    shipment_id: "",
    driver_id: "",
    vehicle_id: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadOptions() {
      try {
        const [shipmentResult, driverResult, vehicleResult] = await Promise.all(
          [getShipments(), getDrivers(), getVehicles()],
        );
        if (ignore) return;

        const shipmentRows =
          shipmentResult.shipments ||
          shipmentResult.data?.shipments ||
          shipmentResult.data ||
          [];
        const driverRows =
          driverResult.drivers ||
          driverResult.data?.drivers ||
          driverResult.data ||
          [];
        const vehicleRows =
          vehicleResult.vehicles ||
          vehicleResult.data?.vehicles ||
          vehicleResult.data ||
          [];

        const pendingShipments = shipmentRows.filter(
          (item) => item.status === "pending",
        );
        setShipments(pendingShipments);
        setForm((current) => ({
          ...current,
          shipment_id: pendingShipments.some(
            (item) => String(item.id) === requestedShipmentId,
          )
            ? requestedShipmentId
            : current.shipment_id,
        }));

        setDrivers(
          driverRows.filter(
            (driver) =>
              driver.status === "available" && driver.is_active === true,
          ),
        );

        setVehicles(
          vehicleRows.filter((vehicle) => vehicle.status === "available"),
        );
      } catch (err) {
        if (!ignore) setError(err.message || "Unable to load assignment options.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadOptions();

    return () => {
      ignore = true;
    };
  }, [requestedShipmentId]);

  const selectedShipment = shipments.find(
    (shipment) => String(shipment.id) === form.shipment_id,
  );
  const selectedDriver = drivers.find(
    (driver) => String(driver.id) === form.driver_id,
  );

  const eligibleVehicles = useMemo(() => {
    if (!selectedShipment) return vehicles;

    return vehicles.filter((vehicle) => {
      if (
        vehicle.capacity_kg === null ||
        vehicle.capacity_kg === undefined ||
        selectedShipment.weight_kg === null ||
        selectedShipment.weight_kg === undefined
      ) {
        return true;
      }

      return Number(vehicle.capacity_kg) >= Number(selectedShipment.weight_kg);
    });
  }, [vehicles, selectedShipment]);

  const selectedVehicle = eligibleVehicles.find(
    (vehicle) => String(vehicle.id) === form.vehicle_id,
  );

  const hasCapacityComparison =
    selectedShipment?.weight_kg != null &&
    selectedVehicle?.capacity_kg != null &&
    Number(selectedVehicle.capacity_kg) > 0;

  const capacityPercent = hasCapacityComparison
    ? Math.min(
        100,
        Math.round(
          (Number(selectedShipment.weight_kg) /
            Number(selectedVehicle.capacity_kg)) *
            100,
        ),
      )
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await assignShipment(form.shipment_id, {
        driver_id: Number(form.driver_id),
        vehicle_id: Number(form.vehicle_id),
      });

      setSuccess(
        `Assigned ${selectedShipment?.tracking_number || "shipment"} successfully.`,
      );

      setShipments((current) =>
        current.filter((item) => String(item.id) !== form.shipment_id),
      );
      setDrivers((current) =>
        current.filter((driver) => String(driver.id) !== form.driver_id),
      );
      setVehicles((current) =>
        current.filter((vehicle) => String(vehicle.id) !== form.vehicle_id),
      );

      setForm({
        shipment_id: "",
        driver_id: "",
        vehicle_id: "",
      });
    } catch (err) {
      setError(err.message || "Unable to assign shipment.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5" aria-busy="true">
        <div className="h-14 w-64 animate-pulse rounded-lg bg-slate-200/70" />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white" />
          <div className="h-80 animate-pulse rounded-lg border border-slate-200 bg-white" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/shipments"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
      >
        <ArrowLeft size={15} />
        Back to shipments
      </Link>

      <PageHeader
        title="Dispatch assignments"
        description="Link one pending shipment with an available driver and suitable vehicle."
      />

      {error && (
        <InlineAlert tone="error" className="mt-5">
          {error}
        </InlineAlert>
      )}

      {success && (
        <InlineAlert tone="success" className="mt-5">
          {success}
        </InlineAlert>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-lg border border-slate-200 bg-white p-6"
        >
          <FormField
            label="Pending shipment"
            required
            hint={
              shipments.length === 0
                ? "No pending shipments available to assign."
                : `${shipments.length} pending shipment${shipments.length === 1 ? "" : "s"} awaiting dispatch.`
            }
          >
            {(id) => (
              <select
                id={id}
                required
                value={form.shipment_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    shipment_id: e.target.value,
                    vehicle_id: "",
                  })
                }
                className={selectClass}
              >
                <option value="">Select a pending shipment</option>
                {shipments.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.tracking_number} — {item.origin} to {item.destination}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <FormField
            label="Available driver"
            required
            hint={
              !drivers.length
                ? "No active available drivers right now."
                : `${drivers.length} active driver${drivers.length === 1 ? "" : "s"} ready.`
            }
          >
            {(id) => (
              <select
                id={id}
                required
                value={form.driver_id}
                onChange={(e) =>
                  setForm({ ...form, driver_id: e.target.value })
                }
                className={selectClass}
              >
                <option value="">Select an available driver</option>
                {drivers.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.full_name} — {driver.phone}
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <FormField
            label="Eligible vehicle"
            required
            hint={
              selectedShipment && !eligibleVehicles.length
                ? "No available vehicle has sufficient known capacity for this shipment."
                : "Filtered automatically when shipment weight and vehicle capacity are both recorded."
            }
          >
            {(id) => (
              <select
                id={id}
                required
                value={form.vehicle_id}
                onChange={(e) =>
                  setForm({ ...form, vehicle_id: e.target.value })
                }
                className={selectClass}
              >
                <option value="">Select an available vehicle</option>
                {eligibleVehicles.map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>
                    {vehicle.plate_no} — {vehicle.type || "Vehicle"} (
                    {vehicle.capacity_kg == null
                      ? "capacity unspecified"
                      : `${Number(vehicle.capacity_kg).toLocaleString()} kg`}
                    )
                  </option>
                ))}
              </select>
            )}
          </FormField>

          <div className="border-t border-slate-100 pt-5">
            <Button
              type="submit"
              size="lg"
              loading={saving}
              disabled={
                !form.shipment_id || !form.driver_id || !form.vehicle_id
              }
              className="w-full"
            >
              {saving ? "Assigning..." : "Confirm assignment"}
            </Button>
          </div>
        </form>

        {/* Live assignment summary */}
        <aside className="rounded-lg border border-slate-200 bg-white p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <ClipboardCheck size={17} className="text-blue-700" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900">
              Assignment summary
            </h2>
          </div>

          <div className="mt-5 space-y-5 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">Shipment</p>
              {selectedShipment ? (
                <div className="mt-1">
                  <p className="font-mono text-[13px] font-semibold text-slate-900">
                    {selectedShipment.tracking_number}
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    {selectedShipment.origin} → {selectedShipment.destination}
                  </p>
                  <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                    Weight:{" "}
                    {selectedShipment.weight_kg != null
                      ? `${Number(selectedShipment.weight_kg).toLocaleString()} kg`
                      : "Not specified"}
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-slate-400">Not selected</p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <User size={13} aria-hidden="true" />
                Driver
              </p>
              {selectedDriver ? (
                <div className="mt-1">
                  <p className="font-semibold text-slate-900">
                    {selectedDriver.full_name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedDriver.phone} · License {selectedDriver.license_no}
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-slate-400">Not selected</p>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Truck size={13} aria-hidden="true" />
                Vehicle
              </p>
              {selectedVehicle ? (
                <div className="mt-1">
                  <p className="font-mono text-[13px] font-semibold text-slate-900">
                    {selectedVehicle.plate_no}
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedVehicle.type || "Vehicle"} ·{" "}
                    {selectedVehicle.capacity_kg != null
                      ? `${Number(selectedVehicle.capacity_kg).toLocaleString()} kg capacity`
                      : "Capacity not specified"}
                  </p>
                </div>
              ) : (
                <p className="mt-1 text-slate-400">Not selected</p>
              )}
            </div>

            {hasCapacityComparison && (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3.5">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-800">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Load capacity fit
                  </span>
                  <span className="tabular-nums">{capacityPercent}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${capacityPercent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs tabular-nums text-emerald-700">
                  {Number(selectedShipment.weight_kg).toLocaleString()} kg of{" "}
                  {Number(selectedVehicle.capacity_kg).toLocaleString()} kg
                </p>
              </div>
            )}

            <p className="border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
              Confirming commits the shipment, driver, and vehicle together in
              one transaction. All three statuses update immediately.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
