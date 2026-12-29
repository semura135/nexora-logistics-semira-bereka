import { useEffect, useRef, useState } from "react";
import { RefreshCw, Truck } from "lucide-react";
import {
  getMyShipments,
  updateShipmentStatus,
} from "../../services/shipmentService";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/ui/Button";
import {
  EmptyState,
  InlineAlert,
  PageHeader,
} from "../../components/ui/Feedback";
import { textareaClass } from "../../components/ui/FormField";
import { formatDate, formatStatus } from "../../lib/formatters";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const NEXT_STATUSES = {
  assigned: ["picked_up"],
  picked_up: ["in_transit", "failed"],
  in_transit: ["delivered", "failed"],
};

const ACTIVE_STATUSES = new Set(["assigned", "picked_up", "in_transit"]);

async function fetchDriverDashboardData() {
  const result = await getMyShipments();

  return {
    driver: result.driver,
    shipments:
      result.shipments || result.data?.shipments || result.data || [],
  };
}

export default function DriverDashboard() {
  useDocumentTitle("My Deliveries");
  const isMountedRef = useRef(true);
  const [driver, setDriver] = useState(null);
  const [shipments, setShipments] = useState([]);
  const [tab, setTab] = useState("active");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [failureShipmentId, setFailureShipmentId] = useState(null);
  const [failureNote, setFailureNote] = useState("");

  const load = async () => {
    if (!isMountedRef.current) return;

    setLoading(true);
    setError("");

    try {
      const data = await fetchDriverDashboardData();
      if (!isMountedRef.current) return;

      setDriver(data.driver);
      setShipments(data.shipments);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message || "Unable to load deliveries.");
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    let ignore = false;

    async function fetchInitialData() {
      try {
        const data = await fetchDriverDashboardData();
        if (!ignore) {
          setDriver(data.driver);
          setShipments(data.shipments);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Unable to load deliveries.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitialData();

    return () => {
      ignore = true;
      isMountedRef.current = false;
    };
  }, []);

  const updateStatus = async (shipment, status) => {
    const note = status === "failed" ? failureNote.trim() : "";

    if (status === "failed" && !note) {
      setError("Please explain why the delivery failed.");
      return;
    }

    setBusyId(shipment.id);
    setError("");
    setNotice("");

    try {
      await updateShipmentStatus(shipment.id, status, note);
      setFailureShipmentId(null);
      setFailureNote("");
      setNotice(
        `Shipment ${shipment.tracking_number} marked ${formatStatus(status).toLowerCase()}.`,
      );
      await load();
    } catch (err) {
      setError(err.message || "Unable to update delivery status.");
    } finally {
      setBusyId(null);
    }
  };

  const activeShipments = shipments.filter((item) =>
    ACTIVE_STATUSES.has(item.status),
  );
  const historyShipments = shipments.filter(
    (item) => !ACTIVE_STATUSES.has(item.status),
  );
  const displayed = tab === "active" ? activeShipments : historyShipments;

  return (
    <div>
      <PageHeader
        title="My deliveries"
        description={
          driver
            ? `${driver.full_name} · License ${driver.license_no}`
            : "Review your assigned shipments and record delivery progress."
        }
        actions={
          <Button variant="secondary" onClick={load} loading={loading}>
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

      {notice && (
        <InlineAlert tone="success" className="mt-5">
          {notice}
        </InlineAlert>
      )}

      {/* Tabs using real assigned/history records */}
      <div
        role="tablist"
        aria-label="Delivery views"
        className="mt-5 flex gap-1 border-b border-slate-200"
      >
        {[
          { key: "active", label: "Active", count: activeShipments.length },
          { key: "history", label: "History", count: historyShipments.length },
        ].map((item) => {
          const selected = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setTab(item.key)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
                selected
                  ? "border-blue-700 text-blue-700"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {item.label}
              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  selected
                    ? "bg-blue-50 text-blue-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {item.count}
              </span>
            </button>
          );
        })}
      </div>

      {loading && !shipments.length ? (
        <div className="mt-5 grid gap-4 xl:grid-cols-2" aria-busy="true">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-lg border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="mt-5 rounded-lg border border-slate-200 bg-white">
          <EmptyState
            icon={Truck}
            title={
              tab === "active"
                ? "No active deliveries"
                : "No completed delivery history"
            }
            description={
              tab === "active"
                ? "Shipments assigned to you will appear here."
                : "Delivered, failed, or cancelled runs will appear here."
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          {displayed.map((shipment) => {
            const validNext = NEXT_STATUSES[shipment.status] || [];
            const primaryNext = validNext.find((s) => s !== "failed");
            const canFail = validNext.includes("failed");

            return (
              <article
                key={shipment.id}
                className="flex flex-col rounded-lg border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <p className="break-all font-mono text-sm font-semibold text-slate-900">
                    {shipment.tracking_number}
                  </p>
                  <StatusBadge status={shipment.status} />
                </div>

                <dl className="my-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Origin
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {shipment.origin}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Destination
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {shipment.destination}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Receiver
                    </dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {shipment.receiver_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Vehicle
                    </dt>
                    <dd className="mt-0.5 font-mono text-[13px] font-medium text-slate-900">
                      {shipment.vehicle_plate || "Not available"}
                    </dd>
                  </div>
                </dl>

                {tab === "history" && (
                  <p className="mt-auto border-t border-slate-100 pt-3 text-xs tabular-nums text-slate-500">
                    Created {formatDate(shipment.created_at)}
                  </p>
                )}

                {tab === "active" && validNext.length > 0 && (
                  <div className="mt-auto border-t border-slate-100 pt-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {primaryNext && (
                        <Button
                          loading={busyId === shipment.id}
                          onClick={() => updateStatus(shipment, primaryNext)}
                        >
                          Mark {formatStatus(primaryNext)}
                        </Button>
                      )}

                      {canFail && (
                        <Button
                          variant="dangerOutline"
                          disabled={busyId === shipment.id}
                          onClick={() => {
                            setFailureShipmentId(shipment.id);
                            setFailureNote("");
                            setError("");
                          }}
                        >
                          Report failure
                        </Button>
                      )}
                    </div>

                    {failureShipmentId === shipment.id && (
                      <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                        <label
                          htmlFor={`failure-note-${shipment.id}`}
                          className="block text-sm font-medium text-slate-700"
                        >
                          Reason for failed delivery
                        </label>
                        <textarea
                          id={`failure-note-${shipment.id}`}
                          value={failureNote}
                          onChange={(e) => setFailureNote(e.target.value)}
                          rows={3}
                          maxLength={1000}
                          placeholder="Explain why delivery could not be completed..."
                          className={textareaClass}
                        />
                        <div className="flex items-center gap-2">
                          <Button
                            variant="danger"
                            loading={busyId === shipment.id}
                            disabled={!failureNote.trim()}
                            onClick={() => updateStatus(shipment, "failed")}
                          >
                            Confirm failure
                          </Button>
                          <Button
                            variant="secondary"
                            disabled={busyId === shipment.id}
                            onClick={() => {
                              setFailureShipmentId(null);
                              setFailureNote("");
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
