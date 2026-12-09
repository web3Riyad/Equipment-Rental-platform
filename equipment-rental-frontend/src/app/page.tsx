import HeroCard from "@/component/HeroCard";
import FeaturedEquipment from "@/component/FeaturedEquipment";
import CategoriesSection from "@/component/CategoriesSection";
import WhyChooseUs from "@/component/WhyChooseUs";
import CustomerReviews from "@/component/CustomerReviews";

export default function Home() {
  return (
    <main className="flex-1">
      <HeroCard />
      <FeaturedEquipment />
      <CategoriesSection />
      <WhyChooseUs />
      <CustomerReviews />
    </main>
  );
}
