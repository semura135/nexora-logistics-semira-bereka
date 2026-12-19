import { useEffect, useRef, useState } from "react";
import { Truck, RefreshCw } from "lucide-react";
import {
  getMyShipments,
  updateShipmentStatus,
} from "../../services/shipmentService";
import StatusBadge from "../../components/common/StatusBadge";

const nextStatuses = {
  assigned: ["picked_up"],
  picked_up: ["in_transit", "failed"],
  in_transit: ["delivered", "failed"],
};

const workflowStatuses = ["picked_up", "in_transit", "delivered", "failed"];

async function fetchDriverDashboardData() {
  const result = await getMyShipments();

  return {
    driver: result.driver,
    shipments:
      result.shipments || result.data?.shipments || result.data || [],
  };
}

export default function DriverDashboard() {
  const isMountedRef = useRef(true);
  const [driver, setDriver] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [failureShipmentId, setFailureShipmentId] = useState(null);
  const [failureNote, setFailureNote] = useState("");

  const load = async () => {
    if (!isMountedRef.current) return;

    setLoading(true);
    setError("");

    try {
      const data = await fetchDriverDashboardData();
      if (!isMountedRef.current) return;

      setDriver(data.driver);
      setShipments(data.shipments);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    let ignore = false;

    async function fetchInitialData() {
      try {
        const data = await fetchDriverDashboardData();
        if (!ignore) {
          setDriver(data.driver);
          setShipments(data.shipments);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitialData();

    return () => {
      ignore = true;
      isMountedRef.current = false;
    };
  }, []);

  const updateStatus = async (shipment, status) => {
    const note = status === "failed" ? failureNote.trim() : "";

    if (status === "failed" && !note) {
      setError("Please explain why the delivery failed.");
      return;
    }

    setBusyId(shipment.id);
    setError("");

    try {
      await updateShipmentStatus(shipment.id, status, note);

      setFailureShipmentId(null);
      setFailureNote("");

      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const activeShipments = shipments.filter((item) =>
    ["assigned", "picked_up", "in_transit"].includes(item.status),
  );

  const openFailureForm = (shipmentId) => {
    setFailureShipmentId(shipmentId);
    setFailureNote("");
    setError("");
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Driver workspace</p>

          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            My Deliveries
          </h1>

          <p className="mt-2 text-slate-500">
            Review your assigned shipments and update delivery progress.
          </p>
          {driver && (
            <p className="mt-2 text-sm text-slate-600">
              {driver.full_name} · License: {driver.license_no}
            </p>
          )}
        </div>

        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-slate-500">Loading deliveries...</p>
      ) : activeShipments.length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-10 text-center">
          <Truck className="mx-auto text-slate-400" size={35} />

          <h2 className="mt-4 font-bold text-slate-900">
            No active deliveries
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Your assigned deliveries will appear here.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 xl:grid-cols-2">
          {activeShipments.map((shipment) => (
            <article
              key={shipment.id}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="break-all font-bold text-slate-900">
                  {shipment.tracking_number}
                </p>

                <StatusBadge status={shipment.status} />
              </div>

              <div className="my-6 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Origin
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {shipment.origin}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Destination
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {shipment.destination}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Receiver
                  </p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {shipment.receiver_name}
                  </p>
                </div>
              </div>

              <div className="mb-5 rounded-lg bg-slate-50 p-3">
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Assigned vehicle
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {shipment.vehicle_plate || "Vehicle information unavailable"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                {workflowStatuses.map((status) => {
                  const isNextStatus =
                    nextStatuses[shipment.status]?.includes(status) ?? false;

                  return (
                    <button
                      key={status}
                      disabled={!isNextStatus || busyId === shipment.id}
                      onClick={() =>
                        status === "failed"
                          ? openFailureForm(shipment.id)
                          : updateStatus(shipment, status)
                      }
                      className={`rounded-lg px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50 ${
                        status === "failed"
                          ? "border border-red-200 text-red-700 enabled:hover:bg-red-50"
                          : "bg-blue-700 text-white enabled:hover:bg-blue-800"
                      }`}
                    >
                      {busyId === shipment.id && isNextStatus
                        ? "Updating..."
                        : `Mark ${status
                            .replaceAll("_", " ")
                            .replace(/\b\w/g, (letter) => letter.toUpperCase())}`}
                    </button>
                  );
                })}
              </div>

              {failureShipmentId === shipment.id && (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <label className="block text-sm font-semibold text-slate-700">
                    Why did this delivery fail?
                  </label>

                  <textarea
                    value={failureNote}
                    onChange={(e) => setFailureNote(e.target.value)}
                    rows={3}
                    maxLength={1000}
                    placeholder="Explain the reason for the failed delivery..."
                    className="mt-2 w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-600"
                  />

                  <div className="mt-3 flex gap-2">
                    <button
                      disabled={busyId === shipment.id || !failureNote.trim()}
                      onClick={() => updateStatus(shipment, "failed")}
                      className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      Confirm failure
                    </button>

                    <button
                      disabled={busyId === shipment.id}
                      onClick={() => {
                        setFailureShipmentId(null);
                        setFailureNote("");
                      }}
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
