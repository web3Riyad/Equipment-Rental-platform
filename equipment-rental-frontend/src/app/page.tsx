import HeroCard from "@/component/HeroCard";
import FeaturedEquipment from "@/component/FeaturedEquipment";
import CategoriesSection from "@/component/CategoriesSection";
import WhyChooseUs from "@/component/WhyChooseUs";
import CustomerReviews from "@/component/CustomerReviews";
import HowItWorksSection from "@/component/HowItWorksSection";
import TrustedOwnersSection from "@/component/TrustedOwnersSection";

export default function Home() {
  return (
    <main className="flex-1">
      <HeroCard />
      <FeaturedEquipment />
      <CategoriesSection />
      <WhyChooseUs />
      <CustomerReviews />
      <HowItWorksSection />
      <TrustedOwnersSection />
    </main>
  );
}
