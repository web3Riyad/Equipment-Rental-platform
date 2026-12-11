import React from "react";

export default function Loading() {
  return (
    <main className="flex min-h-[70vh] flex-1 flex-col items-center justify-center bg-[#FFF7ED] px-4 text-[#0F172A] transition-colors dark:bg-[#0B1120] dark:text-[#FFF7ED]">
      <div className="flex flex-col items-center gap-4">
        <span className="loading loading-spinner loading-lg text-[#F59E0B]" />
        <p className="text-sm font-semibold tracking-wider text-[#F97316] uppercase dark:text-[#F59E0B]">
          Loading EquipRent...
        </p>
      </div>
    </main>
  );
}
