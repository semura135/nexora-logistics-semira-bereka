import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  Copy,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  cancelShipment,
  getShipments,
  updateShipment,
} from "../../services/shipmentService";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/ui/Button";
import {
  EmptyState,
  InlineAlert,
  LoadingRows,
  PageHeader,
} from "../../components/ui/Feedback";
import { ConfirmDialog, SlideOver } from "../../components/ui/Overlay";
import {
  FormField,
  inputClass,
  selectClass,
  textareaClass,
} from "../../components/ui/FormField";
import { SHIPMENT_STATUSES } from "../../lib/constants";
import { formatDate, formatStatus } from "../../lib/formatters";
import useAuth from "../../hooks/useAuth";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const emptyForm = {
  sender_name: "",
  sender_phone: "",
  receiver_name: "",
  receiver_phone: "",
  origin: "",
  destination: "",
  description: "",
  weight_kg: "",
};

const editableFields = [
  { name: "sender_name", label: "Sender name", type: "text" },
  { name: "sender_phone", label: "Sender phone", type: "tel" },
  { name: "receiver_name", label: "Receiver name", type: "text" },
  { name: "receiver_phone", label: "Receiver phone", type: "tel" },
  { name: "origin", label: "Origin", type: "text", maxLength: 150 },
  { name: "destination", label: "Destination", type: "text", maxLength: 150 },
];

async function fetchShipmentRows() {
  const result = await getShipments();
  const data =
    result.shipments || result.data?.shipments || result.data || [];

  return Array.isArray(data) ? data : [];
}

