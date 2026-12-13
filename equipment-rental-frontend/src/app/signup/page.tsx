"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "../../../lib/auth-client";
import { uploadImageToImgbb } from "../../../lib/imgbb";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type AccountRole = "Customer" | "Owner";

interface ToastState {
  type: "success" | "error";
  message: string;
}

const ROLE_OPTIONS: {
  role: AccountRole;
  title: string;
  subtitle: string;
}[] = [
  {
    role: "Customer",
    title: "CUSTOMER",
    subtitle: "Rent equipment for projects",
  },
  {
    role: "Owner",
    title: "OWNER",
    subtitle: "List & manage your gear",
  },
];

const SignUpPage = () => {
  const router = useRouter();
  const [accountType, setAccountType] = useState<AccountRole>("Customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  const validatePassword = (value: string): string | null => {
    if (value.length < 6) {
      return "Password must be at least 6 characters long.";
    }
    if (!/[A-Z]/.test(value)) {
      return "Password must contain at least one uppercase letter.";
    }
    if (!/[a-z]/.test(value)) {
      return "Password must contain at least one lowercase letter.";
    }
    return null;
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingPhoto(true);
    try {
      const url = await uploadImageToImgbb(file);
      setPhotoUrl(url);
      showToast("success", "Profile photo uploaded to ImgBB!");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to upload photo."
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      const msg = "Please enter your full name.";
      setErrorMessage(msg);
      showToast("error", msg);
      return;
    }

    if (!email.trim()) {
      const msg = "Please enter a valid email address.";
      setErrorMessage(msg);
      showToast("error", msg);
      return;
    }

    if (photoUrl.trim()) {
      try {
        new URL(photoUrl.trim());
      } catch {
        const msg = "Please enter a valid photo URL.";
        setErrorMessage(msg);
        showToast("error", msg);
        return;
      }
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setErrorMessage(passwordError);
      showToast("error", passwordError);
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: photoUrl.trim() || undefined,
      });

      if (error) {
        const msg = error.message || "Registration failed. Please try again.";
        setErrorMessage(msg);
        showToast("error", msg);
        return;
      }

      // Persist selected role (Customer or Owner) in MongoDB user profile
      try {
        await fetch(`${API_BASE_URL}/api/users/profile`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            name: name.trim(),
            image: photoUrl.trim() || "",
            role: accountType,
          }),
        });
      } catch {
        // Non-blocking if backend is temporarily offline
      }

      showToast("success", "Registration successful! Redirecting...");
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

  const handleGoogleSignUp = async () => {
    setErrorMessage(null);
    setIsGoogleLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        const msg = error.message || "Google sign-up failed. Please try again.";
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

      {/* Left Brand Panel (fixed on desktop) */}
      <section
        aria-label="EquipRent registration overview"
        className="flex w-full flex-col justify-center bg-[#0F172A] px-6 py-10 text-[#FFF7ED] sm:px-10 lg:fixed lg:top-16 lg:bottom-0 lg:left-0 lg:w-[38%] lg:px-12 lg:py-14"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 10px)",
        }}
      >
        <div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
            Join the equipment marketplace.
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            Create one account to browse verified equipment, book rentals with
            secure payments, or list your own gear for income.
          </p>

          <ul className="mt-8 space-y-4 text-sm text-slate-200">
            <li className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#F59E0B]">01</span>
              <span>Browse verified equipment across 6 categories</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#F59E0B]">02</span>
              <span>Book rentals with secure Stripe checkout</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#F59E0B]">03</span>
              <span>Manage bookings, favorites, or listings</span>
            </li>
          </ul>
        </div>

        <div className="mt-10 rounded-xl border border-[#F59E0B]/25 bg-white/[0.04] p-4">
          <p className="text-[11px] font-bold tracking-widest text-[#F59E0B] uppercase">
            SELF-REGISTRATION
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Available for Customers and Equipment Owners. Admin accounts are
            assigned separately.
          </p>
        </div>
      </section>

      {/* Right Form Panel */}
      <section className="flex flex-1 flex-col justify-center bg-[#FFF7ED] px-4 py-10 text-[#0F172A] transition-colors sm:px-8 lg:ml-[38%] lg:px-14 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
        <div className="mx-auto w-full max-w-2xl">
          <p className="mb-3 text-xs font-bold tracking-[0.18em] text-[#F97316] uppercase dark:text-[#F59E0B]">
            CREATE YOUR EQUIPRENT ACCOUNT
          </p>

          <div className="rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-xl sm:p-8 dark:border-white/10 dark:bg-[#0F172A]">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Create your account
            </h2>
            <p className="mt-1 text-sm text-[#0F172A]/70 dark:text-slate-300">
              For Customers and Equipment Owners
            </p>

            {/* Account Type Selector */}
            <div className="mt-5">
              <p className="mb-2 text-xs font-semibold text-[#0F172A]/80 dark:text-slate-300">
                Choose your account type
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ROLE_OPTIONS.map((opt) => {
                  const selected = accountType === opt.role;
                  return (
                    <button
                      key={opt.role}
                      type="button"
                      onClick={() => setAccountType(opt.role)}
                      className={`rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? "border-[#F59E0B] bg-[#F59E0B]/10 ring-1 ring-[#F59E0B]"
                          : "border-[#0F172A]/15 hover:border-[#F59E0B]/50 dark:border-white/15"
                      }`}
                    >
                      <p
                        className={`text-xs font-bold tracking-wider uppercase ${
                          selected
                            ? "text-[#F97316] dark:text-[#F59E0B]"
                            : "text-[#0F172A] dark:text-[#FFF7ED]"
                        }`}
                      >
                        {opt.title}
                      </p>
                      <p className="mt-1 text-xs text-[#0F172A]/70 dark:text-slate-300">
                        {opt.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Inline Error Alert */}
            {errorMessage && (
              <div role="alert" className="alert alert-error mt-5 text-sm">
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Registration Form */}
            <form onSubmit={handleSignUp} className="mt-5 space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="form-control">
                  <label htmlFor="name" className="label">
                    <span className="label-text text-xs font-semibold">
                      Full name
                    </span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={isLoading || isGoogleLoading}
                    className="input input-bordered w-full text-sm focus:input-warning"
                  />
                </div>

                <div className="form-control">
                  <label htmlFor="email" className="label">
                    <span className="label-text text-xs font-semibold">
                      Email address
                    </span>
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
                    className="input input-bordered w-full text-sm focus:input-warning"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="form-control">
                  <label htmlFor="photoFile" className="label">
                    <span className="label-text text-xs font-semibold">
                      Upload Photo (Local → ImgBB)
                    </span>
                  </label>
                  <input
                    id="photoFile"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={isLoading || isGoogleLoading || isUploadingPhoto}
                    className="file-input file-input-bordered w-full text-sm"
                  />
                </div>

                <div className="form-control">
                  <label htmlFor="photoUrl" className="label">
                    <span className="label-text text-xs font-semibold">
                      Or Photo URL (ImgBB)
                    </span>
                  </label>
                  <input
                    id="photoUrl"
                    type="url"
                    placeholder="https://i.ibb.co/..."
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    disabled={isLoading || isGoogleLoading || isUploadingPhoto}
                    className="input input-bordered w-full text-sm focus:input-warning"
                  />
                </div>
              </div>

              <div className="form-control">
                <label htmlFor="password" className="label">
                  <span className="label-text text-xs font-semibold">
                    Create password
                  </span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={isLoading || isGoogleLoading}
                    className="input input-bordered w-full pr-12 text-sm focus:input-warning"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="btn btn-ghost btn-xs absolute top-1/2 right-2 -translate-y-1/2 text-base-content/60"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Password Requirements Checklist */}
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs">
                <span
                  className={
                    hasMinLength
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-[#0F172A]/60 dark:text-slate-400"
                  }
                >
                  {hasMinLength ? "✓" : "•"} At least 6 characters
                </span>
                <span
                  className={
                    hasUppercase
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-[#0F172A]/60 dark:text-slate-400"
                  }
                >
                  {hasUppercase ? "✓" : "•"} 1 uppercase letter (A-Z)
                </span>
                <span
                  className={
                    hasLowercase
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-[#0F172A]/60 dark:text-slate-400"
                  }
                >
                  {hasLowercase ? "✓" : "•"} 1 lowercase letter (a-z)
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading || isGoogleLoading || isUploadingPhoto}
                className="w-full rounded-xl bg-[#0F172A] px-6 py-3 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] disabled:opacity-60 dark:bg-[#F59E0B] dark:text-[#0F172A] dark:hover:bg-[#F97316] dark:hover:text-[#FFF7ED]"
              >
                {isUploadingPhoto
                  ? "Uploading photo..."
                  : isLoading
                    ? "Creating account..."
                    : "Create account"}
              </button>
            </form>

            <div className="divider my-4 text-xs text-[#0F172A]/40 dark:text-slate-500">
              OR
            </div>

            {/* Google Social Sign Up */}
            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={isLoading || isGoogleLoading}
              className="btn btn-outline w-full gap-2 border-[#0F172A]/15 hover:border-[#F59E0B] hover:bg-[#FFF7ED] hover:text-[#0F172A] dark:border-white/15 dark:hover:bg-white/5 dark:hover:text-[#FFF7ED]"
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
                  Continue with Google (Customer)
                </>
              )}
            </button>

            <p className="mt-4 text-sm text-[#0F172A]/70 dark:text-slate-300">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-semibold text-[#F97316] hover:underline dark:text-[#F59E0B]"
              >
                Sign in
              </Link>
            </p>

            {/* Role Assignment Info Box */}
            <div className="mt-5 rounded-xl border border-[#0F172A]/10 bg-[#FFF7ED]/70 p-3.5 dark:border-white/10 dark:bg-white/[0.03]">
              <p className="text-[11px] font-bold tracking-wider text-[#F97316] uppercase dark:text-[#F59E0B]">
                ROLE ASSIGNMENT
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#0F172A]/70 dark:text-slate-300">
                Your selected account type ({accountType}) is saved with your
                profile. Google sign-up assigns the Customer role by default.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default SignUpPage;
