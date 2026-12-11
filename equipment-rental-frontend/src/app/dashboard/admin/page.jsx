"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "../../../../lib/auth-client";
import { getAuthHeaders } from "../../../../lib/auth-token";
import AdminUsersTab from "../../../component/dashboard/AdminUsersTab";
import AdminEquipmentTab from "../../../component/dashboard/AdminEquipmentTab";
import AdminRentalsTab from "../../../component/dashboard/AdminRentalsTab";
import CustomerProfileTab from "../../../component/dashboard/CustomerProfileTab";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const AdminDashboardContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = useSession();

  const tabParam = searchParams.get("tab");
  const activeTab =
    tabParam === "equipment" || tabParam === "rentals" || tabParam === "profile"
      ? tabParam
      : "users";

  const [toast, setToast] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    totalEquipment: 0,
    totalBookings: 0,
    pendingApprovals: 0,
    completedRentals: 0,
    totalRevenue: 0,
    monthlyBookings: [],
  });

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState(null);

  const [equipment, setEquipment] = useState([]);
  const [equipmentLoading, setEquipmentLoading] = useState(true);
  const [equipmentError, setEquipmentError] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingsPage, setBookingsPage] = useState(1);
  const [bookingsTotalPages, setBookingsTotalPages] = useState(1);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    image: "",
    phone: "",
    address: "",
  });

  const showToast = (type, message) => {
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

    const loadAdminData = async () => {
      try {
        const authHeaders = await getAuthHeaders(userEmail);
        const [anRes, usrRes, eqRes, bkRes, profRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/admin/analytics`, { headers: authHeaders }),
          fetch(`${API_BASE_URL}/api/admin/users`, { headers: authHeaders }),
          fetch(`${API_BASE_URL}/api/admin/equipment`, { headers: authHeaders }),
          fetch(
            `${API_BASE_URL}/api/admin/bookings?page=${bookingsPage}&limit=5`,
            { headers: authHeaders }
          ),
          fetch(
            `${API_BASE_URL}/api/users/profile?email=${encodeURIComponent(
              userEmail
            )}`
          ),
        ]);

        if (!mounted) return;

        if (anRes.ok) {
          const anJson = await anRes.json();
          if (anJson.data) setAnalytics(anJson.data);
        }

        if (usrRes.ok) {
          const usrJson = await usrRes.json();
          setUsers(Array.isArray(usrJson.data) ? usrJson.data : []);
        } else {
          setUsersError("Unable to load users.");
        }

        if (eqRes.ok) {
          const eqJson = await eqRes.json();
          setEquipment(Array.isArray(eqJson.data) ? eqJson.data : []);
        } else {
          setEquipmentError("Unable to load equipment.");
        }

        if (bkRes.ok) {
          const bkJson = await bkRes.json();
          setBookings(Array.isArray(bkJson.data) ? bkJson.data : []);
          setBookingsTotalPages(bkJson.totalPages || 1);
        } else {
          setBookingsError("Unable to load rentals.");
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
        setUsersError("Unable to load admin data.");
        setEquipmentError("Unable to load admin data.");
        setBookingsError("Unable to load admin data.");
      } finally {
        if (mounted) {
          setUsersLoading(false);
          setEquipmentLoading(false);
          setBookingsLoading(false);
        }
      }
    };

    loadAdminData();
    return () => {
      mounted = false;
    };
  }, [userEmail, userName, userImage, bookingsPage, refreshKey]);

  const handleChangeRole = async (userId, role) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error("Failed");
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role } : u))
      );
      showToast("success", `Role updated to ${role}.`);
    } catch {
      showToast("error", "Failed to update user role.");
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/admin/users/${userId}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (!res.ok) throw new Error("Failed");
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setRefreshKey((k) => k + 1);
      showToast("success", "User removed.");
    } catch {
      showToast("error", "Failed to remove user.");
    }
  };

  const handleChangeEquipmentStatus = async (id, status) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(
        `${API_BASE_URL}/api/admin/equipment/${id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...authHeaders },
          body: JSON.stringify({ status }),
        }
      );
      if (!res.ok) throw new Error("Failed");
      setEquipment((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
      setRefreshKey((k) => k + 1);
      showToast("success", `Equipment marked as ${status}.`);
    } catch {
      showToast("error", "Failed to update equipment status.");
    }
  };

  const handleUpdateEquipment = async (id, updates) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/equipment/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed");
      const json = await res.json();
      setEquipment((prev) =>
        prev.map((item) => (item._id === id ? json.data : item))
      );
      showToast("success", "Equipment updated.");
    } catch {
      showToast("error", "Failed to update equipment.");
    }
  };

  const handleDeleteEquipment = async (id) => {
    try {
      const authHeaders = await getAuthHeaders(userEmail);
      const res = await fetch(`${API_BASE_URL}/api/equipment/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      if (!res.ok) throw new Error("Failed");
      setEquipment((prev) => prev.filter((item) => item._id !== id));
      setRefreshKey((k) => k + 1);
      showToast("success", "Equipment deleted.");
    } catch {
      showToast("error", "Failed to delete equipment.");
    }
  };

  const handleSaveProfile = async (updated) => {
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

  const maxBookings = Math.max(
    1,
    ...analytics.monthlyBookings.map((m) => m.count)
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

      {/* Admin Analytics KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-[11px] font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Users
          </p>
          <p className="mt-1.5 text-2xl font-extrabold">
            {analytics.totalUsers}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-[11px] font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Equipment
          </p>
          <p className="mt-1.5 text-2xl font-extrabold">
            {analytics.totalEquipment}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-[11px] font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Bookings
          </p>
          <p className="mt-1.5 text-2xl font-extrabold">
            {analytics.totalBookings}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-[11px] font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Pending Approvals
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#F97316]">
            {analytics.pendingApprovals}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-[11px] font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Completed Rentals
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-500">
            {analytics.completedRentals}
          </p>
        </div>
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <p className="text-[11px] font-semibold text-[#0F172A]/60 uppercase dark:text-slate-400">
            Total Revenue
          </p>
          <p className="mt-1.5 text-xl font-extrabold text-[#F59E0B]">
            BDT {Number(analytics.totalRevenue || 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Monthly Booking Statistics Chart */}
      {analytics.monthlyBookings.length > 0 && (
        <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0F172A]">
          <div className="mb-4 flex items-center justify-between text-xs font-semibold">
            <span>Monthly Booking Statistics (Last 6 Months)</span>
            <span className="text-[#0F172A]/60 dark:text-slate-400">
              Platform Activity
            </span>
          </div>
          <div className="grid h-28 grid-cols-6 items-end gap-3">
            {analytics.monthlyBookings.map((m) => {
              const heightPct = Math.max(
                8,
                Math.round((m.count / maxBookings) * 100)
              );
              return (
                <div
                  key={m.label}
                  className="flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`${m.count} bookings`}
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
      {activeTab === "users" && (
        <AdminUsersTab
          users={users}
          currentUserEmail={userEmail}
          isLoading={usersLoading}
          error={usersError}
          onChangeRole={handleChangeRole}
          onDeleteUser={handleDeleteUser}
        />
      )}

      {activeTab === "equipment" && (
        <AdminEquipmentTab
          items={equipment}
          isLoading={equipmentLoading}
          error={equipmentError}
          onChangeStatus={handleChangeEquipmentStatus}
          onUpdate={handleUpdateEquipment}
          onDelete={handleDeleteEquipment}
        />
      )}

      {activeTab === "rentals" && (
        <AdminRentalsTab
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

const AdminDashboard = () => {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
};

export default AdminDashboard;
