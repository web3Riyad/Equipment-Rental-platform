export interface HeroSlide {
  id: string;
  indexLabel: string;
  eyebrow: string;
  category: string;
  title: string;
  image: string;
  alt: string;
  chips: string[];
}

export interface HeroStat {
  value: string;
  label: string;
}

export const TEXT_REVEAL_EASE = [0.22, 1, 0.36, 1] as const;
export const EQUIPMENT_ENTRANCE_EASE = [0.16, 1, 0.3, 1] as const;
export const FLOAT_EASE = [0.42, 0, 0.58, 1] as const;
export const SETTLE_EASE = [0.4, 0, 0.2, 1] as const;

export const HERO_STATS: HeroStat[] = [
  { value: "4.9/5", label: "Customer rating" },
  { value: "1.2k+", label: "Successful rentals" },
  { value: "350+", label: "Verified owners" },
];

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "camera-kit",
    indexLabel: "01 / 04",
    eyebrow: "POPULAR CATEGORY",
    category: "PHOTOGRAPHY GEAR",
    title: "Mirrorless Camera & Lens Kit",
    image: "/images/hero/camera-kit.jpg",
    alt: "Professional mirrorless camera body with prime lens, telephoto lens, and carbon-fiber tripod",
    chips: ["Photography", "Mirrorless", "Tripod Kit"],
  },
  {
    id: "video-gear",
    indexLabel: "02 / 04",
    eyebrow: "CREATIVE EQUIPMENT",
    category: "VIDEO GEAR",
    title: "Cinema Rig & Field Audio",
    image: "/images/hero/video-gear.svg",
    alt: "Cinema camera rig with cage, shotgun microphone, and external field monitor",
    chips: ["Video Gear", "Cinema Rig", "Field Monitor"],
  },
  {
    id: "studio-lighting",
    indexLabel: "03 / 04",
    eyebrow: "STUDIO ESSENTIALS",
    category: "LIGHTING & AUDIO",
    title: "LED Studio & Wireless Mic Kit",
    image: "/images/hero/studio-lighting.svg",
    alt: "Studio LED panel on stand with softbox and wireless microphone kit",
    chips: ["Studio Light", "Audio Kit", "Production"],
  },
  {
    id: "event-tech",
    indexLabel: "04 / 04",
    eyebrow: "READY FOR SHOOT",
    category: "EVENT TECH",
    title: "Gimbal, Drone & Event Tech",
    image: "/images/hero/event-tech.jpg",
    alt: "3-axis motorized camera gimbal stabilizer, wireless audio mixer, and folding drone",
    chips: ["Event Tech", "Stabilizer", "Aerial Drone"],
  },
];
