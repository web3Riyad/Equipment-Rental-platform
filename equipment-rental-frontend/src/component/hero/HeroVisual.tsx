"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  EQUIPMENT_ENTRANCE_EASE,
  FLOAT_EASE,
  HERO_SLIDES,
  SETTLE_EASE,
} from "./heroData";

const HeroVisual: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeSlide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 36, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.75, delay: 0.18, ease: EQUIPMENT_ENTRANCE_EASE }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full lg:w-[55%]"
    >
      {/* Layered Abstract Background Shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 flex items-center justify-center"
      >
        {/* Soft Amber Glow */}
        <div className="h-72 w-72 rounded-full bg-[#F59E0B]/20 blur-3xl sm:h-96 sm:w-96" />
        {/* Secondary Warm Orange Glow */}
        <div className="absolute right-4 bottom-6 h-52 w-52 rounded-full bg-[#F97316]/15 blur-3xl" />
        {/* Thin Concentric Ring */}
        <div className="absolute h-[88%] w-[88%] rounded-full border border-[#FFF7ED]/10" />
        {/* Accent Dots */}
        <span className="absolute top-6 right-10 h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
        <span className="absolute bottom-10 left-4 h-2 w-2 rounded-full bg-[#F97316]/80" />
      </div>

      {/* Floating Framed Visual Container (Option B + C) */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{
          duration: 5.5,
          repeat: Infinity,
          ease: FLOAT_EASE,
        }}
        className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-900/80 p-3 shadow-2xl shadow-black/50 backdrop-blur-sm sm:p-4"
      >
        {/* Subtle Geometric Grid Overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,247,237,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,247,237,0.03)_1px,transparent_1px)] bg-[size:32px_32px]"
        />

        {/* Top Category Chips */}
        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap gap-1.5">
            {activeSlide.chips.map((chip) => (
              <span
                key={chip}
                className="rounded-full border border-[#F59E0B]/30 bg-[#0F172A]/80 px-3 py-1 text-[11px] font-medium text-[#FFF7ED]/90 backdrop-blur-sm"
              >
                {chip}
              </span>
            ))}
          </div>

          <span className="rounded-full bg-[#F59E0B]/15 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#F59E0B]">
            {activeSlide.indexLabel}
          </span>
        </div>

        {/* Animated 4-Image Showcase */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0F172A]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -24, scale: 0.98 }}
              transition={{ duration: 0.45, ease: SETTLE_EASE }}
              className="relative h-full w-full"
            >
              <Image
                src={activeSlide.image}
                alt={activeSlide.alt}
                fill
                priority={activeIndex === 0}
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
              {/* Bottom Gradient Scrim for Caption Readability */}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/50 to-transparent" />
            </motion.div>
          </AnimatePresence>

          {/* Bottom Caption & Controls */}
          <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-4 sm:p-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#F97316] uppercase sm:text-xs">
                {activeSlide.eyebrow}
              </p>
              <p className="mt-0.5 text-sm font-bold tracking-wide text-[#FFF7ED] sm:text-base">
                {activeSlide.category}
              </p>
              <p className="text-xs text-slate-300">{activeSlide.title}</p>
            </div>

            {/* Slide Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous equipment slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0F172A]/80 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
              >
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
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next equipment slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#0F172A]/80 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
              >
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
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Progress Indicators for the 4 Slides */}
        <div className="relative z-10 mt-3 flex items-center justify-center gap-2">
          {HERO_SLIDES.map((slide, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? "w-8 bg-[#F59E0B]"
                    : "w-2.5 bg-white/25 hover:bg-white/45"
                }`}
              />
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default HeroVisual;
