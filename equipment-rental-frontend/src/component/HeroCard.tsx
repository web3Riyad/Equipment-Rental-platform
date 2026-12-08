"use client";

import React from "react";
import HeroContent from "./hero/HeroContent";
import HeroVisual from "./hero/HeroVisual";

const HeroCard: React.FC = () => {
  return (
    <section
      aria-label="Hero showcase"
      className="relative overflow-hidden bg-[#0F172A] text-[#FFF7ED]"
    >
      {/* Subtle Ambient Background Accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#F59E0B]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-[#F97316]/10 blur-3xl"
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 px-4 py-14 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <HeroContent />
        <HeroVisual />
      </div>
    </section>
  );
};

export default HeroCard;
