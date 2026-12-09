"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "../../../lib/auth-client";

interface ToastState {
  type: "success" | "error";
  message: string;
}

const SignInPage = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const handleEmailSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      const msg = "Please enter both email and password.";
      setErrorMessage(msg);
      showToast("error", msg);
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        const msg = error.message || "Invalid email or password.";
        setErrorMessage(msg);
        showToast("error", msg);
        return;
      }

      showToast("success", "Login successful! Redirecting...");
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 900);
    } catch {
      const msg = "Something went wrong. Please try again.";
      setErrorMessage(msg);
      showToast("error", msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        const msg = error.message || "Google sign-in failed. Please try again.";
        setErrorMessage(msg);
        showToast("error", msg);
        setIsGoogleLoading(false);
      }
    } catch {
      const msg = "Unable to connect with Google. Please try again.";
      setErrorMessage(msg);
      showToast("error", msg);
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col lg:flex-row">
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

      {/* Left Brand Panel */}
      <section
        aria-label="EquipRent sign in overview"
        className="flex w-full flex-col justify-between bg-[#0F172A] px-6 py-10 text-[#FFF7ED] sm:px-10 lg:w-[38%] lg:px-12 lg:py-14"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 10px)",
        }}
      >
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#FFF7ED]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-[#0F172A]">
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

          <h1 className="mt-8 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
            Welcome back to EquipRent.
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            Sign in to manage your active rentals, saved favorites, equipment
            listings, and payments from your dashboard.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-slate-200">
            <li className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#F59E0B]">01</span>
              <span>Track active bookings &amp; payment status</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#F59E0B]">02</span>
              <span>Access your saved favorite equipment</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#F59E0B]">03</span>
              <span>Manage owner listings or admin approvals</span>
            </li>
          </ul>
        </div>

        <div className="mt-10 rounded-xl border border-[#F59E0B]/25 bg-white/[0.04] p-4">
          <p className="text-[11px] font-bold tracking-widest text-[#F59E0B] uppercase">
            SECURE ACCESS
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Role-based dashboards are automatically loaded for Customer, Owner,
            and Admin accounts.
          </p>
        </div>
      </section>

      {/* Right Form Panel */}
      <section className="flex flex-1 flex-col justify-center bg-[#FFF7ED] px-4 py-10 text-[#0F172A] transition-colors sm:px-8 lg:px-14 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
        <div className="mx-auto w-full max-w-md">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#F97316] uppercase dark:text-[#F59E0B]">
            SIGN IN TO YOUR ACCOUNT
          </p>

          <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-[#0F172A]">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#FFF7ED]">
              Sign in
            </h2>
            <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
              Enter your email and password or continue with Google.
            </p>

            {/* Inline Error Alert */}
            {errorMessage && (
              <div role="alert" className="alert alert-error mt-5 text-sm">
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Email & Password Form */}
            <form
              onSubmit={handleEmailSignIn}
              className="mt-5 space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading || isGoogleLoading}
                  className="w-full rounded-xl border border-[#0F172A]/20 bg-white px-4 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:outline-none disabled:opacity-60 dark:border-white/15 dark:bg-slate-900 dark:text-[#FFF7ED] dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-xs font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading || isGoogleLoading}
                    className="w-full rounded-xl border border-[#0F172A]/20 bg-white py-2.5 pr-14 pl-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#F59E0B] focus:outline-none disabled:opacity-60 dark:border-white/15 dark:bg-slate-900 dark:text-[#FFF7ED] dark:placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-semibold text-[#0F172A]/60 hover:text-[#F97316] dark:text-slate-400 dark:hover:text-[#F59E0B]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || isGoogleLoading}
                className="w-full rounded-xl bg-[#0F172A] px-6 py-3 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="divider my-4 text-xs text-[#0F172A]/40 dark:text-slate-500">
              OR
            </div>

            {/* Google Social Login */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading || isGoogleLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0F172A]/20 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors hover:border-[#F59E0B] hover:bg-[#FFF7ED] disabled:opacity-60 dark:border-white/15 dark:bg-slate-900 dark:text-[#FFF7ED] dark:hover:bg-white/5"
            >
              {isGoogleLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Connecting to Google...
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M12 5.04c1.94 0 3.68.67 5.05 1.97l3.77-3.77C18.52 1.19 15.54 0 12 0 7.31 0 3.26 2.69 1.28 6.6l4.41 3.42C6.73 6.99 9.15 5.04 12 5.04z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.74-2.4 3.59l3.87 3c2.26-2.08 3.55-5.15 3.55-8.83z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.69 14.02c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29L1.28 6.02C.47 7.64 0 9.46 0 11.73s.47 4.09 1.28 5.71l4.41-3.42z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.96l-4.41 3.42C2.74 21.31 6.99 24 12 24z"
                    />
                  </svg>
                  Continue with Google
                </>
              )}
            </button>

            <p className="mt-5 text-center text-sm text-[#0F172A]/70 dark:text-slate-300">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-[#F97316] hover:underline dark:text-[#F59E0B]"
              >
                Register here
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignInPage;
