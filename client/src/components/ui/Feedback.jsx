import { AlertCircle, CheckCircle2, Info } from "lucide-react";

export function PageHeader({ title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );
}

const ALERT_STYLES = {
  error: {
    box: "border-red-200 bg-red-50 text-red-800",
    icon: AlertCircle,
    role: "alert",
  },
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
    role: "status",
  },
  info: {
    box: "border-blue-200 bg-blue-50 text-blue-800",
    icon: Info,
    role: "status",
  },
};

export function InlineAlert({ tone = "info", children, className = "" }) {
  const config = ALERT_STYLES[tone] || ALERT_STYLES.info;
  const Icon = config.icon;

  return (
    <div
      role={config.role}
      className={`flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-sm leading-5 ${config.box} ${className}`}
    >
      <Icon size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {Icon && (
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingRows({ rows = 5, columns = 5 }) {
  return (
    <tbody className="divide-y divide-slate-100" aria-busy="true">
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr key={rowIdx}>
          {Array.from({ length: columns }).map((__, colIdx) => (
            <td key={colIdx} className="px-4 py-4">
              <div
                className="h-4 animate-pulse rounded bg-slate-100"
                style={{ width: colIdx === 0 ? "72%" : "58%" }}
              />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}
