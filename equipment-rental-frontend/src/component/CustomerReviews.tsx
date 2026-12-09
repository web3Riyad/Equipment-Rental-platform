"use client";

import React from "react";
import { motion } from "framer-motion";

interface ReviewItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  initials: string;
}

const SECTION_EASE = [0.22, 1, 0.36, 1] as const;

const REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    name: "Arifur Rahman",
    role: "Site Engineer, Sylhet",
    rating: 5,
    initials: "AR",
    comment:
      "Rented a CAT mini excavator for a three-day trenching job. The owner was verified, delivery was right on time, and the equipment performed flawlessly.",
  },
  {
    id: "rev-2",
    name: "Nusrat Jahan",
    role: "Wedding Photographer, Dhaka",
    rating: 5,
    initials: "NJ",
    comment:
      "Booked a Sony mirrorless camera kit and prime lens at a fraction of retail cost. Pickup was smooth and the gear was in mint condition.",
  },
  {
    id: "rev-3",
    name: "Tanvir Ahmed",
    role: "Event Coordinator, Chattogram",
    rating: 5,
    initials: "TA",
    comment:
      "The PA sound system and wireless mic setup saved our corporate event. Transparent pricing and secure Stripe checkout made booking effortless.",
  },
  {
    id: "rev-4",
    name: "Sadia Islam",
    role: "Agri-Tech Lead, Rajshahi",
    rating: 4,
    initials: "SI",
    comment:
      "Flexible weekly rental options helped us complete seasonal field prep on budget. Great communication from the equipment owner throughout.",
  },
];

const StarRating: React.FC<{ rating: number }> = ({ rating }) => {
  return (
    <div
      className="flex items-center gap-1"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, idx) => {
        const filled = idx < rating;
        return (
          <svg
            key={idx}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={filled ? "#F59E0B" : "none"}
            stroke={filled ? "#F59E0B" : "#64748B"}
            strokeWidth="1.8"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        );
      })}
      <span className="ml-1.5 text-xs font-semibold text-[#F59E0B]">
        {rating}.0
      </span>
    </div>
  );
};

const CustomerReviews: React.FC = () => {
  return (
    <section
      aria-label="Customer reviews"
      className="relative overflow-hidden bg-[#0F172A] py-16 text-[#FFF7ED] sm:py-20"
    >
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-[#F97316]/10 blur-3xl"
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
              CUSTOMER REVIEWS
            </span>
            <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-3xl lg:text-4xl">
            Trusted by Renters &amp; Creators
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            See what customers say about their rental experience, equipment
            quality, and verified owners on EquipRent.
          </p>
        </motion.div>

        {/* 4 Equal-Height Review Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review, idx) => (
            <motion.article
              key={review.id}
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
                <div className="flex items-center justify-between gap-2">
                  <StarRating rating={review.rating} />
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5 text-[#F59E0B]/35"
                    aria-hidden="true"
                  >
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                  </svg>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              {/* Customer Info */}
              <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F97316] text-xs font-bold text-[#0F172A]">
                  {review.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#FFF7ED]">
                    {review.name}
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    {review.role}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
