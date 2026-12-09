"use client";

import React, { useState } from "react";
import { OwnerEquipmentItem } from "./OwnerMyEquipmentTab";

interface AdminEquipmentTabProps {
  items: OwnerEquipmentItem[];
  isLoading: boolean;
  error: string | null;
  onChangeStatus: (id: string, status: "Approved" | "Rejected") => Promise<void>;
  onUpdate: (id: string, updates: Partial<OwnerEquipmentItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const statusClass = (status: string) => {
  const s = status.toLowerCase();
  if (s === "approved") {
    return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
  }
  if (s === "pending") {
    return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
  }
  return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
};

const AdminEquipmentTab: React.FC<AdminEquipmentTabProps> = ({
  items,
  isLoading,
  error,
  onChangeStatus,
  onUpdate,
  onDelete,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingItem, setEditingItem] = useState<OwnerEquipmentItem | null>(
    null
  );
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editQty, setEditQty] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const openEdit = (item: OwnerEquipmentItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditPrice(String(item.rentalPrice));
    setEditQty(String(item.availableQuantity));
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setIsSaving(true);
    try {
      await onUpdate(editingItem._id, {
        name: editName.trim(),
        rentalPrice: Number(editPrice),
        availableQuantity: Number(editQty),
      });
      setEditingItem(null);
    } finally {
      setIsSaving(false);
    }
  };

  const runAction = async (id: string, fn: () => Promise<void>) => {
    setBusyId(id);
    try {
      await fn();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          All Equipment
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          Review pending listings, approve or reject equipment, update details,
          or delete items.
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
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-10 text-center text-sm text-[#0F172A]/70 dark:border-white/10 dark:bg-[#0F172A] dark:text-slate-300">
          No equipment items found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <table className="table w-full text-sm">
            <thead className="bg-[#0F172A] text-xs tracking-wider text-[#FFF7ED] uppercase">
              <tr>
                <th>Equipment Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr
                  key={item._id}
                  className="border-b border-[#0F172A]/10 hover:bg-[#FFF7ED]/60 dark:border-white/10 dark:hover:bg-white/5"
                >
                  <td className="font-semibold text-[#0F172A] dark:text-[#FFF7ED]">
                    {item.name}
                  </td>
                  <td>{item.category}</td>
                  <td className="font-bold">
                    {item.currency || "BDT"}{" "}
                    {Number(item.rentalPrice).toLocaleString()} /{" "}
                    {item.rentalType}
                  </td>
                  <td>{item.availableQuantity}</td>
                  <td>
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusClass(
                        item.status || "Pending"
                      )}`}
                    >
                      {item.status || "Pending"}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={
                          busyId === item._id || item.status === "Approved"
                        }
                        onClick={() =>
                          runAction(item._id, () =>
                            onChangeStatus(item._id, "Approved")
                          )
                        }
                        className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-600 hover:bg-emerald-500 hover:text-white disabled:opacity-40 dark:text-emerald-400"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={
                          busyId === item._id || item.status === "Rejected"
                        }
                        onClick={() =>
                          runAction(item._id, () =>
                            onChangeStatus(item._id, "Rejected")
                          )
                        }
                        className="rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-600 hover:bg-amber-500 hover:text-[#0F172A] disabled:opacity-40 dark:text-amber-400"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-[#0F172A]/15 px-2.5 py-1 text-xs font-semibold hover:border-[#F59E0B] dark:border-white/15"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item._id}
                        onClick={() =>
                          runAction(item._id, () => onDelete(item._id))
                        }
                        className="rounded-lg border border-rose-500/35 px-2.5 py-1 text-xs font-semibold text-rose-500 hover:bg-rose-500 hover:text-white disabled:opacity-40"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Update Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0F172A]"
          >
            <h3 className="text-lg font-bold">Update Equipment</h3>
            <div className="form-control">
              <label className="label text-xs font-semibold">
                Equipment Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="input input-bordered w-full text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="form-control">
                <label className="label text-xs font-semibold">
                  Rental Price
                </label>
                <input
                  type="number"
                  min="1"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  required
                  className="input input-bordered w-full text-sm"
                />
              </div>
              <div className="form-control">
                <label className="label text-xs font-semibold">
                  Available Qty
                </label>
                <input
                  type="number"
                  min="0"
                  value={editQty}
                  onChange={(e) => setEditQty(e.target.value)}
                  required
                  className="input input-bordered w-full text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0F172A]"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminEquipmentTab;
