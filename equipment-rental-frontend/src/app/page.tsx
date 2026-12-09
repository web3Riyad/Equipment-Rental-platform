import HeroCard from "@/component/HeroCard";
import FeaturedEquipment from "@/component/FeaturedEquipment";
import CategoriesSection from "@/component/CategoriesSection";

export default function Home() {
  return (
    <main className="flex-1">
      <HeroCard />
      <FeaturedEquipment />
      <CategoriesSection />
    </main>
  );
}
