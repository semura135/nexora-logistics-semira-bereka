import { useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Truck } from "lucide-react";
import {
  createDriver,
  getDrivers,
  updateDriver,
} from "../../services/driverService";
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
  full_name: "",
  email: "",
  password: "",
  license_no: "",
  phone: "",
};

export default function Drivers() {
  useDocumentTitle("Drivers");
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [drivers, setDrivers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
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

    return drivers.filter((driver) => {
      const matchesStatus =
        statusFilter === "all" || driver.status === statusFilter;
      const matchesSearch =
        !term ||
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
        );

      return matchesStatus && matchesSearch;
    });
  }, [drivers, search, statusFilter]);

  function openCreateModal() {
    setEditingDriver(null);
    setForm(emptyForm);
    setModalError("");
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
    setModalError("");
    setSuccess("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingDriver(null);
    setForm(emptyForm);
    setModalError("");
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
    setModalError("");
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
      setModalError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Drivers"
        description={
          isAdmin
            ? "Manage driver profiles, credentials, and operational readiness."
            : "View driver availability and contact details for dispatch."
        }
        actions={
          isAdmin && (
            <Button onClick={openCreateModal}>
              <Plus size={16} />
              Add driver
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
            aria-label="Search drivers"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, phone, or license"
            className={`${inputClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter drivers by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={`${selectClass} w-auto min-w-[150px]`}
        >
          <option value="all">All statuses</option>
          <option value="available">Available</option>
          <option value="busy">Busy</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">License</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Status</th>
                {isAdmin && <th className="px-4 py-3 text-right">Action</th>}
              </tr>
            </thead>

            {loading ? (
              <LoadingRows rows={5} columns={isAdmin ? 6 : 5} />
            ) : filteredDrivers.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={isAdmin ? 6 : 5}>
                    <EmptyState
                      icon={Truck}
                      title={
                        drivers.length === 0
                          ? "No drivers registered"
                          : "No matching drivers"
                      }
                      description={
                        drivers.length === 0
                          ? "Registered driver profiles will appear here."
                          : "Try changing your search text or status filter."
                      }
                    />
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody className="divide-y divide-slate-100">
                {filteredDrivers.map((driver) => (
                  <tr
                    key={driver.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">
                        {driver.full_name}
                      </p>
                      <p className="text-xs text-slate-500">{driver.email}</p>
                    </td>

                    <td className="px-4 py-3.5 tabular-nums text-slate-600">
                      {driver.phone}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-[13px] text-slate-700">
                      {driver.license_no}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={driver.is_active ? "active" : "inactive"}
                      />
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge status={driver.status} />
                    </td>

                    {isAdmin && (
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(driver)}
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
          Showing {filteredDrivers.length} of {drivers.length} drivers
        </p>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        busy={saving}
        title={editingDriver ? "Edit driver" : "Create driver"}
        description={
          editingDriver
            ? "Update account and driver profile details."
            : "Create a driver profile and login account."
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && <InlineAlert tone="error">{modalError}</InlineAlert>}

          <FormField label="Full name" required>
            {(id) => (
              <input
                id={id}
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                maxLength={100}
                required
                className={inputClass}
              />
            )}
          </FormField>

          <FormField label="Email" required>
            {(id) => (
              <input
                id={id}
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                maxLength={150}
                required
                className={inputClass}
              />
            )}
          </FormField>

          {!editingDriver && (
            <FormField
              label="Initial password"
              required
              hint="Minimum 8 characters."
            >
              {(id) => (
                <input
                  id={id}
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                  placeholder="At least 8 characters"
                  className={inputClass}
                />
              )}
            </FormField>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="License number" required>
              {(id) => (
                <input
                  id={id}
                  name="license_no"
                  value={form.license_no}
                  onChange={handleChange}
                  maxLength={50}
                  required
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Phone" required>
              {(id) => (
                <input
                  id={id}
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={20}
                  required
                  className={inputClass}
                />
              )}
            </FormField>
          </div>

          {editingDriver && (
            <>
              <FormField
                label="Operational status"
                hint="Busy status is controlled automatically by active assignments."
              >
                {(id) => (
                  <select
                    id={id}
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className={selectClass}
                  >
                    {form.status === "busy" && (
                      <option value="busy" disabled>
                        Busy (active assignment)
                      </option>
                    )}
                    <option value="available">Available</option>
                    <option value="inactive">Inactive</option>
                  </select>
                )}
              </FormField>

              <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={form.is_active}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-200"
                />
                Login account is active
              </label>
            </>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingDriver ? "Save changes" : "Create driver"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
