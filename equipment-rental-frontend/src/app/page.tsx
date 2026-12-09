import HeroCard from "@/component/HeroCard";
import FeaturedEquipment from "@/component/FeaturedEquipment";

export default function Home() {
  return (
    <main className="flex-1">
      <HeroCard />
      <FeaturedEquipment />
    </main>
  );
}
