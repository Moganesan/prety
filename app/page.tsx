"use client";
import { useQuery } from "@tanstack/react-query";
import Header from "@/app/components/Header";
import HeroSection from "@/app/components/Hero";
import Features from "@/app/components/Features";
import { getUser } from "./requests/query";
import Bento from "./components/Bento";
import Pricing from "./components/Pricing";
import FAQ from "./components/FAQ";
import CTA from "./components/CTA";
import Footer from "./components/Footer";
import PreviousProjects from "./components/PreviousProjects";

export default function Home() {
  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
  });

  return (
    <div className="min-h-screen relative overflow-hidden bg-black text-white">
      {/* Content */}
      <div className="relative z-10">
        <Header />
        <HeroSection />
        <PreviousProjects />
        {/* <Bento /> */}
        {/* <Features /> */}
        <Pricing />
        <FAQ />
        <CTA />
        <Footer />
      </div>
    </div>
  );
}
