"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { authClient, useSession } from "../../../lib/auth-client";
import { clearAuthToken } from "../../../lib/auth-token";

interface SidebarNavItem {
  label: string;
  href: string;
  tabKey: string;
}

const CUSTOMER_LINKS: SidebarNavItem[] = [
  { label: "My Rentals", href: "/dashboard/customer?tab=rentals", tabKey: "rentals" },
  { label: "Favorites", href: "/dashboard/customer?tab=favorites", tabKey: "favorites" },
  { label: "Profile", href: "/dashboard/customer?tab=profile", tabKey: "profile" },
];

const OWNER_LINKS: SidebarNavItem[] = [
  { label: "Add Equipment", href: "/dashboard/owner?tab=add", tabKey: "add" },
  { label: "My Equipment", href: "/dashboard/owner?tab=equipment", tabKey: "equipment" },
  { label: "My Equipment Rental", href: "/dashboard/owner?tab=rentals", tabKey: "rentals" },
  { label: "My Profile", href: "/dashboard/owner?tab=profile", tabKey: "profile" },
];

const ADMIN_LINKS: SidebarNavItem[] = [
  { label: "All Users", href: "/dashboard/admin?tab=users", tabKey: "users" },
  { label: "All Equipment", href: "/dashboard/admin?tab=equipment", tabKey: "equipment" },
  { label: "All Rentals", href: "/dashboard/admin?tab=rentals", tabKey: "rentals" },
  { label: "My Profile", href: "/dashboard/admin?tab=profile", tabKey: "profile" },
];

const DashboardShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    clearAuthToken();
    await authClient.signOut();
    router.push("/signin");
    router.refresh();
  };

  const isOwner = pathname.startsWith("/dashboard/owner");
  const isAdmin = pathname.startsWith("/dashboard/admin");
  const roleLabel = isAdmin ? "ADMIN" : isOwner ? "OWNER" : "CUSTOMER";
  const roleTitle = isAdmin ? "Admin Panel" : isOwner ? "Owner Panel" : "Customer Panel";

  const links = isAdmin ? ADMIN_LINKS : isOwner ? OWNER_LINKS : CUSTOMER_LINKS;
  const activeTab = searchParams.get("tab") || links[0].tabKey;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] w-full flex-1 bg-[#FFF7ED] text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 top-16 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Left Sidebar (fixed below h-16 Navbar on desktop) */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 flex w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-[#0F172A] text-[#FFF7ED] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 10px)",
        }}
      >
        <div>
          {/* Role Header */}
          <div className="border-b border-white/10 px-5 py-5">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#F59E0B] uppercase">
              {roleLabel} DASHBOARD
            </p>
            <p className="mt-1 truncate text-sm font-bold text-[#FFF7ED]">
              {session?.user?.name || roleTitle}
            </p>
            {session?.user?.email && (
              <p className="truncate text-xs text-slate-400">
                {session.user.email}
              </p>
            )}
          </div>

          {/* Sidebar Navigation Links */}
          <nav aria-label="Dashboard navigation" className="mt-3 space-y-1 px-3">
            {links.map((item) => {
              const isCurrent = activeTab === item.tabKey;
              return (
                <Link
                  key={item.tabKey}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isCurrent
                      ? "bg-[#F59E0B]/15 text-[#F59E0B] ring-1 ring-[#F59E0B]/30"
                      : "text-slate-300 hover:bg-white/5 hover:text-[#FFF7ED]"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <rect
                      x="6"
                      y="6"
                      width="12"
                      height="12"
                      rx="2"
                      transform="rotate(45 12 12)"
                    />
                  </svg>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Actions */}
        <div className="space-y-1.5 border-t border-white/10 p-4">
          <Link
            href="/all-equipment"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/5 hover:text-[#FFF7ED]"
          >
            <span>Browse All Equipment</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-rose-400 transition-colors hover:bg-rose-500/15"
          >
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Right Main Content (offset by w-64 on desktop, NO Footer) */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Mobile Sidebar Toggle Bar */}
        <div className="flex items-center justify-between border-b border-[#0F172A]/10 bg-[#FFF7ED] px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#0B1120]">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#0F172A]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:border-white/15 dark:bg-[#0F172A] dark:text-[#FFF7ED]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <line x1="4" x2="20" y1="12" y2="12" />
              <line x1="4" x2="20" y1="6" y2="6" />
              <line x1="4" x2="20" y1="18" y2="18" />
            </svg>
            Menu
          </button>
          <span className="text-xs font-semibold text-[#F97316] dark:text-[#F59E0B]">
            {roleTitle}
          </span>
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center bg-[#FFF7ED] dark:bg-[#0B1120]">
          <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
