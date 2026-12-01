import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, RefreshCw } from "lucide-react";
import { getShipments, cancelShipment } from "../services/shipmentService";
import StatusBadge from "../components/common/StatusBadge";
import { formatDate } from "../lib/formatters";

export default function Shipments() {
  const [shipments, setShipments] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadShipments = async () => {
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
    loadShipments();
  }, []);

  const handleCancel = async (shipment) => {
    const reason = window.prompt("Enter a reason for cancellation:");
    if (!reason?.trim()) return;

    try {
      await cancelShipment(shipment.id, reason.trim());
      await loadShipments();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = shipments.filter((item) =>
    [item.tracking_number, item.origin, item.destination, item.status].some(
      (value) =>
        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase()),
    ),
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Operations</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Shipments
          </h1>
          <p className="mt-2 text-slate-500">
            View and manage registered shipments.
          </p>
        </div>
        <Link
          to="/shipments/new"
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800"
        >
          <Plus size={18} /> New Shipment
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex h-11 min-w-60 flex-1 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 sm:max-w-sm">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shipments..."
            className="w-full text-sm outline-none"
          />
        </div>
        <button
          onClick={loadShipments}
          className="flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4">Tracking number</th>
              <th className="px-5 py-4">Route</th>
              <th className="px-5 py-4">Created</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-5 py-10 text-center text-slate-500"
                >
                  Loading shipments...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-5 py-10 text-center text-slate-500"
                >
                  No shipments found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-bold text-slate-900">
                    {item.tracking_number}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {item.origin} → {item.destination}
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    {formatDate(item.created_at)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-4">
                    {["pending", "assigned"].includes(item.status) && (
                      <button
                        onClick={() => handleCancel(item)}
                        className="font-semibold text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
