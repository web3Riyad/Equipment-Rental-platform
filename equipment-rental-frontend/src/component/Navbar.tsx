"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient, useSession } from "../../lib/auth-client";
import { clearAuthToken } from "../../lib/auth-token";

export interface NavbarUser {
  name?: string;
  email?: string;
  image?: string;
  role?: "Customer" | "Owner" | "Admin" | string;
}

interface NavbarProps {
  user?: NavbarUser | null;
  onLogout?: () => void;
}

const navLinks = [
  { label: "Home", href: "/" },
  { label: "All Equipment", href: "/all-equipment" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const subscribeToTheme = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("theme-change", callback);
  };
};

const getThemeSnapshot = (): "light" | "dark" => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const getServerThemeSnapshot = (): "light" | "dark" => "light";

const Navbar: React.FC<NavbarProps> = ({ user = null, onLogout }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const currentUser = user ?? session?.user ?? null;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    window.dispatchEvent(new Event("theme-change"));
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    if (onLogout) {
      onLogout();
      return;
    }
    setIsLoggingOut(true);
    try {
      clearAuthToken();
      await authClient.signOut();
      await refetch();
      router.push("/signin");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0F172A]/95 text-[#FFF7ED] backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        {/* Logo & Website Name */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-xl font-bold tracking-tight text-[#FFF7ED] transition-opacity hover:opacity-90"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-[#0F172A] shadow-md shadow-[#F59E0B]/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </span>
          <span>
            Equip<span className="text-[#F59E0B]">Rent</span>
          </span>
        </Link>

        {/* Desktop Navigation Links — Rounded Pill Container */}
        <ul className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 shadow-inner lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`block rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
                  isActive(link.href)
                    ? "bg-[#F59E0B]/15 text-[#F59E0B] ring-1 ring-[#F59E0B]/35"
                    : "text-[#FFF7ED]/80 hover:bg-white/5 hover:text-[#FFF7ED]"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right Actions — Rounded Pill Container */}
        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 lg:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF7ED]/80 transition-colors hover:bg-white/10 hover:text-[#F59E0B]"
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "dark" ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-[#F59E0B]"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          {!user && isPending ? (
            <span className="px-3">
              <span className="loading loading-spinner loading-xs text-[#F59E0B]" />
            </span>
          ) : currentUser ? (
            <>
              <div
                title={currentUser.name || currentUser.email || "User"}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-0.5 pr-3 pl-1"
              >
                {currentUser.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={currentUser.image}
                    alt={currentUser.name || "Profile"}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-[#F59E0B]/60"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-[11px] font-bold text-[#0F172A]">
                    {(currentUser.name || currentUser.email || "U")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>
                )}
                <span className="max-w-[100px] truncate text-xs font-semibold text-[#FFF7ED]">
                  {currentUser.name || "Account"}
                </span>
              </div>

              <Link
                href="/dashboard"
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 sm:text-sm ${
                  isActive("/dashboard")
                    ? "bg-[#F59E0B] text-[#0F172A] shadow-sm"
                    : "border border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0F172A]"
                }`}
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-50 sm:text-sm"
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/signin"
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive("/signin")
                    ? "bg-white/10 text-[#FFF7ED]"
                    : "text-[#FFF7ED]/80 hover:bg-white/10 hover:text-[#FFF7ED]"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-[#F59E0B] px-4 py-1.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#F97316] hover:text-[#FFF7ED]"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls: Theme Toggle + Hamburger */}
        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF7ED]/80 transition-colors hover:bg-white/10 hover:text-[#F59E0B]"
          >
            {theme === "dark" ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-[#F59E0B]"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="m4.93 4.93 1.41 1.41" />
                <path d="m17.66 17.66 1.41 1.41" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
                <path d="m6.34 17.66-1.41 1.41" />
                <path d="m19.07 4.93-1.41 1.41" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#FFF7ED] transition-colors hover:bg-white/10"
          >
            {mobileMenuOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#0F172A] px-4 py-4 lg:hidden">
          <ul className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/[0.03] p-2">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "bg-[#F59E0B]/15 text-[#F59E0B]"
                      : "text-[#FFF7ED]/80 hover:bg-white/5 hover:text-[#FFF7ED]"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-2">
            {!user && isPending ? (
              <div className="flex justify-center py-2">
                <span className="loading loading-spinner loading-sm text-[#F59E0B]" />
              </div>
            ) : currentUser ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2">
                  {currentUser.image ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={currentUser.image}
                      alt={currentUser.name || "Profile"}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#F59E0B]/60"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-xs font-bold text-[#0F172A]">
                      {(currentUser.name || currentUser.email || "U")
                        .slice(0, 2)
                        .toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#FFF7ED]">
                      {currentUser.name || "Account"}
                    </p>
                    {currentUser.email && (
                      <p className="truncate text-xs text-slate-400">
                        {currentUser.email}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-[#F59E0B] px-4 py-2 text-center text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F97316] hover:text-[#FFF7ED]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="rounded-full border border-rose-500/35 px-4 py-2 text-center text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/15"
                >
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full px-4 py-2 text-center text-sm font-medium text-[#FFF7ED]/85 transition-colors hover:bg-white/10"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-[#F59E0B] px-4 py-2 text-center text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F97316] hover:text-[#FFF7ED]"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
