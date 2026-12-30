import { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Plus, Search, Users as UsersIcon } from "lucide-react";
import {
  createUser,
  getUsers,
  updateUser,
} from "../../../services/userService";
import StatusBadge from "../../../components/common/StatusBadge";
import Button from "../../../components/ui/Button";
import {
  EmptyState,
  InlineAlert,
  LoadingRows,
  PageHeader,
} from "../../../components/ui/Feedback";
import { ConfirmDialog, Modal } from "../../../components/ui/Overlay";
import {
  FormField,
  inputClass,
  selectClass,
} from "../../../components/ui/FormField";
import { formatDate } from "../../../lib/formatters";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

const emptyForm = {
  full_name: "",
  email: "",
  password: "",
  role: "staff",
};

async function fetchUserRows() {
  const response = await getUsers();
  return response.users || [];
}

export default function Users() {
  useDocumentTitle("Users");
  const isMountedRef = useRef(true);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [message, setMessage] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  async function loadUsers() {
    if (!isMountedRef.current) return;

    try {
      setLoading(true);
      setError("");

      const rows = await fetchUserRows();
      if (!isMountedRef.current) return;

      setUsers(rows);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message || "Failed to load users.");
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    isMountedRef.current = true;
    let ignore = false;

    async function fetchInitialUsers() {
      try {
        const rows = await fetchUserRows();
        if (!ignore) {
          setUsers(rows);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load users.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitialUsers();

    return () => {
      ignore = true;
      isMountedRef.current = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return users.filter((user) => {
      const matchesRole = roleFilter === "all" || user.role === roleFilter;
      const matchesSearch =
        !query ||
        `${user.full_name} ${user.email} ${user.role}`
          .toLowerCase()
          .includes(query);
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  function openCreateModal() {
    setEditingUser(null);
    setForm(emptyForm);
    setModalError("");
    setMessage("");
    setModalOpen(true);
  }

  function openEditModal(user) {
    setEditingUser(user);
    setForm({
      full_name: user.full_name,
      email: user.email,
      password: "",
      role: user.role,
    });
    setModalError("");
    setMessage("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;
    setModalOpen(false);
    setEditingUser(null);
    setForm(emptyForm);
    setModalError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setModalError("");
    setMessage("");

    try {
      if (editingUser) {
        await updateUser(editingUser.id, {
          full_name: form.full_name,
          email: form.email,
          role: form.role,
        });
        setMessage("User updated successfully.");
      } else {
        await createUser(form);
        setMessage("User created successfully.");
      }

      setModalOpen(false);
      setForm(emptyForm);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      setModalError(err.message || "Unable to save user.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmToggle() {
    if (!toggleTarget) return;

    const action = toggleTarget.is_active ? "deactivate" : "activate";
    setToggling(true);
    setError("");
    setMessage("");

    try {
      await updateUser(toggleTarget.id, {
        is_active: !toggleTarget.is_active,
      });

      setMessage(`Account ${action}d successfully.`);
      setToggleTarget(null);
      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to update account.");
      setToggleTarget(null);
    } finally {
      setToggling(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage administrator, logistics staff, and driver account access."
        actions={
          <Button onClick={openCreateModal}>
            <Plus size={16} />
            Add user
          </Button>
        }
      />

      {error && (
        <InlineAlert tone="error" className="mt-5">
          {error}
        </InlineAlert>
      )}

      {message && (
        <InlineAlert tone="success" className="mt-5">
          {message}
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
            aria-label="Search users"
            placeholder="Search by name, email, or role"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter users by role"
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          className={`${selectClass} w-auto min-w-[140px]`}
        >
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="staff">Staff</option>
          <option value="driver">Driver</option>
        </select>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            {loading ? (
              <LoadingRows rows={5} columns={5} />
            ) : filteredUsers.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan="5">
                    <EmptyState
                      icon={UsersIcon}
                      title="No users found"
                      description="Try adjusting your search query or role filter."
                    />
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">
                        {user.full_name}
                      </p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>

                    <td className="px-4 py-3.5 capitalize text-slate-700">
                      {user.role}
                    </td>

                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={user.is_active ? "active" : "inactive"}
                      />
                    </td>

                    <td className="px-4 py-3.5 tabular-nums text-slate-500">
                      {user.created_at ? formatDate(user.created_at) : "—"}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        {user.role !== "driver" && (
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setToggleTarget(user)}
                          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                            user.is_active
                              ? "text-red-600 hover:bg-red-50"
                              : "text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>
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
          Showing {filteredUsers.length} of {users.length} users
        </p>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        busy={saving}
        title={editingUser ? "Edit user" : "Create user"}
        description={
          editingUser
            ? "Update administrator or staff account details."
            : "Add a new administrator or logistics staff account."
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

          {!editingUser && (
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

          <FormField label="Role" required>
            {(id) => (
              <select
                id={id}
                name="role"
                value={form.role}
                onChange={handleChange}
                className={selectClass}
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>
            )}
          </FormField>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={closeModal} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingUser ? "Save changes" : "Create user"}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => !toggling && setToggleTarget(null)}
        onConfirm={confirmToggle}
        loading={toggling}
        variant={toggleTarget?.is_active ? "danger" : "primary"}
        title={
          toggleTarget?.is_active ? "Deactivate account" : "Activate account"
        }
        message={
          toggleTarget
            ? toggleTarget.is_active
              ? `Deactivate ${toggleTarget.full_name}'s account? Active sessions for this user will be invalidated.`
              : `Reactivate ${toggleTarget.full_name}'s account so they can sign in again?`
            : ""
        }
        confirmLabel={toggleTarget?.is_active ? "Deactivate" : "Activate"}
      />
    </div>
  );
}
