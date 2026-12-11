import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#FFF7ED] px-4 py-16 text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      <div className="w-full max-w-md rounded-3xl border border-[#0F172A]/10 bg-white p-8 text-center shadow-xl dark:border-white/10 dark:bg-[#0F172A]">
        <p className="text-5xl font-black text-[#F59E0B]">404</p>
        <h1 className="mt-3 text-2xl font-extrabold">Page Not Found</h1>
        <p className="mt-2 text-sm text-[#0F172A]/70 dark:text-slate-300">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] dark:bg-[#F59E0B] dark:text-[#0F172A]"
          >
            Back to Home
          </Link>
          <Link
            href="/all-equipment"
            className="rounded-xl border border-[#0F172A]/15 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-[#F59E0B] dark:border-white/15"
          >
            Browse Equipment
          </Link>
        </div>
      </div>
    </main>
  );
}
