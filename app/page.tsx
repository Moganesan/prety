"use client";
import { useQuery } from "@tanstack/react-query";
import Header from "@/app/components/Header";
import HeroSection from "@/app/components/HeroSection";
import CommunitySection from "@/app/components/CommunitySection";
import { getUser } from "./requests/query";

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
    <div className="min-h-screen relative overflow-hidden">
      {/* Gradient Background */}
      <div className="absolute inset-0 hero-gradient opacity-90" />

      {/* Animated gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-lovable-purple/20 via-lovable-blue/20 to-lovable-pink/20 animate-pulse" />

      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]" />

      {/* Content */}
      <div className="relative z-10">
        <Header user={user?.data?.me} isLoading={isLoading} />
        <HeroSection />
        <CommunitySection />
      </div>

      {/* Floating elements for visual interest */}
      <div
        className="absolute top-20 left-10 w-32 h-32 bg-lovable-purple/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "0s", animationDuration: "6s" }}
      />
      <div
        className="absolute top-40 right-20 w-24 h-24 bg-lovable-blue/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "2s", animationDuration: "8s" }}
      />
      <div
        className="absolute bottom-40 left-20 w-28 h-28 bg-lovable-pink/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "4s", animationDuration: "7s" }}
      />
      <div
        className="absolute bottom-20 right-10 w-20 h-20 bg-lovable-orange/10 rounded-full blur-xl animate-bounce"
        style={{ animationDelay: "1s", animationDuration: "9s" }}
      />
    </div>
  );
}
