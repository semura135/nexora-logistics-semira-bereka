import { useCallback, useEffect, useRef, useState } from "react";
import {
  Package,
  Clock3,
  Truck,
  CheckCircle2,
  RefreshCw,
  XCircle,
  AlertTriangle,
  Users,
  CarFront,
  PackageCheck,
  Activity,
} from "lucide-react";
import { getDashboardSummary } from "../../services/dashboardService";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../lib/formatters";

const cards = [
  { label: "Total Shipments", key: "total_shipments", icon: Package },
  { label: "Active Shipments", key: "active_shipments", icon: Activity },
  { label: "Pending", key: "pending_shipments", icon: Clock3 },
  { label: "Assigned", key: "assigned_shipments", icon: PackageCheck },
  { label: "Picked Up", key: "picked_up_shipments", icon: Truck },
  { label: "In Transit", key: "in_transit_shipments", icon: Truck },
  { label: "Delivered", key: "delivered_shipments", icon: CheckCircle2 },
  { label: "Cancelled", key: "cancelled_shipments", icon: XCircle },
  { label: "Failed", key: "failed_shipments", icon: AlertTriangle },
  { label: "Available Drivers", key: "available_drivers", icon: Users },
  { label: "Busy Drivers", key: "busy_drivers", icon: Users },
  { label: "Inactive Drivers", key: "inactive_drivers", icon: Users },
  { label: "Available Vehicles", key: "available_vehicles", icon: CarFront },
  { label: "In-use Vehicles", key: "in_use_vehicles", icon: CarFront },
  { label: "Unavailable Vehicles", key: "unavailable_vehicles", icon: CarFront },
];

async function fetchDashboardData() {
  const result = await getDashboardSummary();
  return result.data || result.summary || result;
}

export default function Dashboard() {
  const isMountedRef = useRef(true);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    if (!isMountedRef.current) return;

    setLoading(true);
    setError("");

    try {
      const data = await fetchDashboardData();
      if (!isMountedRef.current) return;

      setSummary(data);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message || "Unable to load dashboard.");
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    let ignore = false;

    async function fetchInitialDashboard() {
      try {
        const data = await fetchDashboardData();
        if (!ignore) {
          setSummary(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Unable to load dashboard.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitialDashboard();

    return () => {
      ignore = true;
      isMountedRef.current = false;
    };
  }, []);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Overview</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            A snapshot of your logistics operations.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-10 text-slate-500">Loading dashboard...</p>
      ) : summary ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, key, icon: Icon }) => (
            <div
              key={key}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">{label}</p>
                <span className="rounded-lg bg-blue-50 p-3 text-blue-700">
                  <Icon size={21} />
                </span>
              </div>

              <p className="mt-5 text-3xl font-extrabold text-slate-900">
                {summary[key] ?? "—"}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Operations overview
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Manage shipments, coordinate assignments, and monitor delivery
          operations from one workspace.
        </p>
      </div>

      {summary && (
        <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">
              Recent shipments
            </h2>
          </div>

          {summary.recent_shipments?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Tracking number</th>
                    <th className="px-6 py-4">Receiver</th>
                    <th className="px-6 py-4">Destination</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {summary.recent_shipments.map((shipment) => (
                    <tr key={shipment.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {shipment.tracking_number}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {shipment.receiver_name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {shipment.destination}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={shipment.status} />
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {formatDate(shipment.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-6 py-8 text-sm text-slate-500">
              No shipments have been created yet.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
