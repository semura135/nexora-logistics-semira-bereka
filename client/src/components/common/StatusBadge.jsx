import { formatStatus } from "../../lib/formatters";

const STATUS_STYLES = {
  // Shipments
  pending: {
    pill: "bg-amber-50 text-amber-800 ring-amber-200/80",
    dot: "bg-amber-500",
  },
  assigned: {
    pill: "bg-blue-50 text-blue-700 ring-blue-200/80",
    dot: "bg-blue-600",
  },
  picked_up: {
    pill: "bg-blue-50 text-blue-700 ring-blue-200/80",
    dot: "bg-blue-600",
  },
  in_transit: {
    pill: "bg-sky-50 text-sky-700 ring-sky-200/80",
    dot: "bg-sky-500",
  },
  delivered: {
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dot: "bg-emerald-500",
  },
  cancelled: {
    pill: "bg-red-50 text-red-700 ring-red-200/80",
    dot: "bg-red-500",
  },
  failed: {
    pill: "bg-red-50 text-red-700 ring-red-200/80",
    dot: "bg-red-500",
  },

  // Drivers, Vehicles & Accounts
  available: {
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dot: "bg-emerald-500",
  },
  active: {
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dot: "bg-emerald-500",
  },
  busy: {
    pill: "bg-sky-50 text-sky-700 ring-sky-200/80",
    dot: "bg-sky-500",
  },
  in_use: {
    pill: "bg-sky-50 text-sky-700 ring-sky-200/80",
    dot: "bg-sky-500",
  },
  inactive: {
    pill: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
  unavailable: {
    pill: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },

  // Contact & Inbox
  new: {
    pill: "bg-blue-50 text-blue-700 ring-blue-200/80",
    dot: "bg-blue-600",
  },
  read: {
    pill: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
  replied: {
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dot: "bg-emerald-500",
  },
  sent: {
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    dot: "bg-emerald-500",
  },
};

const FALLBACK = {
  pill: "bg-slate-100 text-slate-600 ring-slate-200",
  dot: "bg-slate-400",
};

export default function StatusBadge({ status, label }) {
  const normalized = String(status || "").toLowerCase();
  const style = STATUS_STYLES[normalized] || FALLBACK;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.pill}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`}
        aria-hidden="true"
      />
      {label || formatStatus(status)}
    </span>
  );
}
