import { formatStatus } from "../../lib/formatters";

export default function StatusBadge({ status }) {
  const styles = {
    pending: "bg-amber-50 text-amber-700",
    assigned: "bg-blue-50 text-blue-700",
    picked_up: "bg-indigo-50 text-indigo-700",
    in_transit: "bg-cyan-50 text-cyan-700",
    delivered: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-red-50 text-red-700",
    failed: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || "bg-slate-100 text-slate-700"}`}
    >
      {formatStatus(status)}
    </span>
  );
}
