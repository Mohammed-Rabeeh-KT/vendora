import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import Pagination from "../components/Pagination";
import PasswordInput from "../components/PasswordInput";
import {
  clearAdminMessages,
  createAdminUser,
  deleteAdminUser,
  fetchAdminUsers,
  setAdminPage,
  setAdminSearch,
  updateAdminUser,
} from "../features/admin/adminSlice";

export default function AdminUsers() {
  const dispatch = useDispatch();
  const {
    users,
    pagination,
    search,
    loading,
    actionLoading,
    error,
    successMessage,
  } = useSelector((state) => state.admin);
  const currentUser = useSelector((state) => state.auth.user);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      role: "user",
      password: "",
    },
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchAdminUsers({
          page: pagination.page,
          limit: pagination.limit,
          search,
        })
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [dispatch, pagination.page, pagination.limit, search]);

  useEffect(() => {
    return () => {
      dispatch(clearAdminMessages());
    };
  }, [dispatch]);

  const openCreateModal = () => {
    dispatch(clearAdminMessages());
    setEditingUser(null);
    reset({ name: "", email: "", role: "user", password: "" });
    setFormModalOpen(true);
  };

  const openEditModal = (user) => {
    dispatch(clearAdminMessages());
    setEditingUser(user);
    reset({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "",
    });
    setFormModalOpen(true);
  };

  const closeFormModal = () => {
    setFormModalOpen(false);
    setEditingUser(null);
  };

  const onSubmitUser = async (formData) => {
    const payload = {
      name: formData.name,
      email: formData.email,
      role: formData.role,
    };
    if (formData.password) {
      payload.password = formData.password;
    }

    const res = editingUser
      ? await dispatch(updateAdminUser({ id: editingUser.id, userData: payload }))
      : await dispatch(createAdminUser(payload));

    if (!res.error) {
      closeFormModal();
      if (!editingUser) {
        dispatch(
          fetchAdminUsers({
            page: 1,
            limit: pagination.limit,
            search,
          })
        );
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    const res = await dispatch(deleteAdminUser(userToDelete.id));
    if (!res.error) {
      setUserToDelete(null);
      dispatch(
        fetchAdminUsers({
          page: pagination.page,
          limit: pagination.limit,
          search,
        })
      );
    }
  };

  return (
    <section className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin — User Management
          </h1>
          <p className="text-sm text-slate-500">
            Manage registered Vendora accounts, roles, and access.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition cursor-pointer shrink-0"
        >
          + Add User
        </button>
      </div>

      {/* Status Banners */}
      {successMessage && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => dispatch(clearAdminMessages())}
            className="font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {error && !formModalOpen && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => dispatch(clearAdminMessages())}
            className="font-bold text-red-700 hover:text-red-900 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Search & Count */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => dispatch(setAdminSearch(e.target.value))}
          placeholder="Search users by name or email..."
          className="w-full sm:max-w-sm rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span className="text-sm text-slate-600 font-medium">
          {pagination.total} user{pagination.total === 1 ? "" : "s"} total
        </span>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-sm">
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm">
            No matching users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Joined</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => {
                  const isSelf = u.id === (currentUser?.id || currentUser?._id);
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        {u.name}
                        {isSelf && (
                          <span className="ml-2 text-xs text-indigo-600 font-semibold">
                            (You)
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                            u.role === "admin"
                              ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString("en-IN", {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            dispatch(clearAdminMessages());
                            setUserToDelete(u);
                          }}
                          disabled={isSelf}
                          className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => dispatch(setAdminPage(nextPage))}
      />

      {/* Create / Edit User Modal */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-slate-900">
              {editingUser ? "Edit User" : "Add New User"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {editingUser
                ? "Update user details. Email must remain unique."
                : "Create a new Vendora user account."}
            </p>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmitUser)}
              className="mt-5 space-y-4"
              noValidate
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  {...register("name", {
                    required: "Name is required",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.name && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Enter a valid email address",
                    },
                  })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.email && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Role *
                </label>
                <select
                  {...register("role", { required: "Role is required" })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {editingUser
                    ? "New Password (optional)"
                    : "Password *"}
                </label>
                <PasswordInput
                  placeholder="••••••••"
                  {...register("password", {
                    validate: (val) => {
                      if (!editingUser && !val) return "Password is required";
                      if (val && val.length < 6)
                        return "Minimum 6 characters required";
                      return true;
                    },
                  })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.password && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium cursor-pointer"
                >
                  {actionLoading
                    ? "Saving..."
                    : editingUser
                    ? "Save Changes"
                    : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Confirm Delete User
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {userToDelete.name}
              </span>{" "}
              ({userToDelete.email})? Their unsold listings will also be
              removed. This action cannot be undone.
            </p>

            {error && (
              <div className="mt-3 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-sm font-medium cursor-pointer"
              >
                {actionLoading ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
