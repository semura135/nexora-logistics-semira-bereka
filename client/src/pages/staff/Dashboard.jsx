import { useCallback, useEffect, useState } from "react";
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
} from "lucide-react";
import { getDashboardSummary } from "../../services/dashboardService";

const cards = [
  { label: "Total Shipments", key: "total_shipments", icon: Package },
  { label: "Pending", key: "pending_shipments", icon: Clock3 },
  { label: "Assigned", key: "assigned_shipments", icon: PackageCheck },
  { label: "Picked Up", key: "picked_up_shipments", icon: Truck },
  { label: "In Transit", key: "in_transit_shipments", icon: Truck },
  { label: "Delivered", key: "delivered_shipments", icon: CheckCircle2 },
  { label: "Cancelled", key: "cancelled_shipments", icon: XCircle },
  { label: "Failed", key: "failed_shipments", icon: AlertTriangle },
  { label: "Available Drivers", key: "available_drivers", icon: Users },
  { label: "Available Vehicles", key: "available_vehicles", icon: CarFront },
];

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getDashboardSummary();
      setSummary(result.data || result.summary || result);
    } catch (err) {
      setError(err.message || "Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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
    </div>
  );
}
