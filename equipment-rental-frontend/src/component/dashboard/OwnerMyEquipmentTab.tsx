"use client";

import React, { useState } from "react";
import Link from "next/link";

export interface OwnerEquipmentItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  rentalPrice: number;
  currency?: string;
  rentalType: string;
  availableQuantity: number;
  condition?: string;
  status: string;
}

interface OwnerMyEquipmentTabProps {
  items: OwnerEquipmentItem[];
  isLoading: boolean;
  error: string | null;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (
    id: string,
    updates: Partial<OwnerEquipmentItem>
  ) => Promise<void>;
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

const OwnerMyEquipmentTab: React.FC<OwnerMyEquipmentTabProps> = ({
  items,
  isLoading,
  error,
  onDelete,
  onUpdate,
}) => {
  const [editingItem, setEditingItem] = useState<OwnerEquipmentItem | null>(
    null
  );
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editQty, setEditQty] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openEdit = (item: OwnerEquipmentItem) => {
    setEditingItem(item);
    setEditName(item.name);
    setEditPrice(String(item.rentalPrice));
    setEditQty(String(item.availableQuantity));
    setEditLocation(item.location);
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
        location: editLocation.trim(),
      });
      setEditingItem(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          My Equipment
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          Manage all equipment listings you have added to EquipRent.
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
          You haven&apos;t listed any equipment yet. Use the{" "}
          <span className="font-semibold text-[#F97316]">Add Equipment</span>{" "}
          tab to create your first listing.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <table className="table w-full text-sm">
            <thead className="bg-[#0F172A] text-xs tracking-wider text-[#FFF7ED] uppercase">
              <tr>
                <th>Equipment Name</th>
                <th>Category</th>
                <th>Rental Price</th>
                <th>Available Quantity</th>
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
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="rounded-lg border border-[#F59E0B]/40 px-2.5 py-1 text-xs font-semibold text-[#F97316] hover:bg-[#F59E0B] hover:text-[#0F172A] dark:text-[#F59E0B]"
                      >
                        Update
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === item._id}
                        onClick={() => handleDelete(item._id)}
                        className="rounded-lg border border-rose-500/35 px-2.5 py-1 text-xs font-semibold text-rose-500 hover:bg-rose-500 hover:text-white disabled:opacity-50"
                      >
                        {deletingId === item._id ? "Deleting..." : "Delete"}
                      </button>
                      <Link
                        href={`/equipment/${item._id}`}
                        className="rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-semibold text-[#FFF7ED] hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
                      >
                        View Details
                      </Link>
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
            <div className="form-control">
              <label className="label text-xs font-semibold">Location</label>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                required
                className="input input-bordered w-full text-sm"
              />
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

export default OwnerMyEquipmentTab;
