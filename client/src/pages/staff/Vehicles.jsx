import { useEffect, useMemo, useState } from "react";
import { CarFront, Pencil, Plus, Search } from "lucide-react";
import {
  createVehicle,
  getVehicles,
  updateVehicle,
} from "../../services/vehicleService";
import useAuth from "../../hooks/useAuth";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import StatusBadge from "../../components/common/StatusBadge";
import Button from "../../components/ui/Button";
import {
  EmptyState,
  InlineAlert,
  LoadingRows,
  PageHeader,
} from "../../components/ui/Feedback";
import { Modal } from "../../components/ui/Overlay";
import {
  FormField,
  inputClass,
  selectClass,
} from "../../components/ui/FormField";

const emptyForm = {
  plate_no: "",
  type: "",
  capacity_kg: "",
  status: "available",
};

export default function Vehicles() {
  useDocumentTitle("Vehicles");
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    let ignore = false;

    async function fetchVehicles() {
      try {
        const response = await getVehicles();
        if (!ignore) {
          setVehicles(response.vehicles || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load vehicles.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchVehicles();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();

    return vehicles.filter((vehicle) => {
      const matchesStatus =
        statusFilter === "all" || vehicle.status === statusFilter;
      const matchesSearch =
        !term ||
        [
          vehicle.plate_no,
          vehicle.type,
          vehicle.status,
          vehicle.capacity_kg,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(term),
        );

      return matchesStatus && matchesSearch;
    });
  }, [vehicles, search, statusFilter]);

  function openCreateModal() {
    setEditingVehicle(null);
    setForm(emptyForm);
    setModalError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(vehicle) {
    setEditingVehicle(vehicle);
    setForm({
      plate_no: vehicle.plate_no || "",
      type: vehicle.type || "",
      capacity_kg: vehicle.capacity_kg ?? "",
      status: vehicle.status,
    });
    setModalError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingVehicle(null);
    setForm(emptyForm);
    setModalError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");
    setSuccess("");

    const payload = {
      plate_no: form.plate_no.trim(),
      type: form.type.trim() || null,
      capacity_kg: form.capacity_kg ? Number(form.capacity_kg) : null,
    };

    try {
      if (editingVehicle) {
        if (form.status !== editingVehicle.status) {
          payload.status = form.status;
        }

        const response = await updateVehicle(editingVehicle.id, payload);

        setVehicles((current) =>
          current.map((vehicle) =>
            vehicle.id === editingVehicle.id ? response.vehicle : vehicle,
          ),
        );

        setSuccess("Vehicle updated successfully.");
      } else {
        const response = await createVehicle({
          ...payload,
          status: form.status,
        });

        setVehicles((current) => [response.vehicle, ...current]);
        setSuccess("Vehicle created successfully.");
      }

      setModalOpen(false);
      setEditingVehicle(null);
      setForm(emptyForm);
    } catch (err) {
      setModalError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Vehicles"
        description={
          isAdmin
            ? "Maintain vehicle records, load capacities, and operational status."
            : "Review fleet availability and load capacity for dispatch planning."
        }
        actions={
          isAdmin && (
            <Button onClick={openCreateModal}>
              <Plus size={16} />
              Add vehicle
            </Button>
          )
        }
      />

      {error && (
        <InlineAlert tone="error" className="mt-5">
          {error}
        </InlineAlert>
      )}

      {success && (
        <InlineAlert tone="success" className="mt-5">
          {success}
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
            aria-label="Search vehicles"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search plate number, type, or capacity"
            className={`${inputClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter vehicles by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={`${selectClass} w-auto min-w-[155px]`}
        >
          <option value="all">All statuses</option>
          <option value="available">Available</option>
          <option value="in_use">In use</option>
          <option value="unavailable">Unavailable</option>
        </select>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Plate number</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Status</th>
                {isAdmin && <th className="px-4 py-3 text-right">Action</th>}
              </tr>
            </thead>

            {loading ? (
              <LoadingRows rows={5} columns={isAdmin ? 5 : 4} />
            ) : filteredVehicles.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={isAdmin ? 5 : 4}>
                    <EmptyState
                      icon={CarFront}
                      title={
                        vehicles.length === 0
                          ? "No vehicles registered"
                          : "No matching vehicles"
                      }
                      description={
                        vehicles.length === 0
                          ? "Add fleet vehicles to make them available for dispatch."
                          : "Try adjusting your search query or status filter."
                      }
                    />
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody className="divide-y divide-slate-100">
                {filteredVehicles.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5 font-mono text-[13px] font-medium text-slate-900">
                      {vehicle.plate_no}
                    </td>

                    <td className="px-4 py-3.5 text-slate-700">
                      {vehicle.type || "Not specified"}
                    </td>

                    <td className="px-4 py-3.5 tabular-nums text-slate-600">
                      {vehicle.capacity_kg != null
                        ? `${Number(vehicle.capacity_kg).toLocaleString()} kg`
                        : "Not specified"}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={vehicle.status} />
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(vehicle)}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>

      {!loading && (
        <p className="mt-3 text-xs tabular-nums text-slate-500">
          Showing {filteredVehicles.length} of {vehicles.length} vehicles
        </p>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        busy={saving}
        title={editingVehicle ? "Edit vehicle" : "Add vehicle"}
        description="Maintain accurate fleet identification and capacity details."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && <InlineAlert tone="error">{modalError}</InlineAlert>}

          <FormField label="Plate number" required>
            {(id) => (
              <input
                id={id}
                name="plate_no"
                value={form.plate_no}
                onChange={handleChange}
                maxLength={20}
                required
                className={inputClass}
              />
            )}
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Vehicle type" hint="Optional (e.g. Truck, Van).">
              {(id) => (
                <input
                  id={id}
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  maxLength={50}
                  placeholder="Truck, Van, Pickup"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField
              label="Load capacity (kg)"
              hint="Optional. Must be positive."
            >
              {(id) => (
                <input
                  id={id}
                  name="capacity_kg"
                  type="number"
                  min="0.01"
                  step="any"
                  value={form.capacity_kg}
                  onChange={handleChange}
                  placeholder="e.g. 5000"
                  className={inputClass}
                />
              )}
            </FormField>
          </div>

          <FormField
            label="Operational status"
            hint="In-use status is controlled by active assignments."
          >
            {(id) => (
              <select
                id={id}
                name="status"
                value={form.status}
                onChange={handleChange}
                className={selectClass}
              >
                {form.status === "in_use" && (
                  <option value="in_use" disabled>
                    In use (active assignment)
                  </option>
                )}
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            )}
          </FormField>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingVehicle ? "Save changes" : "Create vehicle"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
