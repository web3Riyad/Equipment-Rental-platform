"use client";

import React, { useMemo, useState } from "react";
import { getAuthHeaders } from "../../../lib/auth-token";

export interface BookingEquipmentSummary {
  _id: string;
  name: string;
  rentalPrice: number;
  currency?: string;
  rentalType: string;
  availableQuantity: number;
  owner?: {
    name?: string;
    email?: string;
    image?: string;
  };
}

export interface PendingBookingPayload {
  bookingId?: string;
  equipmentId: string;
  equipmentName: string;
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  contactNumber: string;
  deliveryAddress: string;
  additionalNotes: string;
  days: number;
  totalAmount: number;
  currency: string;
  ownerName: string;
  ownerEmail: string;
}

interface BookingModalProps {
  equipment: BookingEquipmentSummary;
  userEmail: string;
  onClose: () => void;
  onConfirmBooking: (payload: PendingBookingPayload) => Promise<void>;
  showToast: (type: "success" | "error", message: string) => void;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const BookingModal: React.FC<BookingModalProps> = ({
  equipment,
  userEmail,
  onClose,
  onConfirmBooking,
  showToast,
}) => {
  const [rentalStartDate, setRentalStartDate] = useState("");
  const [rentalEndDate, setRentalEndDate] = useState("");
  const [requiredQuantity, setRequiredQuantity] = useState(1);
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  const currency = equipment.currency || "BDT";

  const preview = useMemo(() => {
    if (!rentalStartDate || !rentalEndDate) return null;
    const start = new Date(rentalStartDate);
    const end = new Date(rentalEndDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return null;
    }
    const days = Math.max(
      1,
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );
    let billingUnits = days;
    if (equipment.rentalType === "Weekly") {
      billingUnits = Math.ceil(days / 7);
    } else if (equipment.rentalType === "Monthly") {
      billingUnits = Math.ceil(days / 30);
    }
    const qty = Math.max(1, requiredQuantity || 1);
    const totalAmount = billingUnits * Number(equipment.rentalPrice) * qty;
    return { days, billingUnits, totalAmount };
  }, [
    rentalStartDate,
    rentalEndDate,
    requiredQuantity,
    equipment.rentalPrice,
    equipment.rentalType,
  ]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!rentalStartDate || !rentalEndDate || !contactNumber.trim() || !deliveryAddress.trim()) {
      showToast("error", "Please fill in all required booking fields.");
      return;
    }

    if (!preview) {
      showToast("error", "End date must be on or after start date.");
      return;
    }

    if (requiredQuantity > equipment.availableQuantity) {
      showToast(
        "error",
        `Only ${equipment.availableQuantity} unit(s) available.`
      );
      return;
    }

    setIsChecking(true);
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(
        `${API_BASE_URL}/api/equipment/${equipment._id}/check-availability`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            rentalStartDate,
            rentalEndDate,
            requiredQuantity,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok || !json.available) {
        showToast(
          "error",
          json.message || "Equipment is not available for the selected quantity."
        );
        return;
      }

      await onConfirmBooking({
        equipmentId: equipment._id,
        equipmentName: equipment.name,
        rentalStartDate,
        rentalEndDate,
        requiredQuantity,
        contactNumber: contactNumber.trim(),
        deliveryAddress: deliveryAddress.trim(),
        additionalNotes: additionalNotes.trim(),
        days: json.days,
        totalAmount: json.totalAmount,
        currency: json.currency || currency,
        ownerName: equipment.owner?.name || "Owner",
        ownerEmail: equipment.owner?.email || "",
      });
    } catch {
      showToast("error", "Could not verify availability. Please try again.");
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0F172A]">
        <div className="flex items-start justify-between gap-3 border-b border-[#0F172A]/10 pb-4 dark:border-white/10">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A] dark:text-[#FFF7ED]">
              Book Equipment
            </h3>
            <p className="mt-0.5 text-xs text-[#0F172A]/70 dark:text-slate-300">
              {equipment.name} ({currency}{" "}
              {Number(equipment.rentalPrice).toLocaleString()} /{" "}
              {equipment.rentalType})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="btn btn-ghost btn-sm btn-circle"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control">
              <label htmlFor="start-date" className="label">
                <span className="label-text text-xs font-semibold">
                  Rental Start Date
                </span>
              </label>
              <input
                id="start-date"
                type="date"
                value={rentalStartDate}
                onChange={(e) => setRentalStartDate(e.target.value)}
                required
                className="input input-bordered w-full text-sm focus:input-warning"
              />
            </div>

            <div className="form-control">
              <label htmlFor="end-date" className="label">
                <span className="label-text text-xs font-semibold">
                  Rental End Date
                </span>
              </label>
              <input
                id="end-date"
                type="date"
                min={rentalStartDate || undefined}
                value={rentalEndDate}
                onChange={(e) => setRentalEndDate(e.target.value)}
                required
                className="input input-bordered w-full text-sm focus:input-warning"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control">
              <label htmlFor="req-qty" className="label">
                <span className="label-text text-xs font-semibold">
                  Required Quantity (Max: {equipment.availableQuantity})
                </span>
              </label>
              <input
                id="req-qty"
                type="number"
                min={1}
                max={equipment.availableQuantity}
                value={requiredQuantity}
                onChange={(e) =>
                  setRequiredQuantity(Math.max(1, Number(e.target.value) || 1))
                }
                required
                className="input input-bordered w-full text-sm focus:input-warning"
              />
            </div>

            <div className="form-control">
              <label htmlFor="contact-num" className="label">
                <span className="label-text text-xs font-semibold">
                  Contact Number
                </span>
              </label>
              <input
                id="contact-num"
                type="tel"
                placeholder="+880 1700-000000"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                required
                className="input input-bordered w-full text-sm focus:input-warning"
              />
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="delivery-address" className="label">
              <span className="label-text text-xs font-semibold">
                Delivery Address
              </span>
            </label>
            <input
              id="delivery-address"
              type="text"
              placeholder="House, Road, Area, City"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
              className="input input-bordered w-full text-sm focus:input-warning"
            />
          </div>

          <div className="form-control">
            <label htmlFor="additional-notes" className="label">
              <span className="label-text text-xs font-semibold">
                Additional Notes (Optional)
              </span>
            </label>
            <textarea
              id="additional-notes"
              rows={2}
              placeholder="Any pickup or delivery instructions..."
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              className="textarea textarea-bordered w-full text-sm focus:textarea-warning"
            />
          </div>

          {/* Calculated Rental Summary */}
          {preview && (
            <div className="rounded-xl border border-[#F59E0B]/30 bg-[#FFF7ED] p-4 dark:bg-white/5">
              <div className="flex items-center justify-between text-xs text-[#0F172A]/75 dark:text-slate-300">
                <span>Duration</span>
                <span className="font-semibold">
                  {preview.days} {preview.days === 1 ? "day" : "days"} (
                  {preview.billingUnits} {equipment.rentalType} unit
                  {preview.billingUnits > 1 ? "s" : ""})
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-xs text-[#0F172A]/75 dark:text-slate-300">
                <span>Quantity</span>
                <span className="font-semibold">{requiredQuantity}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-[#0F172A]/10 pt-2 text-sm font-extrabold dark:border-white/10">
                <span>Total Rental Amount</span>
                <span className="text-[#F97316] dark:text-[#F59E0B]">
                  {currency} {preview.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isChecking}
              className="rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-50 dark:bg-[#F59E0B] dark:text-[#0F172A]"
            >
              {isChecking ? "Checking Availability..." : "Confirm & Proceed"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
