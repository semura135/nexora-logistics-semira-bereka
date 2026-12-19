import { useState } from "react";
import { Search, Package, MapPin, CheckCircle2, Clock3 } from "lucide-react";

import { trackShipment } from "../../../services/trackingService";
import StatusBadge from "../../../components/common/StatusBadge";
import PublicNavbar from "../../../components/common/PublicNavbar";
import { formatStatus } from "../../../lib/formatters";

export default function PublicTracking() {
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
        setError("Tracking number not found. Please check the number and try again.");
      } else if (err.status === 429) {
        setError("Too many requests. Please try again shortly.");
      } else {
        setError(
          err.message || "Unable to retrieve shipment information. Try again.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      {/* Dark navigation background */}
      <div className="h-24 bg-slate-950" />

      <main className="px-5 py-16">
        <div className="mx-auto max-w-3xl">
          {/* Page introduction */}
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-white shadow-lg shadow-blue-700/20">
              <Package size={27} />
            </div>

            <p className="mt-6 text-sm font-bold uppercase tracking-widest text-blue-700">
              Shipment tracking
            </p>

            <h1 className="mt-3 text-4xl font-extrabold text-slate-900">
              Track your shipment
            </h1>

            <p className="mt-3 text-slate-500">
              Enter your tracking number to check the latest delivery status.
            </p>
          </div>

          {/* Tracking form */}
          <form
            onSubmit={handleSubmit}
            className="mt-9 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
          >
            <div className="flex h-12 flex-1 items-center gap-3 px-3">
              <Search size={20} className="shrink-0 text-slate-400" />

              <input
                type="text"
                value={trackingNumber}
                onChange={(event) => setTrackingNumber(event.target.value)}
                placeholder="NX- followed by 32 hexadecimal characters"
                aria-label="Tracking number"
                className="w-full min-w-0 text-sm outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-12 rounded-lg bg-blue-700 px-7 font-bold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Searching..." : "Track shipment"}
            </button>
          </form>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Shipment result */}
          {shipment && (
            <section className="mt-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Tracking number
                  </p>

                  <h2 className="mt-1 break-all text-xl font-extrabold text-slate-900">
                    {shipment.tracking_number}
                  </h2>
                </div>

                <StatusBadge status={shipment.status} />
              </div>

              {/* Route information */}
              <div className="grid gap-5 py-6 sm:grid-cols-2">
                <div className="flex gap-3">
                  <MapPin className="shrink-0 text-blue-700" />

                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Origin
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {shipment.origin || "Not available"}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <MapPin className="shrink-0 text-blue-700" />

                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Destination
                    </p>

                    <p className="mt-1 font-semibold text-slate-800">
                      {shipment.destination || "Not available"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Shipment history */}
              <div className="border-t border-slate-100 pt-6">
                <h3 className="mb-5 font-bold text-slate-900">
                  Shipment history
                </h3>

                {shipment.timeline?.length ? (
                  <div className="space-y-5">
                    {shipment.timeline.map((event, index) => (
                      <div key={event.id || index} className="flex gap-4">
                        <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                          {index === 0 ? (
                            <CheckCircle2 size={18} />
                          ) : (
                            <Clock3 size={18} />
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {formatStatus(event.status)}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            {new Date(event.changed_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    Current status: {formatStatus(shipment.status)}
                  </p>
                )}
              </div>
            </section>
          )}

          <div className="mt-8 text-center">
            <a
              href="/"
              className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              ← Return to homepage
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