export default function Shipments() {
  useDocumentTitle("Shipments");
  const { user } = useAuth();
  const canAssign = user?.role === "staff";
  const isMountedRef = useRef(true);

  const [shipments, setShipments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const [selectedShipment, setSelectedShipment] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [cancellingTarget, setCancellingTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadShipments = async () => {
    if (!isMountedRef.current) return;

    setLoading(true);
    setError("");

    try {
      const rows = await fetchShipmentRows();
      if (!isMountedRef.current) return;

      setShipments(rows);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message || "Unable to load shipments.");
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

    async function fetchInitialShipments() {
      try {
        const rows = await fetchShipmentRows();
        if (!ignore) {
          setShipments(rows);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Unable to load shipments.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitialShipments();

    return () => {
      ignore = true;
      isMountedRef.current = false;
    };
  }, []);

  const copyTrackingNumber = async (trackingNumber, id) => {
    try {
      await navigator.clipboard.writeText(trackingNumber);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const openDetails = (shipment) => {
    setSelectedShipment(shipment);
    setEditing(false);
    setFormError("");
  };

  const startEditing = (shipment) => {
    setSelectedShipment(shipment);
    setFormError("");
    setForm({
      sender_name: shipment.sender_name || "",
      sender_phone: shipment.sender_phone || "",
      receiver_name: shipment.receiver_name || "",
      receiver_phone: shipment.receiver_phone || "",
      origin: shipment.origin || "",
      destination: shipment.destination || "",
      description: shipment.description || "",
      weight_kg: shipment.weight_kg ?? "",
    });
    setEditing(true);
  };

  const closePanel = () => {
    if (saving) return;
    setSelectedShipment(null);
    setEditing(false);
    setForm(emptyForm);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!selectedShipment) return;

    setSaving(true);
    setFormError("");
    setNotice("");

    try {
      const payload = {
        ...form,
        weight_kg: form.weight_kg === "" ? null : Number(form.weight_kg),
      };

      const result = await updateShipment(selectedShipment.id, payload);
      const updated = result.shipment;

      if (updated) {
        setShipments((previous) =>
          previous.map((item) => (item.id === updated.id ? updated : item)),
        );
      } else {
        await loadShipments();
      }

      setNotice("Shipment updated.");
      setSelectedShipment(null);
      setEditing(false);
      setForm(emptyForm);
    } catch (err) {
      setFormError(err.message || "Unable to update shipment.");
    } finally {
      setSaving(false);
    }
  };

  const confirmCancel = async (note) => {
    if (!cancellingTarget) return;

    setCancelling(true);
    setError("");
    setNotice("");

    try {
      await cancelShipment(cancellingTarget.id, note);
      await loadShipments();
      setNotice(`Shipment ${cancellingTarget.tracking_number} cancelled.`);

      if (selectedShipment?.id === cancellingTarget.id) {
        setSelectedShipment(null);
        setEditing(false);
      }
      setCancellingTarget(null);
    } catch (err) {
      setError(err.message || "Unable to cancel shipment.");
      setCancellingTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const query = search.trim().toLowerCase();

  const filtered = shipments.filter((item) => {
    const matchesSearch = [
      item.tracking_number,
      item.receiver_name,
      item.sender_name,
      item.origin,
      item.destination,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(query),
    );

    const matchesStatus =
      statusFilter === "all" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <PageHeader
        title="Shipments"
        description="Search, inspect, update, and manage registered shipments."
        actions={
          <Button to="/shipments/new">
            <Plus size={16} />
            New shipment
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

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search shipments"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tracking ID, party, or route"
            className={`${inputClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter shipments by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={`${selectClass} w-auto min-w-[160px]`}
        >
          <option value="all">All statuses</option>
          {SHIPMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>

        <Button
          variant="secondary"
          onClick={loadShipments}
          loading={loading}
          className="ml-auto"
        >
          {!loading && <RefreshCw size={15} />}
          Refresh
        </Button>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Tracking number</th>
                <th className="px-4 py-3">Receiver</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            {loading ? (
              <LoadingRows rows={6} columns={6} />
            ) : filtered.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan="6">
                    <EmptyState
                      icon={Package}
                      title={
                        shipments.length === 0
                          ? "No shipments registered"
                          : "No matching shipments"
                      }
                      description={
                        shipments.length === 0
                          ? "Create your first shipment to start tracking deliveries."
                          : "Try adjusting your search query or status filter."
                      }
                    />
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[13px] font-medium text-slate-900">
                          {item.tracking_number}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyTrackingNumber(item.tracking_number, item.id)
                          }
                          aria-label={`Copy tracking number ${item.tracking_number}`}
                          title="Copy tracking number"
                          className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700"
                        >
                          {copiedId === item.id ? (
                            <Check size={13} className="text-emerald-600" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-slate-700">
                      {item.receiver_name}
                    </td>

                    <td className="px-4 py-3.5 text-slate-600">
                      <span className="truncate">
                        {item.origin} → {item.destination}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 tabular-nums text-slate-500">
                      {formatDate(item.created_at)}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetails(item)}
                          title="View details"
                          aria-label={`View ${item.tracking_number}`}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-700"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          title="Edit shipment"
                          aria-label={`Edit ${item.tracking_number}`}
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil size={16} />
                        </button>

                        {canAssign && item.status === "pending" && (
                          <Link
                            to={`/assignments?shipmentId=${item.id}`}
                            className="rounded-md px-2 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                          >
                            Assign
                          </Link>
                        )}

                        {["pending", "assigned"].includes(item.status) && (
                          <button
                            type="button"
                            onClick={() => setCancellingTarget(item)}
                            className="rounded-md px-2 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>

      {!loading && (
        <p className="mt-3 text-xs tabular-nums text-slate-500">
          Showing {filtered.length} of {shipments.length} shipments
        </p>
      )}

      {/* Detail / Edit Slide-Over Drawer */}
      <SlideOver
        open={Boolean(selectedShipment)}
        onClose={closePanel}
        busy={saving}
        subtitle={editing ? "Edit shipment" : "Shipment details"}
        title={selectedShipment?.tracking_number || ""}
        footer={
          editing ? (
            <>
              <Button variant="secondary" onClick={closePanel} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" form="edit-shipment-form" loading={saving}>
                Save changes
              </Button>
            </>
          ) : (
            <>
              {selectedShipment &&
                ["pending", "assigned"].includes(selectedShipment.status) && (
                  <Button
                    variant="dangerOutline"
                    onClick={() => setCancellingTarget(selectedShipment)}
                  >
                    Cancel shipment
                  </Button>
                )}
              <Button variant="secondary" onClick={closePanel}>
                Close
              </Button>
              <Button onClick={() => startEditing(selectedShipment)}>
                <Pencil size={15} />
                Edit
              </Button>
            </>
          )
        }
      >
        {selectedShipment &&
          (editing ? (
            <form
              id="edit-shipment-form"
              onSubmit={handleSave}
              className="space-y-4"
            >
              {formError && <InlineAlert tone="error">{formError}</InlineAlert>}

              <div className="grid gap-4 sm:grid-cols-2">
                {editableFields.map(({ name, label, type, maxLength }) => (
                  <FormField key={name} label={label} required>
                    {(id) => (
                      <input
                        id={id}
                        name={name}
                        type={type}
                        value={form[name]}
                        onChange={handleFormChange}
                        required
                        maxLength={maxLength}
                        className={inputClass}
                      />
                    )}
                  </FormField>
                ))}
              </div>

              <FormField label="Weight (kg)" hint="Optional. Must be positive.">
                {(id) => (
                  <input
                    id={id}
                    type="number"
                    name="weight_kg"
                    value={form.weight_kg}
                    onChange={handleFormChange}
                    min="0.01"
                    step="any"
                    className={inputClass}
                  />
                )}
              </FormField>

              <FormField label="Package description">
                {(id) => (
                  <textarea
                    id={id}
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    rows={3}
                    className={textareaClass}
                  />
                )}
              </FormField>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <StatusBadge status={selectedShipment.status} />
                <span className="text-xs tabular-nums text-slate-500">
                  Created {formatDate(selectedShipment.created_at)}
                </span>
              </div>

              <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {[
                  ["Sender", selectedShipment.sender_name],
                  ["Sender phone", selectedShipment.sender_phone],
                  ["Receiver", selectedShipment.receiver_name],
                  ["Receiver phone", selectedShipment.receiver_phone],
                  ["Origin", selectedShipment.origin],
                  ["Destination", selectedShipment.destination],
                  [
                    "Weight",
                    selectedShipment.weight_kg
                      ? `${selectedShipment.weight_kg} kg`
                      : "Not specified",
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-medium text-slate-500">
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900">
                      {value || "Not provided"}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="border-t border-slate-100 pt-5">
                <p className="text-xs font-medium text-slate-500">
                  Description
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {selectedShipment.description || "No description provided."}
                </p>
              </div>

              <div className="rounded-md border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600">
                Internal status history logs are not exposed on this endpoint.
                To view the public status timeline, open{" "}
                <Link
                  to="/track"
                  className="font-semibold text-blue-700 hover:underline"
                >
                  Shipment Tracking
                </Link>{" "}
                with this tracking number.
              </div>
            </div>
          ))}
      </SlideOver>

      {/* Accessible Cancel Confirmation Dialog (replaces window.prompt) */}
      <ConfirmDialog
        open={Boolean(cancellingTarget)}
        onClose={() => !cancelling && setCancellingTarget(null)}
        onConfirm={confirmCancel}
        loading={cancelling}
        title="Cancel shipment"
        message={
          cancellingTarget
            ? `Cancel ${cancellingTarget.tracking_number}? If a driver and vehicle are assigned, both will be released.`
            : ""
        }
        confirmLabel="Cancel shipment"
        cancelLabel="Keep shipment"
        noteLabel="Cancellation note (optional)"
        notePlaceholder="Add context for the cancellation record..."
      />
    </div>
  );
}
