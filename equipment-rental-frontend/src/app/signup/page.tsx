"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "../../../lib/auth-client";

interface ToastState {
  type: "success" | "error";
  message: string;
}

const SignUpPage = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <main className="flex flex-1 items-center justify-center bg-base-200 px-4 py-12 sm:px-6 lg:px-8">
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

      <div className="card w-full max-w-md border border-base-300 bg-base-100 shadow-xl">
        <div className="card-body gap-5 p-6 sm:p-8">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-3xl">
              Create an Account
            </h1>
            <p className="mt-1.5 text-sm text-base-content/70">
              Join EquipRent to rent or list equipment with ease.
            </p>
          </div>

          {/* Inline Error Alert */}
          {errorMessage && (
            <div role="alert" className="alert alert-error text-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSignUp} className="space-y-4" noValidate>
            <div className="form-control">
              <label htmlFor="name" className="label">
                <span className="label-text font-medium">Full Name</span>
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading || isGoogleLoading}
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control">
              <label htmlFor="email" className="label">
                <span className="label-text font-medium">Email Address</span>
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
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control">
              <label htmlFor="photoUrl" className="label">
                <span className="label-text font-medium">Photo URL</span>
              </label>
              <input
                id="photoUrl"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                disabled={isLoading || isGoogleLoading}
                className="input input-bordered w-full focus:input-primary"
              />
            </div>

            <div className="form-control">
              <label htmlFor="password" className="label">
                <span className="label-text font-medium">Password</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading || isGoogleLoading}
                  className="input input-bordered w-full pr-12 focus:input-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="btn btn-ghost btn-xs absolute top-1/2 right-2 -translate-y-1/2 text-base-content/60"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Password Requirements Checklist */}
              <ul className="mt-2 space-y-1 text-xs">
                <li
                  className={
                    hasMinLength ? "text-success" : "text-base-content/60"
                  }
                >
                  {hasMinLength ? "✓" : "•"} At least 6 characters
                </li>
                <li
                  className={
                    hasUppercase ? "text-success" : "text-base-content/60"
                  }
                >
                  {hasUppercase ? "✓" : "•"} At least one uppercase letter (A-Z)
                </li>
                <li
                  className={
                    hasLowercase ? "text-success" : "text-base-content/60"
                  }
                >
                  {hasLowercase ? "✓" : "•"} At least one lowercase letter (a-z)
                </li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="btn btn-primary w-full"
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Creating account...
                </>
              ) : (
                "Register"
              )}
            </button>
          </form>

          <div className="divider my-0 text-xs text-base-content/50">OR</div>

          {/* Google Social Sign Up */}
          <button
            type="button"
            onClick={handleGoogleSignUp}
            disabled={isLoading || isGoogleLoading}
            className="btn btn-outline w-full gap-2 border-base-300 hover:bg-base-200 hover:text-base-content"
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

          {/* Link to Login Page */}
          <p className="text-center text-sm text-base-content/70">
            Already have an account?{" "}
            <Link
              href="/signin"
              className="link link-primary font-semibold no-underline hover:underline"
            >
              Login here
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default SignUpPage;
