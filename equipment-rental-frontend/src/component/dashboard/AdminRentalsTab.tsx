"use client";

import React from "react";

export interface AdminBookingItem {
  _id: string;
  customerName?: string;
  customerEmail?: string;
  customer?: { name?: string; email?: string };
  ownerName?: string;
  ownerEmail?: string;
  owner?: { name?: string; email?: string };
  equipmentName: string;
  rentalStartDate: string;
  rentalEndDate: string;
  totalAmount: number;
  currency?: string;
  paymentStatus: string;
  bookingStatus: string;
}

interface AdminRentalsTabProps {
  bookings: AdminBookingItem[];
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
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

const badgeClass = (status: string) => {
  const s = status.toLowerCase();
  if (s === "paid" || s === "completed" || s === "confirmed") {
    return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
  }
  if (s === "pending" || s === "active") {
    return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
  }
  return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
};

const AdminRentalsTab: React.FC<AdminRentalsTabProps> = ({
  bookings,
  isLoading,
  error,
  page,
  totalPages,
  onPageChange,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          All Rentals
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          Monitor all platform rental bookings, payments, and statuses.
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
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-10 text-center text-sm text-[#0F172A]/70 dark:border-white/10 dark:bg-[#0F172A] dark:text-slate-300">
          No rental bookings found on the platform yet.
        </div>
      ) : (
        <>
        <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <table className="table w-full text-sm">
            <thead className="bg-[#0F172A] text-xs tracking-wider text-[#FFF7ED] uppercase">
              <tr>
                <th>Customer Information</th>
                <th>Owner Information</th>
                <th>Equipment Name</th>
                <th>Rental Duration</th>
                <th>Booking Amount</th>
                <th>Payment Status</th>
                <th>Booking Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const custName =
                  b.customerName || b.customer?.name || "Customer";
                const custEmail =
                  b.customerEmail || b.customer?.email || "—";
                const ownerName = b.ownerName || b.owner?.name || "Owner";
                const ownerEmail = b.ownerEmail || b.owner?.email || "—";

                return (
                  <tr
                    key={b._id}
                    className="border-b border-[#0F172A]/10 hover:bg-[#FFF7ED]/60 dark:border-white/10 dark:hover:bg-white/5"
                  >
                    <td>
                      <p className="font-semibold text-[#0F172A] dark:text-[#FFF7ED]">
                        {custName}
                      </p>
                      <p className="text-xs text-[#0F172A]/60 dark:text-slate-400">
                        {custEmail}
                      </p>
                    </td>
                    <td>
                      <p className="font-semibold text-[#0F172A] dark:text-[#FFF7ED]">
                        {ownerName}
                      </p>
                      <p className="text-xs text-[#0F172A]/60 dark:text-slate-400">
                        {ownerEmail}
                      </p>
                    </td>
                    <td className="font-medium">{b.equipmentName}</td>
                    <td>
                      {formatDate(b.rentalStartDate)} –{" "}
                      {formatDate(b.rentalEndDate)}
                    </td>
                    <td className="font-bold">
                      {b.currency || "BDT"}{" "}
                      {Number(b.totalAmount || 0).toLocaleString()}
                    </td>
                    <td>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass(
                          b.paymentStatus || "Pending"
                        )}`}
                      >
                        {b.paymentStatus || "Pending"}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass(
                          b.bookingStatus || "Pending"
                        )}`}
                      >
                        {b.bookingStatus || "Pending"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="rounded-xl border border-[#0F172A]/15 bg-white px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-white/15 dark:bg-[#0F172A]"
            >
              Previous
            </button>
            <span className="text-xs font-medium text-[#0F172A]/70 dark:text-slate-300">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="rounded-xl border border-[#0F172A]/15 bg-white px-3.5 py-1.5 text-xs font-semibold disabled:opacity-40 dark:border-white/15 dark:bg-[#0F172A]"
            >
              Next
            </button>
          </div>
        )}
        </>
      )}
    </div>
  );
};

export default AdminRentalsTab;
