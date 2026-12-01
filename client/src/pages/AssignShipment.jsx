import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Truck } from "lucide-react";
import { getShipments, assignShipment } from "../services/shipmentService";
import { getDrivers } from "../services/driverService";

export default function AssignShipment() {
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
    async function loadOptions() {
      try {
        const [shipmentResult, driverResult] = await Promise.all([
          getShipments(),
          getDrivers(),
        ]);

        const shipmentRows =
          shipmentResult.shipments ||
          shipmentResult.data?.shipments ||
          shipmentResult.data ||
          [];

        setShipments(shipmentRows.filter((item) => item.status === "pending"));
        setDrivers(driverResult.drivers || driverResult.data?.drivers || []);

        const vehicleResult = await fetch(
          `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/vehicles`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("nexora_token")}`,
            },
          },
        );

        const vehicleData = await vehicleResult.json();
        if (!vehicleResult.ok)
          throw new Error(vehicleData.message || "Could not load vehicles.");
        setVehicles(
          vehicleData.vehicles ||
            vehicleData.data?.vehicles ||
            vehicleData.data ||
            [],
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadOptions();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await assignShipment(form.shipment_id, {
        driver_id: form.driver_id,
        vehicle_id: form.vehicle_id,
      });
      setSuccess("Shipment assigned successfully.");
      setForm({ shipment_id: "", driver_id: "", vehicle_id: "" });
      setShipments((current) =>
        current.filter((item) => String(item.id) !== form.shipment_id),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const selectClass =
    "h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-600";

  if (loading)
    return <p className="text-slate-500">Loading assignment options...</p>;

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/shipments"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
      >
        <ArrowLeft size={17} /> Back to shipments
      </Link>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          Delivery coordination
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Assign shipment
        </h1>
        <p className="mt-2 text-slate-500">
          Select a pending shipment, driver, and available vehicle.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-7 rounded-xl border border-slate-200 bg-white p-6 md:p-8"
      >
        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        {success && (
          <p className="mb-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            {success}
          </p>
        )}

        <div className="mb-6 flex items-center gap-3 rounded-lg bg-blue-50 p-4 text-blue-800">
          <Truck size={22} />
          <p className="text-sm font-medium">
            An assignment connects one shipment with a driver and vehicle.
          </p>
        </div>

        <label className="mb-5 block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Shipment
          </span>
          <select
            required
            value={form.shipment_id}
            onChange={(e) => setForm({ ...form, shipment_id: e.target.value })}
            className={selectClass}
          >
            <option value="">Select a pending shipment</option>
            {shipments.map((item) => (
              <option key={item.id} value={item.id}>
                {item.tracking_number} · {item.origin} to {item.destination}
              </option>
            ))}
          </select>
        </label>

        <label className="mb-5 block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Driver
          </span>
          <select
            required
            value={form.driver_id}
            onChange={(e) => setForm({ ...form, driver_id: e.target.value })}
            className={selectClass}
          >
            <option value="">Select a driver</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.full_name || driver.name || `Driver ${driver.id}`}
              </option>
            ))}
          </select>
        </label>

        <label className="mb-7 block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Vehicle
          </span>
          <select
            required
            value={form.vehicle_id}
            onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
            className={selectClass}
          >
            <option value="">Select a vehicle</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.plate_number ||
                  vehicle.registration_number ||
                  vehicle.name ||
                  `Vehicle ${vehicle.id}`}
              </option>
            ))}
          </select>
        </label>

        <button
          disabled={saving || !shipments.length}
          className="w-full rounded-lg bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {saving ? "Assigning..." : "Confirm assignment"}
        </button>
        {!shipments.length && (
          <p className="mt-3 text-center text-sm text-slate-500">
            There are no pending shipments to assign.
          </p>
        )}
      </form>
    </div>
  );
}
