"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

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
  {
    id: "rev-5",
    name: "Mehedi Hasan",
    role: "Commercial Filmmaker, Dhaka",
    rating: 5,
    initials: "MH",
    comment:
      "Hired a cinema rig with a gimbal and wireless follow focus for a two-day shoot. Everything arrived calibrated and ready for production.",
  },
  {
    id: "rev-6",
    name: "Farhana Kabir",
    role: "Operations Manager, Khulna",
    rating: 5,
    initials: "FK",
    comment:
      "We needed a portable power station and cargo van on short notice. EquipRent connected us with a verified owner within minutes.",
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
  const [startIndex, setStartIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const visibleCount = 3;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setDirection(1);
      setStartIndex((prev) => (prev + 1) % REVIEWS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handlePrev = () => {
    setDirection(-1);
    setStartIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  const handleNext = () => {
    setDirection(1);
    setStartIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  const visibleReviews = Array.from({ length: visibleCount }).map(
    (_, offset) => REVIEWS[(startIndex + offset) % REVIEWS.length]
  );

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
        {/* Section Header + Carousel Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: SECTION_EASE }}
          className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-2">
              <span className="h-0.5 w-6 rounded-full bg-[#F97316]" />
              <span className="text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
                CUSTOMER REVIEWS
              </span>
            </div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#FFF7ED] sm:text-3xl lg:text-4xl">
              Trusted by Renters &amp; Creators
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              See what customers say about their rental experience, equipment
              quality, and verified owners on EquipRent.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous reviews"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0F172A]"
            >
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
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next reviews"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#FFF7ED] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#0F172A]"
            >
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
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </motion.div>

        {/* Sliding Review Carousel */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="overflow-hidden"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={startIndex}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 48 : -48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -48 : 48 }}
              transition={{ duration: 0.45, ease: SECTION_EASE }}
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {visibleReviews.map((review, idx) => (
                <article
                  key={review.id}
                  className={`flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/75 p-6 shadow-sm transition-all duration-300 hover:border-[#F59E0B]/50 hover:shadow-xl hover:shadow-[#F59E0B]/10 ${
                    idx === 1 ? "hidden md:flex" : ""
                  } ${idx === 2 ? "hidden lg:flex" : ""}`}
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
                </article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pagination Dots */}
        <div className="mt-8 flex items-center justify-center gap-2">
          {REVIEWS.map((review, idx) => {
            const isCurrent = idx === startIndex;
            return (
              <button
                key={review.id}
                type="button"
                onClick={() => {
                  setDirection(idx > startIndex ? 1 : -1);
                  setStartIndex(idx);
                }}
                aria-label={`Go to review ${idx + 1}: ${review.name}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isCurrent
                    ? "w-8 bg-[#F59E0B]"
                    : "w-2 bg-white/25 hover:bg-white/45"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;
