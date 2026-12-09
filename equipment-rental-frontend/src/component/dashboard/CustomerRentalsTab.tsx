"use client";

import React from "react";

export interface CustomerBooking {
  _id: string;
  equipmentId?: string;
  equipmentName: string;
  rentalStartDate: string;
  rentalEndDate: string;
  bookingDate?: string;
  createdAt?: string;
  totalAmount: number;
  currency?: string;
  paymentStatus: string;
  bookingStatus: string;
}

interface CustomerRentalsTabProps {
  bookings: CustomerBooking[];
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  payingId: string | null;
  cancellingId: string | null;
  onPageChange: (page: number) => void;
  onPayNow: (booking: CustomerBooking) => void;
  onCancelBooking: (bookingId: string) => void;
}

const formatDate = (value?: string) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const badgeClass = (status: string) => {
  const s = status.toLowerCase();
  if (s === "paid" || s === "completed" || s === "confirmed" || s === "approved") {
    return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
  }
  if (s === "pending" || s === "active") {
    return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
  }
  return "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30";
};

const CustomerRentalsTab: React.FC<CustomerRentalsTabProps> = ({
  bookings,
  isLoading,
  error,
  page,
  totalPages,
  payingId,
  cancellingId,
  onPageChange,
  onPayNow,
  onCancelBooking,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#FFF7ED]">
          My Rentals
        </h2>
        <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
          Track your active and past equipment rental bookings.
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
          You have no rental bookings yet.
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-[#0F172A]/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
            <table className="table w-full text-sm">
              <thead className="bg-[#0F172A] text-xs tracking-wider text-[#FFF7ED] uppercase">
                <tr>
                  <th>Equipment Name</th>
                  <th>Rental Start Date</th>
                  <th>Rental End Date</th>
                  <th>Booking Date</th>
                  <th>Total Amount</th>
                  <th>Payment Status</th>
                  <th>Booking Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const isPaid =
                    (booking.paymentStatus || "").toLowerCase() === "paid";
                  return (
                    <tr
                      key={booking._id}
                      className="border-b border-[#0F172A]/10 hover:bg-[#FFF7ED]/60 dark:border-white/10 dark:hover:bg-white/5"
                    >
                      <td className="font-semibold text-[#0F172A] dark:text-[#FFF7ED]">
                        {booking.equipmentName}
                      </td>
                      <td>{formatDate(booking.rentalStartDate)}</td>
                      <td>{formatDate(booking.rentalEndDate)}</td>
                      <td>
                        {formatDate(booking.bookingDate || booking.createdAt)}
                      </td>
                      <td className="font-bold">
                        {booking.currency || "BDT"}{" "}
                        {Number(booking.totalAmount || 0).toLocaleString()}
                      </td>
                      <td>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass(
                            booking.paymentStatus || "Pending"
                          )}`}
                        >
                          {booking.paymentStatus || "Pending"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass(
                            booking.bookingStatus || "Pending"
                          )}`}
                        >
                          {booking.bookingStatus || "Pending"}
                        </span>
                      </td>
                      <td className="text-right">
                        {isPaid ? (
                          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            Completed ✓
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={
                                payingId === booking._id ||
                                cancellingId === booking._id
                              }
                              onClick={() => onPayNow(booking)}
                              className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
                            >
                              {payingId === booking._id
                                ? "Redirecting..."
                                : "Pay Now"}
                            </button>
                            <button
                              type="button"
                              disabled={
                                payingId === booking._id ||
                                cancellingId === booking._id
                              }
                              onClick={() => onCancelBooking(booking._id)}
                              className="rounded-lg border border-rose-500/35 px-3 py-1.5 text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-500 hover:text-white disabled:opacity-50"
                            >
                              {cancellingId === booking._id
                                ? "Cancelling..."
                                : "Cancel"}
                            </button>
                          </div>
                        )}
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

export default CustomerRentalsTab;
