import { useEffect, useState } from "react";
import { Package, Clock3, Truck, CheckCircle2, RefreshCw } from "lucide-react";
import { getDashboardSummary } from "../services/dashboardService";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardSummary()
      .then((result) => setSummary(result.data || result.summary || result))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: "Total Shipments", key: "totalShipments", icon: Package },
    { label: "Pending", key: "pendingShipments", icon: Clock3 },
    { label: "In Transit", key: "inTransitShipments", icon: Truck },
    { label: "Delivered", key: "deliveredShipments", icon: CheckCircle2 },
  ];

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
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-10 text-slate-500">Loading dashboard...</p>
      ) : (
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
                {summary?.[key] ??
                  summary?.[key.replace("Shipments", "")] ??
                  "—"}
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Operations overview
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Use the navigation to manage shipments, create new deliveries, and
          coordinate driver assignments.
        </p>
      </div>
    </div>
  );
}
