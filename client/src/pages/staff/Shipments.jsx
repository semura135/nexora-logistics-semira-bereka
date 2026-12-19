import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, RefreshCw, Eye, Pencil, X } from "lucide-react";
import {
  getShipments,
  updateShipment,
  cancelShipment,
} from "../../services/shipmentService";
import StatusBadge from "../../components/common/StatusBadge";
import { formatDate } from "../../lib/formatters";
import useAuth from "../../hooks/useAuth";

const statuses = [
  "pending",
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "cancelled",
  "failed",
];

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
  { name: "sender_name", label: "Sender name" },
  { name: "sender_phone", label: "Sender phone" },
  { name: "receiver_name", label: "Receiver name" },
  { name: "receiver_phone", label: "Receiver phone" },
  { name: "origin", label: "Origin" },
  { name: "destination", label: "Destination" },
];

async function fetchShipmentRows() {
  const result = await getShipments();
  const data =
    result.shipments || result.data?.shipments || result.data || [];

  return Array.isArray(data) ? data : [];
}

export default function Shipments() {
  const { user } = useAuth();
  const canAssign = user?.role === "staff";
  const isMountedRef = useRef(true);
  const [shipments, setShipments] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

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
        const shipments = await fetchShipmentRows();
        if (!ignore) {
          setShipments(shipments);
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

  const openDetails = (shipment) => {
    setSelectedShipment(shipment);
    setEditing(false);
  };

  const startEditing = (shipment) => {
    setSelectedShipment(shipment);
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
    setSelectedShipment(null);
    setEditing(false);
    setForm(emptyForm);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!selectedShipment) return;

    setSaving(true);
    setError("");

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

      closePanel();
    } catch (err) {
      setError(err.message || "Unable to update shipment.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (shipment) => {
    const note = window.prompt("Enter a cancellation note (optional):");
    if (note === null) return;

    try {
      await cancelShipment(shipment.id, note.trim());
      await loadShipments();

      if (selectedShipment?.id === shipment.id) {
        closePanel();
      }
    } catch (err) {
      setError(err.message || "Unable to cancel shipment.");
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Operations</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
            Shipments
          </h1>
          <p className="mt-2 text-slate-500">
            View and manage registered shipments.
          </p>
        </div>

        <Link
          to="/shipments/new"
          className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-bold text-white hover:bg-blue-800"
        >
          <Plus size={18} />
          New Shipment
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="flex h-11 min-w-60 flex-1 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 sm:max-w-sm">
          <Search size={18} className="text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tracking number, sender, receiver, route..."
            className="w-full text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500"
        >
          <option value="all">All statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status
                .replaceAll("_", " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase())}
            </option>
          ))}
        </select>

        <button
          onClick={loadShipments}
          disabled={loading}
          className="flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-4">Tracking number</th>
              <th className="px-5 py-4">Receiver</th>
              <th className="px-5 py-4">Destination</th>
              <th className="px-5 py-4">Created</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-5 py-10 text-center text-slate-500"
                >
                  Loading shipments...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan="6"
                  className="px-5 py-10 text-center text-slate-500"
                >
                  No shipments found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-bold text-slate-900">
                    {item.tracking_number}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {item.receiver_name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {item.destination}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {formatDate(item.created_at)}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={item.status} />
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openDetails(item)}
                        title="View shipment"
                        className="text-blue-700 hover:text-blue-900"
                      >
                        <Eye size={18} />
                      </button>

                      <button
                        onClick={() => startEditing(item)}
                        title="Edit shipment"
                        className="text-slate-600 hover:text-slate-900"
                      >
                        <Pencil size={18} />
                      </button>

                      {canAssign && item.status === "pending" && (
                        <Link
                          to={`/assignments?shipmentId=${item.id}`}
                          className="font-semibold text-blue-700 hover:underline"
                        >
                          Assign
                        </Link>
                      )}

                      {["pending", "assigned"].includes(item.status) && (
                        <button
                          onClick={() => handleCancel(item)}
                          className="font-semibold text-red-600 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-sm text-slate-500">
        Showing {filtered.length} of {shipments.length} shipments
      </p>

      {selectedShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  {editing ? "Edit shipment" : "Shipment details"}
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  {selectedShipment.tracking_number}
                </h2>
              </div>

              <button
                onClick={closePanel}
                aria-label="Close panel"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {editableFields.map(({ name, label }) => (
                    <label key={name} className="block">
                      <span className="mb-1 block text-sm font-semibold text-slate-700">
                        {label}
                      </span>
                      <input
                        name={name}
                        value={form[name]}
                        onChange={handleFormChange}
                        required
                        maxLength={
                          name === "origin" || name === "destination"
                            ? 150
                            : undefined
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
                      />
                    </label>
                  ))}
                </div>

                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-slate-700">
                    Description
                  </span>
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    rows={3}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-sm font-semibold text-slate-700">
                    Weight (kg)
                  </span>
                  <input
                    type="number"
                    name="weight_kg"
                    value={form.weight_kg}
                    onChange={handleFormChange}
                    min="0.01"
                    step="any"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600"
                  />
                </label>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={closePanel}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-600">
                    Current status
                  </span>
                  <StatusBadge status={selectedShipment.status} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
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
                    ["Created", formatDate(selectedShipment.created_at)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {label}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-800">
                        {value || "Not provided"}
                      </p>
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                    {selectedShipment.description || "No description provided."}
                  </p>
                </div>

                <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    onClick={closePanel}
                    className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>

                  <button
                    onClick={() => startEditing(selectedShipment)}
                    className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
                  >
                    <Pencil size={16} />
                    Edit shipment
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
