export interface CategoryItem {
  id: string;
  name: string;
  description: string;
  tagline: string;
}

export const CATEGORIES_DATA: CategoryItem[] = [
  {
    id: "construction",
    name: "Construction Equipment",
    tagline: "Heavy & Compact",
    description:
      "Excavators, loaders, concrete mixers, and site tools built for demanding projects.",
  },
  {
    id: "photography",
    name: "Photography Equipment",
    tagline: "Studio & Field",
    description:
      "Mirrorless cameras, cinema lenses, tripods, and lighting kits for every shoot.",
  },
  {
    id: "vehicles",
    name: "Vehicles & Transportation",
    tagline: "Cargo & Utility",
    description:
      "Cargo vans, pickup trucks, and utility vehicles for reliable equipment transport.",
  },
  {
    id: "agriculture",
    name: "Agriculture Equipment",
    tagline: "Farm & Land",
    description:
      "Tractors, tillers, harvesters, and irrigation gear for modern farming needs.",
  },
  {
    id: "electronics",
    name: "Electronics",
    tagline: "Power & Tech",
    description:
      "Portable power stations, projectors, drones, and field-ready tech gear.",
  },
  {
    id: "event",
    name: "Event Equipment",
    tagline: "Sound & Stage",
    description:
      "PA sound systems, wireless mics, stage lighting, and event setup essentials.",
  },
];
