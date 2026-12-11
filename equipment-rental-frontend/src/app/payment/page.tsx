"use client";

import React, { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../../../lib/auth-client";
import { getAuthHeaders } from "../../../lib/auth-token";
import { PendingBookingPayload } from "../../component/equipment/BookingModal";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const subscribeEmpty = () => () => {};
const getPendingBookingSnapshot = () =>
  sessionStorage.getItem("pendingBooking");
const getServerPendingBookingSnapshot = () => "__SSR__";

const PaymentPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const cancelled = searchParams.get("cancelled") === "true";

  const rawBooking = useSyncExternalStore(
    subscribeEmpty,
    getPendingBookingSnapshot,
    getServerPendingBookingSnapshot
  );
  const loadedStorage = rawBooking !== "__SSR__";
  let booking: PendingBookingPayload | null = null;
  if (loadedStorage && rawBooking) {
    try {
      booking = JSON.parse(rawBooking) as PendingBookingPayload;
    } catch {
      booking = null;
    }
  }

  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/signin");
    }
  }, [isPending, session, router]);

  const handleStripeCheckout = async () => {
    if (!booking || !session?.user?.email) return;
    setErrorMessage(null);
    setIsRedirecting(true);

    try {
      const authHeaders = await getAuthHeaders(session.user.email);
      const res = await fetch(
        `${API_BASE_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            ...booking,
            customerName: session.user.name || "Customer",
            customerEmail: session.user.email,
          }),
        }
      );

      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.message || "Unable to start Stripe Checkout.");
      }

      window.location.href = json.url;
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Payment initialization failed."
      );
      setIsRedirecting(false);
    }
  };

  if (isPending || !session?.user || !loadedStorage) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF7ED] dark:bg-[#0B1120]">
        <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
      </div>
    );
  }

  return (
    <main className="flex-1 bg-[#FFF7ED] py-12 text-[#0F172A] transition-colors sm:py-16 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="mb-6">
          <Link
            href={
              booking
                ? `/equipment/${booking.equipmentId}`
                : "/all-equipment"
            }
            className="text-sm font-semibold text-[#F97316] hover:underline dark:text-[#F59E0B]"
          >
            ← Back
          </Link>
        </div>

        {cancelled && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-300"
          >
            Payment was cancelled. You can review your booking summary and try
            again below.
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-error/40 bg-error/10 p-4 text-sm text-error"
          >
            {errorMessage}
          </div>
        )}

        {!booking ? (
          <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
            <h1 className="text-xl font-bold">No Pending Booking Found</h1>
            <p className="mt-2 text-sm text-[#0F172A]/70 dark:text-slate-300">
              Please select an equipment item and confirm your rental dates
              first.
            </p>
            <Link
              href="/all-equipment"
              className="mt-5 inline-block rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
            >
              Browse Equipment
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-[#0F172A]">
            <div className="border-b border-[#0F172A]/10 pb-5 dark:border-white/10">
              <p className="text-xs font-bold tracking-[0.2em] text-[#F97316] uppercase dark:text-[#F59E0B]">
                SECURE STRIPE CHECKOUT
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold">
                Booking &amp; Payment Summary
              </h1>
            </div>

            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Equipment
                </dt>
                <dd className="font-bold text-right">{booking.equipmentName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Rental Period
                </dt>
                <dd className="font-semibold text-right">
                  {booking.rentalStartDate} to {booking.rentalEndDate} (
                  {booking.days} {booking.days === 1 ? "day" : "days"})
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Quantity
                </dt>
                <dd className="font-semibold">{booking.requiredQuantity}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Contact Number
                </dt>
                <dd className="font-semibold">{booking.contactNumber}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Delivery Address
                </dt>
                <dd className="font-semibold text-right">
                  {booking.deliveryAddress}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-[#0F172A]/10 pt-4 text-base font-extrabold dark:border-white/10">
                <dt>Total Amount</dt>
                <dd className="text-[#F97316] dark:text-[#F59E0B]">
                  {booking.currency} {Number(booking.totalAmount).toLocaleString()}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={isRedirecting}
              onClick={handleStripeCheckout}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-6 py-3.5 text-sm font-semibold text-[#FFF7ED] shadow-md transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
            >
              {isRedirecting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Redirecting to Stripe...
                </>
              ) : (
                "Pay Securely with Stripe"
              )}
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

const PaymentPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF7ED] dark:bg-[#0B1120]">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <PaymentPageContent />
    </Suspense>
  );
};

export default PaymentPage;
