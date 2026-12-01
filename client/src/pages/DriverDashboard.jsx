import { useEffect, useState } from "react";
import { Truck, RefreshCw } from "lucide-react";
import {
  getShipments,
  updateShipmentStatus,
} from "../services/shipmentService";
import StatusBadge from "../components/common/StatusBadge";

const nextStatuses = {
  assigned: ["picked_up"],
  picked_up: ["in_transit"],
  in_transit: ["delivered", "failed"],
};

export default function DriverDashboard() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await getShipments();
      setShipments(
        result.shipments || result.data?.shipments || result.data || [],
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (shipment, status) => {
    let note = "";
    if (status === "failed") {
      note = window.prompt("Explain why delivery failed:") || "";
      if (!note.trim()) return;
    }

    setBusyId(shipment.id);
    setError("");
    try {
      await updateShipmentStatus(shipment.id, status, note);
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

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Driver workspace</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            My Deliveries
          </h1>
          <p className="mt-2 text-slate-500">
            Review assigned shipments and update delivery progress.
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
        >
          <RefreshCw size={16} /> Refresh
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
                <p className="font-bold text-slate-900">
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
              </div>
              <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                {(nextStatuses[shipment.status] || []).map((status) => (
                  <button
                    key={status}
                    disabled={busyId === shipment.id}
                    onClick={() => updateStatus(shipment, status)}
                    className={`rounded-lg px-4 py-2.5 text-sm font-bold ${
                      status === "failed"
                        ? "border border-red-200 text-red-700 hover:bg-red-50"
                        : "bg-blue-700 text-white hover:bg-blue-800"
                    }`}
                  >
                    {busyId === shipment.id
                      ? "Updating..."
                      : `Mark ${status.replaceAll("_", " ")}`}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
