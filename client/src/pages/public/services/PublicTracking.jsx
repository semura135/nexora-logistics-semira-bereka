import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Search,
  XCircle,
} from "lucide-react";

import { trackShipment } from "../../../services/trackingService";
import StatusBadge from "../../../components/common/StatusBadge";
import PublicNavbar from "../../../components/common/PublicNavbar";
import PublicFooter from "../../../components/common/PublicFooter";
import Button from "../../../components/ui/Button";
import { InlineAlert } from "../../../components/ui/Feedback";
import { formatStatus } from "../../../lib/formatters";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

const MILESTONES = [
  { key: "pending", label: "Pending" },
  { key: "assigned", label: "Assigned" },
  { key: "picked_up", label: "Picked Up" },
  { key: "in_transit", label: "In Transit" },
  { key: "delivered", label: "Delivered" },
];

export default function PublicTracking() {
  useDocumentTitle("Track Shipment");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [shipment, setShipment] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const number = trackingNumber.trim();

    if (!number) {
      setError("Please enter your tracking number.");
      setShipment(null);
      return;
    }

    setLoading(true);
    setError("");
    setShipment(null);

    try {
      const result = await trackShipment(number);

      if (!result.success || !result.data) {
        throw new Error(result.message || "Shipment not found.");
      }

      setShipment(result.data);
    } catch (err) {
      if (err.status === 404) {
        setError(
          "Tracking number not found. Check the full NX- code and try again.",
        );
      } else if (err.status === 429) {
        setError("Too many requests. Please wait a moment and try again.");
      } else {
        setError(
          err.message || "Unable to retrieve shipment information. Try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const currentStageIndex = shipment
    ? MILESTONES.findIndex((m) => m.key === shipment.status)
    : -1;
  const isTerminalIssue =
    shipment && ["cancelled", "failed"].includes(shipment.status);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <div className="relative bg-slate-950">
        <PublicNavbar />
        <div className="mx-auto max-w-3xl px-5 pb-12 pt-28 text-center text-white sm:px-6 lg:pt-32">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Track your shipment
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
            Enter your tracking reference to view the current recorded status
            and chronological timeline. No account required.
          </p>
        </div>
      </div>

      <main className="flex-1 px-5 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-3xl">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex h-11 flex-1 items-center gap-2.5 px-2.5">
              <Search size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
              <input
                type="text"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                placeholder="NX- followed by 32 hex characters"
                aria-label="Tracking number"
                className="w-full min-w-0 bg-transparent font-mono text-sm text-slate-900 outline-none placeholder:font-sans placeholder:text-slate-400"
                required
              />
            </div>

            <Button type="submit" size="lg" loading={loading}>
              {loading ? "Searching..." : "Track shipment"}
            </Button>
          </form>

          <p className="mt-2.5 text-center text-xs text-slate-500">
            Displays recorded statuses and timestamps only. Private contact
            details are never shown.
          </p>

          {error && (
            <InlineAlert tone="error" className="mt-6">
              {error}
            </InlineAlert>
          )}

          {shipment && (
            <section className="mt-7 overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    Tracking number
                  </p>
                  <h2 className="mt-1 break-all font-mono text-base font-bold text-slate-900 sm:text-lg">
                    {shipment.tracking_number}
                  </h2>
                </div>
                <StatusBadge status={shipment.status} />
              </div>

              {/* Progress milestones */}
              <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-5">
                {isTerminalIssue ? (
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-red-700">
                    {shipment.status === "cancelled" ? (
                      <XCircle size={18} aria-hidden="true" />
                    ) : (
                      <AlertTriangle size={18} aria-hidden="true" />
                    )}
                    Shipment marked as {formatStatus(shipment.status)}.
                  </div>
                ) : (
                  <ol className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {MILESTONES.map((step, index) => {
                      const reached =
                        currentStageIndex >= 0 && index <= currentStageIndex;
                      const current = index === currentStageIndex;
                      return (
                        <li
                          key={step.key}
                          className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5"
                        >
                          <span
                            className={`h-2 w-full max-w-[32px] rounded-full sm:max-w-none ${
                              reached ? "bg-blue-700" : "bg-slate-200"
                            }`}
                            aria-hidden="true"
                          />
                          <span
                            className={`text-xs ${
                              current
                                ? "font-bold text-blue-700"
                                : reached
                                  ? "font-medium text-slate-800"
                                  : "text-slate-400"
                            }`}
                          >
                            {step.label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>

              {/* Route details */}
              <div className="grid gap-5 border-b border-slate-200 px-6 py-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-blue-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">Origin</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {shipment.origin || "Not available"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-blue-700" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Destination
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {shipment.destination || "Not available"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status history */}
              <div className="px-6 py-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Status history
                </h3>

                {shipment.timeline?.length ? (
                  <ol className="mt-4 space-y-4">
                    {shipment.timeline.map((event, index) => (
                      <li key={event.id || index} className="flex gap-3.5">
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                            index === 0
                              ? "bg-blue-50 text-blue-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {index === 0 ? (
                            <CheckCircle2 size={16} aria-hidden="true" />
                          ) : (
                            <Clock3 size={16} aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {formatStatus(event.status)}
                          </p>
                          <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                            {new Date(event.changed_at).toLocaleString()}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">
                    Current status: {formatStatus(shipment.status)}
                  </p>
                )}
              </div>
            </section>
          )}

          {!shipment && !error && !loading && (
            <div className="mt-10 rounded-lg border border-dashed border-slate-300 bg-white/70 px-6 py-8 text-center">
              <Package size={24} className="mx-auto text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-slate-700">
                Have questions about a shipment?
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Reach out to our team via the{" "}
                <Link
                  to="/#contact"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  contact form
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
