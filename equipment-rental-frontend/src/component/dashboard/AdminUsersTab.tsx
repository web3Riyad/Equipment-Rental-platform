"use client";

import React, { useState } from "react";

export interface AdminUserItem {
  _id: string;
  name: string;
  email: string;
  role?: string;
  createdAt?: string;
}

interface AdminUsersTabProps {
  users: AdminUserItem[];
  currentUserEmail: string;
  isLoading: boolean;
  error: string | null;
  onChangeRole: (userId: string, role: string) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
}

const formatDate = (value?: string) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  users,
  currentUserEmail,
  isLoading,
  error,
  onChangeRole,
  onDeleteUser,
}) => {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleRoleChange = async (id: string, role: string) => {
    setUpdatingId(id);
    try {
      await onChangeRole(id, role);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteUser(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          All Users
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          Manage registered users and assign Customer, Owner, or Admin roles.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center rounded-2xl border border-[#0F172A]/10 bg-white p-12 dark:border-white/10 dark:bg-[#0F172A]">
          <span className="loading loading-spinner loading-md text-[#F59E0B]" />
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-error/30 bg-error/10 p-6 text-sm text-error"
        >
          {error}
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-10 text-center text-sm text-[#0F172A]/70 dark:border-white/10 dark:bg-[#0F172A] dark:text-slate-300">
          No registered users found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <table className="table w-full text-sm">
            <thead className="bg-[#0F172A] text-xs tracking-wider text-[#FFF7ED] uppercase">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Registration Date</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const role = u.role || "Customer";
                const isSelf = u.email === currentUserEmail;
                return (
                  <tr
                    key={u._id}
                    className="border-b border-[#0F172A]/10 hover:bg-[#FFF7ED]/60 dark:border-white/10 dark:hover:bg-white/5"
                  >
                    <td className="font-semibold text-[#0F172A] dark:text-[#FFF7ED]">
                      {u.name || "Unnamed User"}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        value={role}
                        disabled={updatingId === u._id}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        aria-label={`Change role for ${u.email}`}
                        className="select select-bordered select-xs font-semibold focus:select-warning"
                      >
                        <option value="Customer">Customer</option>
                        <option value="Owner">Owner</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        disabled={isSelf || deletingId === u._id}
                        onClick={() => handleDelete(u._id)}
                        className="rounded-lg border border-rose-500/35 px-3 py-1 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {deletingId === u._id ? "Removing..." : "Remove"}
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
  );
};

export default AdminUsersTab;
