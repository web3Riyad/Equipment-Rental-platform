"use client";

import React from "react";
import { motion } from "framer-motion";
import { HERO_STATS, TEXT_REVEAL_EASE } from "./heroData";

const HeroStats: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.42, ease: TEXT_REVEAL_EASE }}
      className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-6 sm:grid-cols-3"
    >
      {HERO_STATS.map((stat) => (
        <div key={stat.label} className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-[#FFF7ED] sm:text-2xl">
            {stat.value}
          </span>
          <span className="mt-0.5 text-xs font-medium text-slate-400 sm:text-sm">
            {stat.label}
          </span>
        </div>
      ))}
    </motion.div>
  );
};

export default HeroStats;
