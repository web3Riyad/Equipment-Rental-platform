"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useSession } from "../../lib/auth-client";
import EquipmentCard, { EquipmentItem } from "./featured/EquipmentCard";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FeaturedEquipment: React.FC = () => {
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user);

  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchFeatured = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE_URL}/api/equipment/featured`);
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        const json = await res.json();
        if (isMounted) {
          setItems(Array.isArray(json.data) ? json.data : []);
        }
      } catch (err) {
        console.error("Failed to load featured equipment:", err);
        if (isMounted) {
          setError("Unable to load featured equipment right now.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchFeatured();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      aria-label="Featured equipment"
      className="bg-[#FFF7ED] py-16 text-[#0F172A] transition-colors sm:py-20 dark:bg-[#0B1120] dark:text-[#FFF7ED]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#F97316] uppercase dark:text-[#F59E0B]">
                FEATURED GEAR
              </span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl lg:text-4xl dark:text-[#FFF7ED]">
              Featured Equipment
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#0F172A]/70 sm:text-base dark:text-slate-300">
              Explore top-rated, admin-approved equipment ready for immediate
              rental from verified owners.
            </p>
          </div>

          <Link
            href="/all-equipment"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#0F172A]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] shadow-sm transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0F172A] sm:self-auto dark:border-white/15 dark:bg-[#0F172A] dark:text-[#FFF7ED] dark:hover:border-[#F59E0B] dark:hover:bg-[#F59E0B] dark:hover:text-[#0F172A]"
          >
            View All Equipment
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
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </motion.div>

        {/* Loading Skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-base-300 bg-base-100"
              >
                <div className="skeleton aspect-[16/10] w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <div className="skeleton h-4 w-1/3" />
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                  <div className="flex items-center justify-between pt-3">
                    <div className="skeleton h-6 w-24" />
                    <div className="skeleton h-9 w-28 rounded-xl" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-error/30 bg-error/10 p-6 text-center text-sm text-error"
          >
            {error}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && items.length === 0 && (
          <div className="rounded-2xl border border-base-300 bg-base-100 p-10 text-center text-base-content/70">
            No approved featured equipment found yet.
          </div>
        )}

        {/* 6 Approved Equipment Cards */}
        {!isLoading && !error && items.length > 0 && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => (
              <EquipmentCard
                key={item._id}
                item={item}
                index={idx}
                isLoggedIn={isLoggedIn}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedEquipment;
