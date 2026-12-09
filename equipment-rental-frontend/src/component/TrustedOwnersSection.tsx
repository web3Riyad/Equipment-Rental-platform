"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface OwnerPartner {
  id: string;
  name: string;
  specialty: string;
  location: string;
  rentalsCount: string;
  rating: string;
  initials: string;
}

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

const TRUSTED_OWNERS: OwnerPartner[] = [
  {
    id: "owner-1",
    name: "Mahmud Hasan",
    specialty: "Construction Equipment",
    location: "Sylhet",
    rentalsCount: "140+ Rentals",
    rating: "4.9",
    initials: "MH",
  },
  {
    id: "owner-2",
    name: "Rakibul Islam",
    specialty: "Photography & Cinema",
    location: "Dhaka",
    rentalsCount: "210+ Rentals",
    rating: "5.0",
    initials: "RI",
  },
  {
    id: "owner-3",
    name: "Nayeem Chowdhury",
    specialty: "Vehicles & Logistics",
    location: "Chattogram",
    rentalsCount: "95+ Rentals",
    rating: "4.8",
    initials: "NC",
  },
  {
    id: "owner-4",
    name: "Farhana Akter",
    specialty: "Event & Audio Tech",
    location: "Dhaka",
    rentalsCount: "175+ Rentals",
    rating: "4.9",
    initials: "FA",
  },
];

const TrustedOwnersSection: React.FC = () => {
  return (
    <section
      aria-label="Trusted equipment owners"
      className="relative overflow-hidden bg-[#0F172A] py-16 text-[#FFF7ED] sm:py-20"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-10 h-72 w-72 rounded-full bg-[#F59E0B]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: SECTION_EASE }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <div className="mb-2 inline-flex items-center gap-2">
            <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
            <span className="text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
              VERIFIED PARTNERS
            </span>
            <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-3xl lg:text-4xl">
            Trusted Equipment Owners
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Every owner on EquipRent is vetted for equipment quality, safety
            compliance, and responsive support.
          </p>
        </motion.div>

        {/* 4 Equal-Height Owner Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TRUSTED_OWNERS.map((owner, idx) => (
            <motion.article
              key={owner.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.08,
                ease: SECTION_EASE,
              }}
              className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/75 p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F59E0B]/50 hover:shadow-xl hover:shadow-[#F59E0B]/10"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-sm font-bold text-[#0F172A]">
                    {owner.initials}
                  </span>

                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3"
                      aria-hidden="true"
                    >
                      <path d="m9 12 2 2 4-4" />
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                    Verified
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#FFF7ED]">
                  {owner.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#F59E0B]">
                  {owner.specialty}
                </p>
                <p className="mt-1 text-xs text-slate-400">{owner.location}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="font-medium text-slate-300">
                  {owner.rentalsCount}
                </span>
                <span className="font-semibold text-[#F59E0B]">
                  ★ {owner.rating}
                </span>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Owner Call-to-Action Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.15, ease: SECTION_EASE }}
          className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#F59E0B]/25 bg-gradient-to-r from-slate-900 via-slate-900/95 to-[#F59E0B]/10 p-6 sm:flex-row sm:p-8"
        >
          <div>
            <h3 className="text-xl font-bold text-[#FFF7ED] sm:text-2xl">
              Have idle equipment? Start earning today.
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">
              List your gear on EquipRent, reach verified renters, and track
              your earnings from one dashboard.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/signup"
              className="rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#F97316] hover:text-[#FFF7ED]"
            >
              List Your Equipment
            </Link>
            <Link
              href="/all-equipment"
              className="rounded-xl border border-[#FFF7ED]/25 px-5 py-3 text-sm font-semibold text-[#FFF7ED] transition-colors hover:border-[#FFF7ED]/50 hover:bg-white/5"
            >
              Browse Gear
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default TrustedOwnersSection;
