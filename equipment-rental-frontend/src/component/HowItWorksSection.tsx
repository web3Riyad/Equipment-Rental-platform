"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface StepItem {
  id: string;
  step: string;
  title: string;
  description: string;
}

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

const STEPS: StepItem[] = [
  {
    id: "browse",
    step: "01",
    title: "Browse & Filter Gear",
    description:
      "Search across construction, photography, event, and electronics categories by location, price, and availability.",
  },
  {
    id: "book",
    step: "02",
    title: "Select Dates & Quantity",
    description:
      "Choose your rental start and end dates, required quantity, and delivery address with instant cost calculation.",
  },
  {
    id: "pay",
    step: "03",
    title: "Pay Securely via Stripe",
    description:
      "Complete your booking through encrypted Stripe checkout with automated payment and transaction tracking.",
  },
  {
    id: "use",
    step: "04",
    title: "Receive & Return Easily",
    description:
      "Pick up or receive verified equipment on time, finish your project, and return it smoothly when done.",
  },
];

const StepIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case "browse":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    case "book":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <path d="M16 2v4" />
          <path d="M8 2v4" />
          <path d="M3 10h18" />
        </svg>
      );
    case "pay":
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      );
  }
};

const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      aria-label="How it works"
      className="scroll-mt-16 bg-[#FFF7ED] py-16 text-[#0F172A] transition-colors sm:py-20 dark:bg-[#0B1120] dark:text-[#FFF7ED]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: SECTION_EASE }}
          className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#F97316] uppercase dark:text-[#F59E0B]">
                SIMPLE PROCESS
              </span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl dark:text-[#FFF7ED]">
              How EquipRent Works
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#0F172A]/70 sm:text-base dark:text-slate-300">
              Renting professional equipment takes four straightforward steps
              from discovery to safe return.
            </p>
          </div>

          <Link
            href="/how-it-works"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-[#FFF7ED] shadow-sm transition-colors hover:bg-[#F59E0B] hover:text-[#0F172A] sm:self-auto dark:border dark:border-[#F59E0B]/40 dark:hover:bg-[#F59E0B] dark:hover:text-[#0F172A]"
          >
            Learn More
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
        </motion.div>

        {/* 4 Step Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.08,
                ease: SECTION_EASE,
              }}
              className="group flex h-full flex-col justify-between rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F59E0B]/60 hover:shadow-xl dark:border-white/10 dark:bg-[#0F172A]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F97316] ring-1 ring-[#F59E0B]/30 transition-colors group-hover:bg-[#F59E0B] group-hover:text-[#0F172A] dark:text-[#F59E0B]">
                    <StepIcon id={item.id} />
                  </span>
                  <span className="text-2xl font-black text-[#0F172A]/15 transition-colors group-hover:text-[#F59E0B]/60 dark:text-white/15">
                    {item.step}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#0F172A] dark:text-[#FFF7ED]">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#0F172A]/70 dark:text-slate-300">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#F97316] dark:text-[#F59E0B]">
                <span>Step {item.step}</span>
                <span className="h-px flex-1 bg-[#0F172A]/10 dark:bg-white/10" />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
