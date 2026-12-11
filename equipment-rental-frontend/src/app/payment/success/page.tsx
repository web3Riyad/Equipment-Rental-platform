"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "../../../../lib/auth-client";
import { getAuthHeaders } from "../../../../lib/auth-token";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface VerifiedPaymentData {
  transactionId: string;
  equipmentName: string;
  amount: number;
  currency: string;
}

const PaymentSuccessContent = () => {
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();
  const sessionId = searchParams.get("session_id") || "";
  const bookingId = searchParams.get("bookingId") || "";

  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    sessionId && bookingId ? "verifying" : "error"
  );
  const [paymentInfo, setPaymentInfo] = useState<VerifiedPaymentData | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string>(
    sessionId && bookingId ? "" : "Missing Stripe session or booking details."
  );

  useEffect(() => {
    if (!sessionId || !bookingId || isPending) return;
    let mounted = true;

    const verifyPayment = async () => {
      try {
        const authHeaders = await getAuthHeaders(
          session?.user?.email || undefined
        );
        const res = await fetch(
          `${API_BASE_URL}/api/payments/verify-session`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", ...authHeaders },
            body: JSON.stringify({ sessionId, bookingId }),
          }
        );

        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Payment verification failed.");
        }

        sessionStorage.removeItem("pendingBooking");
        if (mounted) {
          setPaymentInfo({
            transactionId: json.payment?.transactionId || sessionId,
            equipmentName:
              json.booking?.equipmentName ||
              json.payment?.equipmentName ||
              "Equipment Rental",
            amount: Number(
              json.payment?.amount || json.booking?.totalAmount || 0
            ),
            currency: json.payment?.currency || "BDT",
          });
          setStatus("success");
        }
      } catch (err) {
        if (mounted) {
          setErrorMessage(
            err instanceof Error ? err.message : "Could not verify payment."
          );
          setStatus("error");
        }
      }
    };

    verifyPayment();
    return () => {
      mounted = false;
    };
  }, [sessionId, bookingId, isPending, session?.user?.email]);

  return (
    <main className="flex flex-1 items-center justify-center bg-[#FFF7ED] px-4 py-14 text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      <div className="w-full max-w-lg rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-xl dark:border-white/10 dark:bg-[#0F172A]">
        {status === "verifying" && (
          <div className="space-y-4 py-6">
            <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
            <h1 className="text-xl font-bold">Confirming Your Payment...</h1>
            <p className="text-sm text-[#0F172A]/70 dark:text-slate-300">
              Please wait while we verify your Stripe transaction and confirm
              your booking.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4 py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
              ✕
            </div>
            <h1 className="text-2xl font-extrabold">Payment Verification Issue</h1>
            <p className="text-sm text-[#0F172A]/70 dark:text-slate-300">
              {errorMessage}
            </p>
            <div className="pt-3">
              <Link
                href="/dashboard/customer?tab=rentals"
                className="inline-block rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] dark:bg-[#F59E0B] dark:text-[#0F172A]"
              >
                Go to My Rentals
              </Link>
            </div>
          </div>
        )}

        {status === "success" && paymentInfo && (
          <div className="space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-2xl font-bold text-emerald-500">
              ✓
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-emerald-500 uppercase">
                PAYMENT CONFIRMED
              </p>
              <h1 className="mt-1 text-2xl font-extrabold">
                Booking Successful!
              </h1>
              <p className="mt-1.5 text-sm text-[#0F172A]/70 dark:text-slate-300">
                Your rental booking is confirmed and transaction details have
                been saved.
              </p>
            </div>

            <dl className="space-y-2.5 rounded-2xl bg-[#FFF7ED] p-4 text-left text-xs sm:text-sm dark:bg-white/5">
              <div className="flex justify-between gap-3">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Equipment
                </dt>
                <dd className="font-bold text-right">
                  {paymentInfo.equipmentName}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Amount Paid
                </dt>
                <dd className="font-extrabold text-[#F97316] dark:text-[#F59E0B]">
                  {paymentInfo.currency}{" "}
                  {paymentInfo.amount.toLocaleString()}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[#0F172A]/65 dark:text-slate-400">
                  Transaction ID
                </dt>
                <dd className="truncate font-mono text-xs">
                  {paymentInfo.transactionId}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard/customer?tab=rentals"
                className="rounded-xl bg-[#0F172A] px-5 py-3 text-sm font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
              >
                View My Rentals
              </Link>
              <Link
                href="/all-equipment"
                className="rounded-xl border border-[#0F172A]/15 px-5 py-3 text-sm font-semibold transition-colors hover:border-[#F59E0B] dark:border-white/15"
              >
                Browse More Gear
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

const PaymentSuccessPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF7ED] dark:bg-[#0B1120]">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
};

export default PaymentSuccessPage;
