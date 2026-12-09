"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

const STATS = [
  { value: "4.9/5", label: "Customer Rating" },
  { value: "1.2k+", label: "Completed Rentals" },
  { value: "350+", label: "Verified Owners" },
  { value: "6", label: "Equipment Categories" },
];

const PILLARS = [
  {
    number: "01",
    title: "Verified Marketplace",
    description:
      "Every listed item and equipment owner goes through an approval workflow so renters get reliable, well-maintained gear.",
  },
  {
    number: "02",
    title: "Transparent Pricing",
    description:
      "Clear daily, weekly, and monthly rates with upfront availability checks and zero surprise fees at checkout.",
  },
  {
    number: "03",
    title: "Secure Stripe Payments",
    description:
      "All rental bookings are processed via encrypted Stripe checkout with instant confirmation and transaction records.",
  },
];

const AboutPage = () => {
  return (
    <main className="flex-1">
      {/* Top Banner */}
      <section className="relative overflow-hidden bg-[#0F172A] py-16 text-[#FFF7ED] sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-[#F59E0B]/15 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: SECTION_EASE }}
            className="max-w-3xl"
          >
            <div className="mb-3 inline-flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
                ABOUT EQUIPRENT
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-4xl lg:text-5xl">
              Connecting Projects with the Right Equipment
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              EquipRent is a modern equipment rental marketplace built to help
              contractors, creators, event organizers, and businesses access
              professional gear without heavy upfront ownership costs.
            </p>
          </motion.div>

          {/* Metrics Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: SECTION_EASE }}
            className="mt-12 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4"
          >
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-extrabold text-[#F59E0B] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-300 sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Mission & Core Pillars */}
      <section className="bg-[#FFF7ED] py-16 text-[#0F172A] transition-colors sm:py-20 dark:bg-[#0B1120] dark:text-[#FFF7ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Our Mission &amp; Standards
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#0F172A]/70 sm:text-base dark:text-slate-300">
              We bridge equipment owners with idle inventory and renters who
              need dependable tools on schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((pillar, idx) => (
              <motion.article
                key={pillar.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: SECTION_EASE,
                }}
                className="flex h-full flex-col justify-between rounded-2xl border border-[#0F172A]/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#0F172A]"
              >
                <div>
                  <span className="text-xs font-bold tracking-widest text-[#F97316] dark:text-[#F59E0B]">
                    {pillar.number}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#0F172A] dark:text-[#FFF7ED]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#0F172A]/70 dark:text-slate-300">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-6 h-1 w-12 rounded-full bg-[#F59E0B]/60" />
              </motion.article>
            ))}
          </div>

          {/* CTA Box */}
          <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl bg-[#0F172A] p-8 text-[#FFF7ED] sm:flex-row">
            <div>
              <h3 className="text-xl font-bold sm:text-2xl">
                Ready to start your next project?
              </h3>
              <p className="mt-1.5 text-sm text-slate-300">
                Browse verified equipment or reach out to our team for custom
                rental inquiries.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/all-equipment"
                className="rounded-xl bg-[#F59E0B] px-5 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-[#F97316] hover:text-[#FFF7ED]"
              >
                Browse Equipment
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-[#FFF7ED]/25 px-5 py-3 text-sm font-semibold text-[#FFF7ED] transition-colors hover:border-[#FFF7ED]/50 hover:bg-white/5"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
