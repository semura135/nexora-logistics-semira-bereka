import { useEffect, useMemo, useState } from "react";
import {
  createVehicle,
  getVehicles,
  updateVehicle,
} from "../../services/vehicleService";
import useAuth from "../../hooks/useAuth";

const emptyForm = {
  plate_no: "",
  type: "",
  capacity_kg: "",
  status: "available",
};

function StatusBadge({ status }) {
  const available = status === "available";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        available ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export default function Vehicles() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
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

    if (!term) return vehicles;

    return vehicles.filter((vehicle) =>
      [
        vehicle.plate_no,
        vehicle.type,
        vehicle.status,
        vehicle.capacity_kg,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(term),
      ),
    );
  }, [vehicles, search]);

  function openCreateModal() {
    setEditingVehicle(null);
    setForm(emptyForm);
    setError("");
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
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingVehicle(null);
    setForm(emptyForm);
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
    setError("");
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
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vehicles</h1>
          <p className="mt-1 text-sm text-gray-500">
            View fleet information and manage vehicle records.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            + Add Vehicle
          </button>
        )}
      </div>

      {error && !modalOpen && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">Fleet directory</h2>
            <p className="text-sm text-gray-500">
              {filteredVehicles.length} of {vehicles.length} vehicles
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search vehicles..."
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-600 sm:max-w-xs"
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-gray-500">
            Loading vehicles...
          </p>
        ) : filteredVehicles.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            {vehicles.length === 0
              ? "No vehicles have been registered yet."
              : "No vehicles match your search."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Plate number</th>
                  <th className="px-4 py-3">Vehicle type</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Status</th>
                  {isAdmin && <th className="px-4 py-3">Action</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredVehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-medium text-gray-900">
                      {vehicle.plate_no}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {vehicle.type || "Not specified"}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {vehicle.capacity_kg != null
                        ? `${Number(vehicle.capacity_kg).toLocaleString()} kg`
                        : "Not specified"}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={vehicle.status} />
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-4">
                        <button
                          onClick={() => openEditModal(vehicle)}
                          className="font-medium text-blue-700 hover:text-blue-900"
                        >
                          Edit
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingVehicle ? "Edit Vehicle" : "Add Vehicle"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter the vehicle's fleet information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="text-2xl text-gray-400 hover:text-gray-700"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Plate number
                </label>
                <input
                  name="plate_no"
                  value={form.plate_no}
                  onChange={handleChange}
                  maxLength={20}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Vehicle type
                </label>
                <input
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  maxLength={50}
                  placeholder="e.g. Truck, Van, Pickup"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Load capacity (kg)
                </label>
                <input
                  name="capacity_kg"
                  type="number"
                  min="0.01"
                  step="any"
                  value={form.capacity_kg}
                  onChange={handleChange}
                  placeholder="e.g. 5000"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                >
                  {form.status === "in_use" && (
                    <option value="in_use" disabled>
                      In use (controlled by active assignment)
                    </option>
                  )}
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  Vehicles with active assignments cannot have their status
                  changed.
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingVehicle
                      ? "Save Changes"
                      : "Create Vehicle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
