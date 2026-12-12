import { HeroSection } from "@/components/sections/HeroSection";
import { WhyPortfolioSection } from "@/components/sections/WhyPortfolioSection";
import { PortfolioShowcase } from "@/components/sections/PortfolioShowcase";
import { HowItWorksSection } from "@/components/sections/HowItWorksSection";
import { FeaturesSection } from "@/components/sections/FeaturesSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <WhyPortfolioSection />
      <PortfolioShowcase />
      <HowItWorksSection />
      <FeaturesSection />
    </>
  );
}
