"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "../../../../lib/auth-client";
import { getAuthHeaders } from "../../../../lib/auth-token";
import BookingModal, {
  PendingBookingPayload,
} from "../../../component/equipment/BookingModal";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface EquipmentDetails {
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
  brand?: string;
  model?: string;
  image: string;
  termsAndConditions?: string;
  specifications?: Record<string, string>;
  owner?: {
    name?: string;
    email?: string;
    image?: string;
  };
}

const EquipmentDetailsContent = () => {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const equipmentId = params?.id || "";

  const [equipment, setEquipment] = useState<EquipmentDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [favoriteId, setFavoriteId] = useState<string | null>(null);
  const [favBusy, setFavBusy] = useState(false);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Private route guard
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/signin");
    }
  }, [isPending, session, router]);

  const userEmail = session?.user?.email || "";

  useEffect(() => {
    if (!equipmentId || !userEmail) return;
    let mounted = true;

    const loadDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const authHeaders = await getAuthHeaders(userEmail);
        const [eqRes, favRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/equipment/${equipmentId}`, {
            headers: authHeaders,
          }),
          fetch(
            `${API_BASE_URL}/api/favorites?email=${encodeURIComponent(
              userEmail
            )}`,
            { headers: authHeaders }
          ),
        ]);

        if (!eqRes.ok) {
          throw new Error("Equipment not found");
        }

        const eqJson = await eqRes.json();
        if (!mounted) return;
        setEquipment(eqJson.data || null);

        if (favRes.ok) {
          const favJson = await favRes.json();
          const match = (favJson.data || []).find(
            (f: { equipmentId: string; _id: string }) =>
              f.equipmentId === equipmentId
          );
          if (match) setFavoriteId(match._id);
        }
      } catch {
        if (mounted) setError("Unable to load equipment details.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    loadDetails();
    return () => {
      mounted = false;
    };
  }, [equipmentId, userEmail]);

  const handleToggleFavorite = async () => {
    if (!equipment || !userEmail) return;
    setFavBusy(true);
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      if (favoriteId) {
        const res = await fetch(`${API_BASE_URL}/api/favorites/${favoriteId}`, {
          method: "DELETE",
          headers: authHeaders,
        });
        if (!res.ok) throw new Error("Failed");
        setFavoriteId(null);
        showToast("success", "Removed from your favorites.");
      } else {
        const res = await fetch(`${API_BASE_URL}/api/favorites`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            userEmail,
            equipmentId: equipment._id,
            equipmentName: equipment.name,
            category: equipment.category,
            location: equipment.location,
            rentalPrice: equipment.rentalPrice,
            currency: equipment.currency || "BDT",
            rentalType: equipment.rentalType,
          }),
        });
        if (!res.ok) throw new Error("Failed");
        const json = await res.json();
        setFavoriteId(json.data?._id || null);
        showToast("success", "Added to your favorites!");
      }
    } catch {
      showToast("error", "Could not update favorites.");
    } finally {
      setFavBusy(false);
    }
  };

  const handleConfirmBooking = async (payload: PendingBookingPayload) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({
          ...payload,
          customerName: session?.user?.name || "Customer",
          customerEmail: userEmail,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.data?._id) {
        throw new Error(json.message || "Could not save booking.");
      }

      sessionStorage.setItem(
        "pendingBooking",
        JSON.stringify({ ...payload, bookingId: json.data._id })
      );
      setBookingModalOpen(false);
      showToast(
        "success",
        `Booking saved to My Rentals! Total: ${payload.currency} ${payload.totalAmount.toLocaleString()}. Redirecting to payment...`
      );
      setTimeout(() => {
        router.push(`/payment?equipmentId=${payload.equipmentId}`);
      }, 900);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not save booking."
      );
    }
  };

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF7ED] dark:bg-[#0B1120]">
        <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
      </div>
    );
  }

  return (
    <main className="flex-1 bg-[#FFF7ED] py-10 text-[#0F172A] transition-colors sm:py-14 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      {/* Toast Notification */}
      {toast && (
        <div className="toast toast-top toast-end z-50">
          <div
            role="alert"
            className={`alert shadow-lg ${
              toast.type === "success" ? "alert-success" : "alert-error"
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/all-equipment"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F97316] hover:underline dark:text-[#F59E0B]"
          >
            ← Back to All Equipment
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
          </div>
        ) : error || !equipment ? (
          <div className="rounded-2xl border border-error/30 bg-error/10 p-8 text-center text-error">
            {error || "Equipment not found."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Equipment Image */}
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl border border-[#0F172A]/10 bg-[#0F172A] shadow-xl dark:border-white/10">
                <Image
                  src={equipment.image}
                  alt={equipment.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 rounded-full bg-[#0F172A]/85 px-3.5 py-1 text-xs font-semibold text-[#FFF7ED] backdrop-blur-sm">
                  {equipment.category}
                </span>
              </div>
            </div>

            {/* Right: Equipment Info & Actions */}
            <div className="space-y-6 lg:col-span-6">
              <div className="rounded-3xl border border-[#0F172A]/10 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#0F172A]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      equipment.availableQuantity > 0
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {equipment.availableQuantity > 0
                      ? `${equipment.availableQuantity} Available`
                      : "Out of Stock"}
                  </span>
                  <span className="text-xs font-medium text-[#0F172A]/65 dark:text-slate-400">
                    Location: {equipment.location}
                  </span>
                </div>

                <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {equipment.name}
                </h1>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-black text-[#F97316] dark:text-[#F59E0B]">
                    {equipment.currency || "BDT"}{" "}
                    {Number(equipment.rentalPrice).toLocaleString()}
                  </span>
                  <span className="text-sm font-medium text-[#0F172A]/60 dark:text-slate-400">
                    / {equipment.rentalType}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#0F172A]/80 dark:text-slate-300">
                  {equipment.description}
                </p>

                {/* Metadata Grid */}
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-[#FFF7ED] p-4 text-xs sm:grid-cols-3 dark:bg-white/5">
                  <div>
                    <p className="text-[#0F172A]/60 dark:text-slate-400">
                      Brand
                    </p>
                    <p className="mt-0.5 font-bold">
                      {equipment.brand || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#0F172A]/60 dark:text-slate-400">
                      Model
                    </p>
                    <p className="mt-0.5 font-bold">
                      {equipment.model || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#0F172A]/60 dark:text-slate-400">
                      Condition
                    </p>
                    <p className="mt-0.5 font-bold">
                      {equipment.condition || "Good"}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={equipment.availableQuantity <= 0}
                    onClick={() => setBookingModalOpen(true)}
                    className="flex-1 rounded-xl bg-[#0F172A] px-6 py-3.5 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
                  >
                    Book Now
                  </button>

                  <button
                    type="button"
                    disabled={favBusy}
                    onClick={handleToggleFavorite}
                    className={`rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors ${
                      favoriteId
                        ? "border-[#F97316] bg-[#F97316]/10 text-[#F97316]"
                        : "border-[#0F172A]/20 hover:border-[#F59E0B] dark:border-white/20"
                    }`}
                  >
                    {favBusy
                      ? "Updating..."
                      : favoriteId
                        ? "♥ Saved in Favorites"
                        : "♡ Add to Favorites"}
                  </button>
                </div>
              </div>

              {/* Owner Information */}
              <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
                <h2 className="text-xs font-bold tracking-wider text-[#F97316] uppercase dark:text-[#F59E0B]">
                  Owner Information
                </h2>
                <div className="mt-3 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-sm font-bold text-[#0F172A]">
                    {(equipment.owner?.name || "OW").slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-bold">
                      {equipment.owner?.name || "Verified Owner"}
                    </p>
                    <p className="text-xs text-[#0F172A]/65 dark:text-slate-400">
                      {equipment.owner?.email || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rental Terms and Conditions */}
              {equipment.termsAndConditions && (
                <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
                  <h2 className="text-xs font-bold tracking-wider text-[#F97316] uppercase dark:text-[#F59E0B]">
                    Rental Terms &amp; Conditions
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F172A]/80 dark:text-slate-300">
                    {equipment.termsAndConditions}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {bookingModalOpen && equipment && (
        <BookingModal
          equipment={equipment}
          userEmail={userEmail}
          onClose={() => setBookingModalOpen(false)}
          onConfirmBooking={handleConfirmBooking}
          showToast={showToast}
        />
      )}
    </main>
  );
};

const EquipmentDetailsPage = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#FFF7ED] dark:bg-[#0B1120]">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <EquipmentDetailsContent />
    </Suspense>
  );
};

export default EquipmentDetailsPage;
