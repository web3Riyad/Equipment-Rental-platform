"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../../../../lib/auth-client";
import { getAuthHeaders } from "../../../../lib/auth-token";
import OwnerAddEquipmentTab from "../../../component/dashboard/OwnerAddEquipmentTab";
import OwnerMyEquipmentTab, {
  OwnerEquipmentItem,
} from "../../../component/dashboard/OwnerMyEquipmentTab";
import OwnerRentalsTab, {
  OwnerBookingItem,
} from "../../../component/dashboard/OwnerRentalsTab";
import CustomerProfileTab, {
  UserProfileData,
} from "../../../component/dashboard/CustomerProfileTab";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type OwnerTabKey = "add" | "equipment" | "rentals" | "profile";

interface OwnerAnalytics {
  totalListed: number;
  approvedCount: number;
  pendingCount: number;
  completedRentals: number;
  totalEarnings: number;
  monthlyEarnings: number;
  monthlyBreakdown: { label: string; amount: number }[];
}

const OwnerDashboardContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const tabParam = searchParams.get("tab");
  const activeTab: OwnerTabKey =
    tabParam === "equipment" || tabParam === "rentals" || tabParam === "profile"
      ? tabParam
      : "add";

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [items, setItems] = useState<OwnerEquipmentItem[]>([]);
  const [equipmentLoading, setEquipmentLoading] = useState(true);
  const [equipmentError, setEquipmentError] = useState<string | null>(null);

  const [bookings, setBookings] = useState<OwnerBookingItem[]>([]);
  const [bookingsPage, setBookingsPage] = useState(1);
  const [bookingsTotalPages, setBookingsTotalPages] = useState(1);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  const [analytics, setAnalytics] = useState<OwnerAnalytics>({
    totalListed: 0,
    approvedCount: 0,
    pendingCount: 0,
    completedRentals: 0,
    totalEarnings: 0,
    monthlyEarnings: 0,
    monthlyBreakdown: [],
  });

  const [profile, setProfile] = useState<UserProfileData>({
    name: "",
    email: "",
    image: "",
    phone: "",
    address: "",
  });

  const [refreshKey, setRefreshKey] = useState(0);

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
  const userName = session?.user?.name || "";
  const userImage = session?.user?.image || "";

  useEffect(() => {
    if (!userEmail) return;
    let mounted = true;

    const fetchOwnerData = async () => {
      try {
        const authHeaders = await getAuthHeaders(userEmail);
        const [eqRes, bkRes, profRes] = await Promise.all([
          fetch(
            `${API_BASE_URL}/api/equipment/owner?email=${encodeURIComponent(
              userEmail
            )}`,
            { headers: authHeaders }
          ),
          fetch(
            `${API_BASE_URL}/api/bookings/owner?email=${encodeURIComponent(
              userEmail
            )}&page=${bookingsPage}&limit=5`,
            { headers: authHeaders }
          ),
          fetch(
            `${API_BASE_URL}/api/users/profile?email=${encodeURIComponent(
              userEmail
            )}`
          ),
        ]);

        if (!mounted) return;

        if (eqRes.ok) {
          const eqJson = await eqRes.json();
          setItems(Array.isArray(eqJson.data) ? eqJson.data : []);
          if (eqJson.analytics) setAnalytics(eqJson.analytics);
        } else {
          setEquipmentError("Unable to load your equipment.");
        }

        if (bkRes.ok) {
          const bkJson = await bkRes.json();
          setBookings(Array.isArray(bkJson.data) ? bkJson.data : []);
          setBookingsTotalPages(bkJson.totalPages || 1);
        } else {
          setBookingsError("Unable to load equipment rentals.");
        }

        if (profRes.ok) {
          const profJson = await profRes.json();
          const dbUser = profJson.data;
          setProfile({
            name: dbUser?.name || userName,
            email: userEmail,
            image: dbUser?.image || userImage,
            phone: dbUser?.phone || "",
            address: dbUser?.address || "",
          });
        }
      } catch {
        if (!mounted) return;
        setEquipmentError("Unable to load dashboard data.");
        setBookingsError("Unable to load equipment rentals.");
      } finally {
        if (mounted) {
          setEquipmentLoading(false);
          setBookingsLoading(false);
        }
      }
    };

    fetchOwnerData();
    return () => {
      mounted = false;
    };
  }, [userEmail, userName, userImage, bookingsPage, refreshKey]);

  const handleDeleteEquipment = async (id: string) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/equipment/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (!res.ok) throw new Error("Failed");
      setItems((prev) => prev.filter((item) => item._id !== id));
      showToast("success", "Equipment deleted successfully.");
    } catch {
      showToast("error", "Failed to delete equipment.");
    }
  };

  const handleUpdateEquipment = async (
    id: string,
    updates: Partial<OwnerEquipmentItem>
  ) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/equipment/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setItems((prev) =>
        prev.map((item) => (item._id === id ? json.data : item))
      );
      showToast("success", "Equipment updated successfully.");
    } catch {
      showToast("error", "Failed to update equipment.");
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

  const maxMonthly = Math.max(
    1,
    ...analytics.monthlyBreakdown.map((m) => m.amount)
  );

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

      {/* Owner Analytics KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Listed Equipment
          </p>
          <p className="mt-2 text-2xl font-extrabold">{analytics.totalListed}</p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Completed Rentals
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#F59E0B]">
            {analytics.completedRentals}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Earnings
          </p>
          <p className="mt-2 text-2xl font-extrabold">
            BDT {analytics.totalEarnings.toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-xs font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Monthly Earnings
          </p>
          <p className="mt-2 text-2xl font-extrabold text-[#F97316]">
            BDT {analytics.monthlyEarnings.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Monthly Earnings Bar Chart */}
      {analytics.monthlyBreakdown.length > 0 && (
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <div className="mb-4 flex items-center justify-between text-xs font-semibold">
            <span>Monthly Earnings Overview (Last 6 Months)</span>
            <span className="text-[#0F172A]/60 dark:text-slate-400">
              Approved: {analytics.approvedCount} • Pending:{" "}
              {analytics.pendingCount}
            </span>
          </div>
          <div className="grid h-28 grid-cols-6 items-end gap-3">
            {analytics.monthlyBreakdown.map((m) => {
              const heightPct = Math.max(
                8,
                Math.round((m.amount / maxMonthly) * 100)
              );
              return (
                <div
                  key={m.label}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`BDT ${m.amount.toLocaleString()}`}
                    className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#F97316] to-[#F59E0B] transition-all duration-500"
                  />
                  <span className="text-[11px] font-medium text-[#0F172A]/70 dark:text-slate-400">
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Tab Content */}
      {activeTab === "add" && (
        <OwnerAddEquipmentTab
          owner={{
            name: profile.name || session.user.name || "Owner",
            email: userEmail,
            image: profile.image || session.user.image || "",
          }}
          onAddSuccess={() => setRefreshKey((k) => k + 1)}
          showToast={showToast}
        />
      )}

      {activeTab === "equipment" && (
        <OwnerMyEquipmentTab
          items={items}
          isLoading={equipmentLoading}
          error={equipmentError}
          onDelete={handleDeleteEquipment}
          onUpdate={handleUpdateEquipment}
        />
      )}

      {activeTab === "rentals" && (
        <OwnerRentalsTab
          bookings={bookings}
          isLoading={bookingsLoading}
          error={bookingsError}
          page={bookingsPage}
          totalPages={bookingsTotalPages}
          onPageChange={setBookingsPage}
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

const OwnerDashboard = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <OwnerDashboardContent />
    </Suspense>
  );
};

export default OwnerDashboard;
