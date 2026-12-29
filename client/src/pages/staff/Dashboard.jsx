import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Package, RefreshCw } from "lucide-react";
import { getDashboardSummary } from "../../services/dashboardService";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/ui/Button";
import {
  EmptyState,
  InlineAlert,
  PageHeader,
} from "../../components/ui/Feedback";
import { formatDate } from "../../lib/formatters";
import useDocumentTitle from "../../hooks/useDocumentTitle";

async function fetchDashboardData() {
  const result = await getDashboardSummary();
  return result.data || result.summary || result;
}

function DistributionBar({ title, totalLabel, total, segments }) {
  const safeTotal = Number(total) || 0;

  return (
    <section className="flex flex-col rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <span className="text-xs font-medium tabular-nums text-slate-500">
          {safeTotal} {totalLabel}
        </span>
      </div>

      {/* Stacked proportion bar from real counts */}
      <div
        className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
        role="img"
        aria-label={`${title}: ${segments.map((s) => `${s.label} ${s.value}`).join(", ")}`}
      >
        {safeTotal > 0 &&
          segments.map((seg) => {
            if (!seg.value) return null;
            const pct = (seg.value / safeTotal) * 100;
            return (
              <span
                key={seg.label}
                style={{ width: `${pct}%` }}
                className={`${seg.bar} h-full transition-all duration-300`}
                title={`${seg.label}: ${seg.value}`}
              />
            );
          })}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between gap-2">
            <dt className="flex min-w-0 items-center gap-2 text-slate-600">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${seg.bar}`}
                aria-hidden="true"
              />
              <span className="truncate">{seg.label}</span>
            </dt>
            <dd className="font-semibold tabular-nums text-slate-900">
              {seg.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mt-6 space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-lg border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-44 animate-pulse rounded-lg border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-slate-200 bg-white" />
    </div>
  );
}

export default function Dashboard() {
  useDocumentTitle("Dashboard");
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

  const driverTotal = summary
    ? (summary.available_drivers || 0) +
      (summary.busy_drivers || 0) +
      (summary.inactive_drivers || 0)
    : 0;

  const vehicleTotal = summary
    ? (summary.available_vehicles || 0) +
      (summary.in_use_vehicles || 0) +
      (summary.unavailable_vehicles || 0)
    : 0;

  const attentionCount = summary
    ? (summary.pending_shipments || 0) + (summary.failed_shipments || 0)
    : 0;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Operational snapshot across shipments, drivers, and vehicles."
        actions={
          <Button
            variant="secondary"
            onClick={loadDashboard}
            loading={loading}
          >
            {!loading && <RefreshCw size={15} />}
            Refresh
          </Button>
        }
      />

      {error && (
        <InlineAlert tone="error" className="mt-5">
          {error}
        </InlineAlert>
      )}

      {loading && !summary ? (
        <DashboardSkeleton />
      ) : summary ? (
        <div className="mt-6 space-y-6">
          {/* Primary headline KPI strip */}
          <div className="grid divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">
                Total shipments
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                {summary.total_shipments ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {summary.cancelled_shipments ?? 0} cancelled
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">
                Active shipments
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-slate-900">
                {summary.active_shipments ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {summary.in_transit_shipments ?? 0} in transit
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">Delivered</p>
              <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-emerald-700">
                {summary.delivered_shipments ?? 0}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Completed deliveries
              </p>
            </div>

            <div className="p-5">
              <p className="text-xs font-medium text-slate-500">
                Needs attention
              </p>
              <p
                className={`mt-2 text-3xl font-bold tracking-tight tabular-nums ${
                  attentionCount > 0 ? "text-amber-700" : "text-slate-900"
                }`}
              >
                {attentionCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {summary.pending_shipments ?? 0} pending ·{" "}
                {summary.failed_shipments ?? 0} failed
              </p>
            </div>
          </div>

          {/* Real-data proportional distribution bars */}
          <div className="grid gap-4 lg:grid-cols-3">
            <DistributionBar
              title="Shipment lifecycle"
              totalLabel="total"
              total={summary.total_shipments ?? 0}
              segments={[
                {
                  label: "Pending",
                  value: summary.pending_shipments ?? 0,
                  bar: "bg-amber-500",
                },
                {
                  label: "Assigned",
                  value: summary.assigned_shipments ?? 0,
                  bar: "bg-blue-600",
                },
                {
                  label: "Picked up",
                  value: summary.picked_up_shipments ?? 0,
                  bar: "bg-blue-400",
                },
                {
                  label: "In transit",
                  value: summary.in_transit_shipments ?? 0,
                  bar: "bg-sky-500",
                },
                {
                  label: "Delivered",
                  value: summary.delivered_shipments ?? 0,
                  bar: "bg-emerald-500",
                },
                {
                  label: "Cancelled",
                  value: summary.cancelled_shipments ?? 0,
                  bar: "bg-slate-400",
                },
                {
                  label: "Failed",
                  value: summary.failed_shipments ?? 0,
                  bar: "bg-red-500",
                },
              ]}
            />

            <DistributionBar
              title="Driver readiness"
              totalLabel="drivers"
              total={driverTotal}
              segments={[
                {
                  label: "Available",
                  value: summary.available_drivers ?? 0,
                  bar: "bg-emerald-500",
                },
                {
                  label: "Busy",
                  value: summary.busy_drivers ?? 0,
                  bar: "bg-sky-500",
                },
                {
                  label: "Inactive",
                  value: summary.inactive_drivers ?? 0,
                  bar: "bg-slate-400",
                },
              ]}
            />

            <DistributionBar
              title="Vehicle availability"
              totalLabel="vehicles"
              total={vehicleTotal}
              segments={[
                {
                  label: "Available",
                  value: summary.available_vehicles ?? 0,
                  bar: "bg-emerald-500",
                },
                {
                  label: "In use",
                  value: summary.in_use_vehicles ?? 0,
                  bar: "bg-sky-500",
                },
                {
                  label: "Unavailable",
                  value: summary.unavailable_vehicles ?? 0,
                  bar: "bg-slate-400",
                },
              ]}
            />
          </div>

          {/* Recent shipments */}
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">
                Recent shipments
              </h2>
              <Link
                to="/shipments"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
              >
                View all
                <ArrowRight size={13} />
              </Link>
            </div>

            {summary.recent_shipments?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-3">Tracking number</th>
                      <th className="px-5 py-3">Receiver</th>
                      <th className="px-5 py-3">Destination</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {summary.recent_shipments.map((shipment) => (
                      <tr
                        key={shipment.id}
                        className="transition-colors hover:bg-slate-50"
                      >
                        <td className="px-5 py-3.5 font-mono text-[13px] font-medium text-slate-900">
                          {shipment.tracking_number}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700">
                          {shipment.receiver_name}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {shipment.destination}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={shipment.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right tabular-nums text-slate-500">
                          {formatDate(shipment.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={Package}
                title="No shipments yet"
                description="Created shipments will appear here once registered."
                action={
                  <Button to="/shipments/new" size="sm">
                    Create shipment
                  </Button>
                }
              />
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
