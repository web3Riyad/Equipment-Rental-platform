"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF7ED] px-4 py-16 text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      <div className="w-full max-w-md rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-xl dark:border-white/10 dark:bg-[#0F172A]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-xl font-bold text-rose-500">
          !
        </div>
        <p className="mt-4 text-xs font-bold tracking-[0.2em] text-[#F97316] uppercase dark:text-[#F59E0B]">
          SOMETHING WENT WRONG
        </p>
        <h1 className="mt-1 text-2xl font-extrabold">
          Unexpected Error Occurred
        </h1>
        <p className="mt-2 text-sm text-[#0F172A]/70 dark:text-slate-300">
          {error.message || "We encountered an issue loading this page."}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-[#0F172A]/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-[#F59E0B] dark:border-white/15"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
