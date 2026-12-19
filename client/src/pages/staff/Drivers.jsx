import { useEffect, useMemo, useState } from "react";
import {
  createDriver,
  getDrivers,
  updateDriver,
} from "../../services/driverService";
import useAuth from "../../hooks/useAuth";

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
  license_no: "",
  phone: "",
};

function StatusBadge({ children, active }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
        active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
      }`}
    >
      {children}
    </span>
  );
}

export default function Drivers() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [drivers, setDrivers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    let ignore = false;

    async function fetchDrivers() {
      try {
        const response = await getDrivers();
        if (!ignore) {
          setDrivers(response.drivers || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Could not load drivers.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchDrivers();

    return () => {
      ignore = true;
    };
  }, []);

  const filteredDrivers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return drivers;

    return drivers.filter((driver) =>
      [
        driver.full_name,
        driver.email,
        driver.phone,
        driver.license_no,
        driver.status,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(term),
      ),
    );
  }, [drivers, search]);

  function openCreateModal() {
    setEditingDriver(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(driver) {
    setEditingDriver(driver);
    setForm({
      full_name: driver.full_name || "",
      email: driver.email || "",
      password: "",
      license_no: driver.license_no || "",
      phone: driver.phone || "",
      is_active: driver.is_active,
      status: driver.status,
    });
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingDriver(null);
    setForm(emptyForm);
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingDriver) {
        const payload = {
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          license_no: form.license_no.trim(),
          phone: form.phone.trim(),
          is_active: form.is_active,
        };

        if (form.status !== editingDriver.status) {
          payload.status = form.status;
        }

        const response = await updateDriver(editingDriver.id, payload);

        setDrivers((current) =>
          current.map((driver) =>
            driver.id === editingDriver.id ? response.driver : driver,
          ),
        );

        setSuccess("Driver updated successfully.");
      } else {
        const payload = {
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          password: form.password,
          license_no: form.license_no.trim(),
          phone: form.phone.trim(),
        };

        const response = await createDriver(payload);

        setDrivers((current) => [response.driver, ...current]);
        setSuccess("Driver account created successfully.");
      }

      setModalOpen(false);
      setEditingDriver(null);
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
          <h1 className="text-2xl font-bold text-gray-900">Drivers</h1>
          <p className="mt-1 text-sm text-gray-500">
            View driver profiles and manage driver accounts.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            + Add Driver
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
            <h2 className="font-semibold text-gray-900">Driver directory</h2>
            <p className="text-sm text-gray-500">
              {filteredDrivers.length} of {drivers.length} drivers
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search drivers..."
            className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-600 sm:max-w-xs"
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-gray-500">
            Loading drivers...
          </p>
        ) : filteredDrivers.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">
            {drivers.length === 0
              ? "No drivers have been registered yet."
              : "No drivers match your search."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">License</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Operational status</th>
                  {isAdmin && <th className="px-4 py-3">Action</th>}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredDrivers.map((driver) => (
                  <tr key={driver.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900">
                        {driver.full_name}
                      </p>
                      <p className="text-xs text-gray-500">{driver.email}</p>
                    </td>

                    <td className="px-4 py-4 text-gray-600">{driver.phone}</td>

                    <td className="px-4 py-4 text-gray-600">
                      {driver.license_no}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge active={driver.is_active}>
                        {driver.is_active ? "Active" : "Inactive"}
                      </StatusBadge>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge active={driver.status === "available"}>
                        {driver.status}
                      </StatusBadge>
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-4">
                        <button
                          onClick={() => openEditModal(driver)}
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
          <div className="my-8 w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingDriver ? "Edit Driver" : "Create Driver"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  {editingDriver
                    ? "Update account and driver information."
                    : "Create a driver profile and login account."}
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
                  Full name
                </label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                />
              </div>

              {!editingDriver && (
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Initial password
                  </label>
                  <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    License number
                  </label>
                  <input
                    name="license_no"
                    value={form.license_no}
                    onChange={handleChange}
                    maxLength={50}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Phone
                  </label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={20}
                    required
                    className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  />
                </div>
              </div>

              {editingDriver && (
                <>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Operational status
                    </label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2"
                    >
                      {form.status === "busy" && (
                        <option value="busy" disabled>
                          Busy (controlled by active assignment)
                        </option>
                      )}
                      <option value="available">Available</option>
                      <option value="inactive">Inactive</option>
                    </select>
                    <p className="mt-1 text-xs text-gray-500">
                      Busy status is controlled by active assignments.
                    </p>
                  </div>

                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleChange}
                    />
                    Login account is active
                  </label>
                </>
              )}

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
                    : editingDriver
                      ? "Save Changes"
                      : "Create Driver"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
