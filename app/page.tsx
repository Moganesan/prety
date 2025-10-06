import HeroSection from "@/app/components/sections/HeroSection";
import Features from "@/app/components/sections/Features";
import PaymentSection from "@/app/components/sections/PaymentSection";
import PrettyCLISection from "@/app/components/sections/PrettyCLISection";
import WhoForPretty from "@/app/components/sections/WhoForPretty";
import CTASection from "@/app/components/sections/CTASection";
import WhyChoosePretty from "@/app/components/sections/WhyChoosePretty";
import StepsSection from "@/app/components/sections/StepsSection";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <StepsSection />
      <Features />
      <PaymentSection />
      <PrettyCLISection />
      <WhyChoosePretty />
      <WhoForPretty />
      <CTASection />
    </main>
  );
}
