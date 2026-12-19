import { useEffect, useMemo, useRef, useState } from "react";
import { getUsers, createUser, updateUser } from "../../../services/userService";

async function fetchUserRows() {
  const response = await getUsers();
  return response.users || [];
}

export default function Users() {
  const isMountedRef = useRef(true);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const emptyForm = {
    full_name: "",
    email: "",
    password: "",
    role: "staff",
  };

  const [form, setForm] = useState(emptyForm);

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

    return users.filter((user) =>
      `${user.full_name} ${user.email} ${user.role}`
        .toLowerCase()
        .includes(query),
    );
  }, [users, search]);

  function openCreateForm() {
    setEditingUser(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function openEditForm(user) {
    setEditingUser(user);

    setForm({
      full_name: user.full_name,
      email: user.email,
      password: "",
      role: user.role,
    });

    setError("");
    setMessage("");
    setShowForm(true);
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

    try {
      setError("");
      setMessage("");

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

      setShowForm(false);
      setForm(emptyForm);
      setEditingUser(null);

      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to save user.");
    }
  }

  async function toggleAccount(user) {
    const action = user.is_active ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${user.full_name}'s account?`,
      )
    ) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await updateUser(user.id, {
        is_active: !user.is_active,
      });

      setMessage(`Account ${action}d successfully.`);
      await loadUsers();
    } catch (err) {
      setError(err.message || "Unable to update account.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage administrator and staff accounts.
          </p>
        </div>

        <button
          onClick={openCreateForm}
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add User
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <input
          type="text"
          placeholder="Search by name, email, or role..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
        />
      </div>

      {showForm && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-lg font-semibold text-gray-900">
            {editingUser ? "Edit User" : "Create User"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Full Name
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

            {!editingUser && (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2"
                  placeholder="At least 8 characters"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Role
              </label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2"
              >
                <option value="admin">Admin</option>
                <option value="staff">Staff</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {editingUser ? "Save Changes" : "Create User"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading ? (
          <p className="p-6 text-center text-gray-500">Loading users...</p>
        ) : filteredUsers.length === 0 ? (
          <p className="p-6 text-center text-gray-500">No users found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Account</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">
                      {user.full_name}
                    </td>

                    <td className="px-5 py-4 text-gray-600">{user.email}</td>

                    <td className="px-5 py-4 capitalize">{user.role}</td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.is_active
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-3">
                        {user.role !== "driver" && (
                          <button
                            onClick={() => openEditForm(user)}
                            className="font-medium text-blue-600 hover:text-blue-800"
                          >
                            Edit
                          </button>
                        )}

                        <button
                          onClick={() => toggleAccount(user)}
                          className={`font-medium ${
                            user.is_active
                              ? "text-red-600 hover:text-red-800"
                              : "text-green-600 hover:text-green-800"
                          }`}
                        >
                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
