import Header from "@/app/components/Header";
import HeroSection from "@/app/components/HeroSection";
import CommunitySection from "@/app/components/CommunitySection";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <CommunitySection />
    </div>
  );
}
