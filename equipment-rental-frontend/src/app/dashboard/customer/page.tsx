"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../../../../lib/auth-client";
import { getAuthHeaders } from "../../../../lib/auth-token";
import CustomerRentalsTab, {
  CustomerBooking,
} from "../../../component/dashboard/CustomerRentalsTab";
import CustomerFavoritesTab, {
  FavoriteItem,
} from "../../../component/dashboard/CustomerFavoritesTab";
import CustomerProfileTab, {
  UserProfileData,
} from "../../../component/dashboard/CustomerProfileTab";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type TabKey = "rentals" | "favorites" | "profile";

interface BookingStats {
  totalRentals: number;
  activeCount: number;
  completedCount: number;
  totalSpent: number;
}

const CustomerDashboardContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const tabParam = searchParams.get("tab");
  const activeTab: TabKey =
    tabParam === "favorites" || tabParam === "profile" ? tabParam : "rentals";

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Rentals state
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [rentalsPage, setRentalsPage] = useState(1);
  const [rentalsTotalPages, setRentalsTotalPages] = useState(1);
  const [rentalsLoading, setRentalsLoading] = useState(true);
  const [rentalsError, setRentalsError] = useState<string | null>(null);
  const [stats, setStats] = useState<BookingStats>({
    totalRentals: 0,
    activeCount: 0,
    completedCount: 0,
    totalSpent: 0,
  });

  // Favorites state
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Profile state
  const [profile, setProfile] = useState<UserProfileData>({
    name: "",
    email: "",
    image: "",
    phone: "",
    address: "",
  });

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  // Private route guard: only redirect once session check finishes
  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/signin");
    }
  }, [isPending, session, router]);

  const userEmail = session?.user?.email || "";

  // Fetch customer rentals
  useEffect(() => {
    if (!userEmail) return;
    let mounted = true;

    const loadRentals = async () => {
      try {
        setRentalsLoading(true);
        setRentalsError(null);
        const authHeaders = await getAuthHeaders(userEmail);
        const res = await fetch(
          `${API_BASE_URL}/api/bookings/customer?email=${encodeURIComponent(
            userEmail
          )}&page=${rentalsPage}&limit=5`,
          { headers: authHeaders }
        );
        if (!res.ok) throw new Error("Failed to load rentals");
        const json = await res.json();
        if (mounted) {
          setBookings(Array.isArray(json.data) ? json.data : []);
          setRentalsTotalPages(json.totalPages || 1);
          if (json.stats) setStats(json.stats);
        }
      } catch {
        if (mounted) setRentalsError("Unable to load your rentals right now.");
      } finally {
        if (mounted) setRentalsLoading(false);
      }
    };

    loadRentals();
    return () => {
      mounted = false;
    };
  }, [userEmail, rentalsPage, refreshKey]);

  // Fetch customer favorites & profile
  useEffect(() => {
    if (!userEmail) return;
    let mounted = true;

    const loadFavoritesAndProfile = async () => {
      try {
        setFavoritesLoading(true);
        setFavoritesError(null);
        const authHeaders = await getAuthHeaders(userEmail);
        const [favRes, profRes] = await Promise.all([
          fetch(
            `${API_BASE_URL}/api/favorites?email=${encodeURIComponent(
              userEmail
            )}`,
            { headers: authHeaders }
          ),
          fetch(
            `${API_BASE_URL}/api/users/profile?email=${encodeURIComponent(
              userEmail
            )}`
          ),
        ]);

        if (favRes.ok) {
          const favJson = await favRes.json();
          if (mounted) {
            setFavorites(Array.isArray(favJson.data) ? favJson.data : []);
          }
        } else if (mounted) {
          setFavoritesError("Unable to load favorites.");
        }

        if (profRes.ok) {
          const profJson = await profRes.json();
          const dbUser = profJson.data;
          if (mounted) {
            setProfile({
              name: dbUser?.name || session?.user?.name || "",
              email: userEmail,
              image: dbUser?.image || session?.user?.image || "",
              phone: dbUser?.phone || "",
              address: dbUser?.address || "",
            });
          }
        }
      } catch {
        if (mounted) setFavoritesError("Unable to load favorites.");
      } finally {
        if (mounted) setFavoritesLoading(false);
      }
    };

    loadFavoritesAndProfile();
    return () => {
      mounted = false;
    };
  }, [userEmail, session?.user?.name, session?.user?.image]);

  const handleRemoveFavorite = async (id: string) => {
    setRemovingId(id);
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/favorites/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (!res.ok) throw new Error("Failed");
      setFavorites((prev) => prev.filter((item) => item._id !== id));
      showToast("success", "Removed from favorites.");
    } catch {
      showToast("error", "Could not remove favorite item.");
    } finally {
      setRemovingId(null);
    }
  };

  const handlePayNow = async (booking: CustomerBooking) => {
    setPayingId(booking._id);
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(
        `${API_BASE_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({
            bookingId: booking._id,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.message || "Unable to start Stripe Checkout.");
      }
      window.location.href = json.url;
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to start payment."
      );
      setPayingId(null);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/bookings/${bookingId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Failed to cancel booking.");
      }
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
      setRefreshKey((k) => k + 1);
      showToast("success", "Pending booking cancelled.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not cancel booking."
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleSaveProfile = async (updated: UserProfileData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed");
      setProfile(updated);
      showToast("success", "Profile updated successfully!");
    } catch {
      showToast("error", "Failed to update profile.");
    }
  };

  if (isPending || !session?.user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
      </div>
    );
  }

  const activePct =
    stats.totalRentals > 0
      ? Math.round((stats.activeCount / stats.totalRentals) * 100)
      : 0;
  const completedPct =
    stats.totalRentals > 0
      ? Math.round((stats.completedCount / stats.totalRentals) * 100)
      : 0;

  return (
    <div className="space-y-6">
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

      {/* Top Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Rentals
          </p>
          <p className="mt-2 text-2xl font-extrabold">{stats.totalRentals}</p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Active Bookings
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#F59E0B]">
            {stats.activeCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Saved Favorites
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#F97316]">
            {favorites.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Spent
          </p>
          <p className="mt-2 text-2xl font-extrabold">
            BDT {stats.totalSpent.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Visual Rental Activity Bar */}
      <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
        <div className="mb-3 flex items-center justify-between text-xs font-semibold">
          <span>Rental Activity Breakdown</span>
          <span className="text-[#0F172A]/60 dark:text-slate-400">
            Active {activePct}% • Completed {completedPct}%
          </span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#FFF7ED] dark:bg-white/10">
          <div
            style={{ width: `${activePct}%` }}
            className="bg-[#F59E0B] transition-all duration-500"
          />
          <div
            style={{ width: `${completedPct}%` }}
            className="bg-emerald-500 transition-all duration-500"
          />
        </div>
      </div>

      {/* Active Tab Content */}
      {activeTab === "rentals" && (
        <CustomerRentalsTab
          bookings={bookings}
          isLoading={rentalsLoading}
          error={rentalsError}
          page={rentalsPage}
          totalPages={rentalsTotalPages}
          payingId={payingId}
          cancellingId={cancellingId}
          onPageChange={setRentalsPage}
          onPayNow={handlePayNow}
          onCancelBooking={handleCancelBooking}
        />
      )}

      {activeTab === "favorites" && (
        <CustomerFavoritesTab
          favorites={favorites}
          isLoading={favoritesLoading}
          error={favoritesError}
          removingId={removingId}
          onRemoveFavorite={handleRemoveFavorite}
        />
      )}

      {activeTab === "profile" && (
        <CustomerProfileTab
          key={profile.email + profile.name}
          profile={profile}
          onSaveProfile={handleSaveProfile}
        />
      )}
    </div>
  );
};

const CustomerDashboard = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <CustomerDashboardContent />
    </Suspense>
  );
};

export default CustomerDashboard;
