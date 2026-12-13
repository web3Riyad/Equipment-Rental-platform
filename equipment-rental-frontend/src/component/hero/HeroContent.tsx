"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import HeroStats from "./HeroStats";
import { TEXT_REVEAL_EASE } from "./heroData";

const HeroContent: React.FC = () => {
  return (
    <div className="w-full lg:w-[45%]">
      {/* Eyebrow */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: TEXT_REVEAL_EASE }}
        className="mb-4 inline-flex items-center gap-2.5"
      >
        <span className="h-0.5 w-8 rounded-full bg-[#F97316]" aria-hidden="true" />
        <span className="text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase sm:text-sm">
          THE EQUIPMENT MARKETPLACE
        </span>
      </motion.div>

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.14, ease: TEXT_REVEAL_EASE }}
        className="text-3xl leading-[1.12] font-extrabold tracking-tight text-[#FFF7ED] sm:text-4xl lg:text-5xl"
      >
        Rent the right equipment for every project.
      </motion.h1>

      {/* Supporting Description */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.24, ease: TEXT_REVEAL_EASE }}
        className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
      >
        From cameras and creative tools to event and professional gear, EquipRent
        helps you discover reliable rentals from verified owners — all in one
        place.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.32, ease: TEXT_REVEAL_EASE }}
        className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
      >
        <Link
          href="/all-equipment"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3.5 text-sm font-semibold text-[#0F172A] shadow-lg shadow-[#F59E0B]/20 transition-all hover:bg-[#F97316] hover:text-[#FFF7ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          Browse equipment
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </Link>

        <Link
          href="/#how-it-works"
          className="inline-flex items-center justify-center rounded-xl border border-[#FFF7ED]/30 bg-white/5 px-6 py-3.5 text-sm font-semibold text-[#FFF7ED] transition-all hover:border-[#FFF7ED]/60 hover:bg-white/10"
        >
          How it works
        </Link>
      </motion.div>

      {/* Trust Indicators / Micro Stats */}
      <HeroStats />
    </div>
  );
};

export default HeroContent;
