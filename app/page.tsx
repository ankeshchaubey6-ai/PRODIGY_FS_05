import { HeroSection } from "@/features/landing/components/HeroSection";
import { FeaturesSection } from "@/features/landing/components/FeatureSection";
import { PopularCreators } from "@/features/landing/components/PopularCreator";
import { TrendingPreview } from "@/features/landing/components/TrendingPreview";
import { TestimonialsSection } from "@/features/landing/components/TestimonialSection";
import { FAQSection } from "@/features/landing/components/FAQSection";
import { CTASection } from "@/features/landing/components/CTASection";
import { LandingNav } from "@/features/landing/components/LandingNav";
import { LandingFooter } from "@/features/landing/components/LandingFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050508] text-white overflow-x-hidden">
      <LandingNav />
      <main>
        <HeroSection />
        <FeaturesSection />
        <PopularCreators />
        <TrendingPreview />
        <TestimonialsSection />
        <FAQSection />
        <CTASection />
      </main>
      <LandingFooter />
    </div>
  );
}
