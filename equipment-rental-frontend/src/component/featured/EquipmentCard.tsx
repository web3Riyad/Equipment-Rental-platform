"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export interface EquipmentItem {
  _id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  rentalPrice: number;
  currency?: string;
  rentalType: string;
  availableQuantity: number;
  condition?: string;
  brand?: string;
  model?: string;
  image: string;
  status: string;
}

interface EquipmentCardProps {
  item: EquipmentItem;
  index: number;
  isLoggedIn: boolean;
}

const CARD_EASE = [0.22, 1, 0.36, 1] as const;

const EquipmentCard: React.FC<EquipmentCardProps> = ({
  item,
  index,
  isLoggedIn,
}) => {
  const router = useRouter();
  const isAvailable = item.availableQuantity > 0;
  const currency = item.currency || "BDT";

  const handleViewDetails = () => {
    if (!isLoggedIn) {
      router.push("/signin");
      return;
    }
    router.push(`/equipment/${item._id}`);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.08, ease: CARD_EASE }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#F59E0B]/50 hover:shadow-xl"
    >
      {/* Uniform Image Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Category Badge */}
        <span className="absolute top-3 left-3 rounded-full bg-[#0F172A]/85 px-3 py-1 text-xs font-medium text-[#FFF7ED] backdrop-blur-sm">
          {item.category}
        </span>

        {/* Availability Badge */}
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-sm ${
            isAvailable
              ? "bg-emerald-500/90 text-white"
              : "bg-rose-500/90 text-white"
          }`}
        >
          {isAvailable ? `${item.availableQuantity} Available` : "Booked"}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-base-content/60">
            <span className="inline-flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 text-[#F97316]"
                aria-hidden="true"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {item.location}
            </span>
            {item.condition && (
              <span className="rounded-md bg-base-200 px-2 py-0.5 font-medium text-base-content/75">
                {item.condition}
              </span>
            )}
          </div>

          <h3 className="mt-2.5 line-clamp-1 text-lg font-bold text-base-content transition-colors group-hover:text-[#F59E0B]">
            {item.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-base-content/70">
            {item.description}
          </p>
        </div>

        {/* Footer: Price & View Details Button */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-base-300 pt-4">
          <div>
            <span className="text-lg font-extrabold text-base-content">
              {currency} {item.rentalPrice.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-base-content/60">
              {" "}
              / {item.rentalType}
            </span>
          </div>

          <button
            type="button"
            onClick={handleViewDetails}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#F97316] hover:text-[#FFF7ED]"
          >
            View Details
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default EquipmentCard;
