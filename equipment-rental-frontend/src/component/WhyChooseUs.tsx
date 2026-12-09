"use client";

import React from "react";
import { motion } from "framer-motion";

interface BenefitItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

const BENEFITS: BenefitItem[] = [
  {
    id: "pricing",
    number: "01",
    title: "Affordable Rental Prices",
    description:
      "Get competitive daily, weekly, and monthly rates directly from owners with transparent pricing and zero hidden fees.",
  },
  {
    id: "verified",
    number: "02",
    title: "Verified Equipment Owners",
    description:
      "Every equipment listing and owner profile is reviewed and approved to ensure reliable, well-maintained gear.",
  },
  {
    id: "flexible",
    number: "03",
    title: "Flexible Rental Periods",
    description:
      "Book equipment for the exact duration you need—whether it is a single-day shoot, a weekly build, or a monthly project.",
  },
  {
    id: "payments",
    number: "04",
    title: "Secure Payments",
    description:
      "Complete every booking with confidence through encrypted Stripe checkout and verified transaction records.",
  },
];

const BenefitIcon: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case "pricing":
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
          <path d="M12 2v20" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "verified":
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
    case "flexible":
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
          <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
          <path d="m9 16 2 2 4-4" />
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
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      );
  }
};

const WhyChooseUs: React.FC = () => {
  return (
    <section
      aria-label="Why choose us"
      className="bg-[#FFF7ED] py-16 text-[#0F172A] transition-colors sm:py-20 dark:bg-[#0B1120] dark:text-[#FFF7ED]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
            <span className="text-xs font-semibold tracking-[0.2em] text-[#F97316] uppercase dark:text-[#F59E0B]">
              WHY CHOOSE US
            </span>
            <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl dark:text-[#FFF7ED]">
            Built for Reliable Rentals
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#0F172A]/70 sm:text-base dark:text-slate-300">
            Everything you need to find, book, and manage equipment rentals with
            speed, transparency, and peace of mind.
          </p>
        </motion.div>

        {/* 4 Equal-Height Benefit Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item, idx) => (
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
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F172A] text-[#F59E0B] shadow-sm transition-colors group-hover:bg-[#F59E0B] group-hover:text-[#0F172A] dark:bg-[#F59E0B]/15 dark:ring-1 dark:ring-[#F59E0B]/30">
                    <BenefitIcon id={item.id} />
                  </span>
                  <span className="text-xs font-bold tracking-widest text-[#F97316] dark:text-[#F59E0B]">
                    {item.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#0F172A] dark:text-[#FFF7ED]">
                  {item.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#0F172A]/70 dark:text-slate-300">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 h-1 w-12 rounded-full bg-[#F59E0B]/40 transition-all duration-300 group-hover:w-20 group-hover:bg-[#F59E0B]" />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
