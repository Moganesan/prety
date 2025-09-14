"use client";
import Image from "next/image";
import React, { useState } from "react";
import TertiaryButton from "./buttons/tertiary-button";
import { backendClient } from "@/app/requests/axios";
import axios from "axios";
import { getLocationBasedPricing, getCurrencyFromLocation } from "@/app/lib/currency";
import { useGeoLocation } from "@/app/hooks/useGeoLocation";

// Strong typing for pricing plans with support for billing periods
export type BillingPeriod = "monthly" | "yearly";

export interface PricingPlan {
  title: string;
  prices: { monthly: string; yearly: string };
  features: string[];
  active?: boolean;
}

export const pricingPlans: PricingPlan[] = [
  {
    title: "Free",
    prices: { monthly: "Free", yearly: "Free" },
    features: ["50 credits per month", "5 projects", "Web IDE access"],
  },
  {
    title: "Standard",
    prices: { monthly: "$20 USD / month", yearly: "$17 USD / month" },
    features: [
      "100 credits per month",
      "10 projects",
      "Private projects",
      "Custom domains",
      "Web IDE access",
    ],
    active: true,
  },
  {
    title: "Pro",
    prices: { monthly: "$200 USD / month", yearly: "$167 USD / month" },
    features: [
      "1000 credits per month",
      "Unlimited projects",
      "2x Bigger Machine",
      "Extended support",
    ],
    active: true,
  },
];

export const PricingCard = ({
  plan,
  idx,
  billingPeriod,
  location,
}: {
  plan: PricingPlan;
  idx: number;
  billingPeriod: BillingPeriod;
  location?: { country?: string | null } | null;
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (plan.title.toLowerCase() === "free") {
      // Scroll smoothly to hero section
      const hero = document.querySelector(".hero-section");
      if (hero) hero.scrollIntoView({ behavior: "smooth" });
      return;
    }

    try {
      setIsLoading(true);
      const currency = getCurrencyFromLocation(location?.country);
      
      // Payment link payload - backend should handle currency conversion
      const payload = {
        plan: plan.title.toUpperCase(), // "STANDARD", "PRO", etc.
        period: billingPeriod === "monthly" ? "MONTHLY" : "YEARLY",
        currency: currency, // "USD" or "INR" based on user location
      } as { plan: string; period: "MONTHLY" | "YEARLY"; currency: string };

      console.log('Creating payment link with payload:', payload);
      console.log('User location:', location?.country, 'Currency:', currency);
      console.log('Country is null/undefined:', !location?.country, 'Treating as India:', !location?.country || location?.country?.toLowerCase() === 'india');
      const { data } = await backendClient.post(
        `/payments/create-link`,
        payload
      );
      const shortUrl = data?.shortUrl || data?.data?.shortUrl;
      if (shortUrl) {
        console.log('Payment link created successfully:', shortUrl);
        window.location.href = shortUrl;
      } else {
        console.error('No payment URL received from server:', data);
        throw new Error('Failed to create payment link - no URL received');
      }
    } catch (err) {
      console.error("Failed to create payment link", err);
      if (axios.isAxiosError<{ statusCode?: number; message?: string | string[] }>(err)) {
        const status = err.response?.status;
        const statusCode = err.response?.data?.statusCode;
        const message = err.response?.data?.message;
        const messageText = Array.isArray(message) ? message.join(", ") : message;
        if (status === 401 || statusCode === 401 || messageText === "Unauthorized") {
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
          return;
        }
      }
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div
      key={idx}
      className={`relative flex-1 flex flex-col bg-[#0000000F] border border-white/15 rounded-[12px] overflow-hidden md:min-h-[500px] ${
        plan.active && `pricing-card-shadow`
      }`}
    >
      {plan.active && (
        <div className="absolute top-0 left-0 w-[110%] -translate-x-2 h-full pricing-gradient -z-10">
          <Image
            src="/images/pattern.png"
            alt="plus"
            fill
            className="object-cover"
          />
        </div>
      )}

      <div className="m-5 pb-6 border-b border-[#282729]">
        <h3 className="text-white text-[26px] md:text-[28px] font-medium">
          {plan.title}
        </h3>
        <span className="text-white/70 text-[16px] md:text-[18px] font-normal">
          {plan.prices[billingPeriod]}
        </span>
      </div>
      <div className="m-5 flex-1  flex flex-col gap-4">
        {plan.features.map((feature: string, fIdx: number) => (
          <p
            key={fIdx}
            className="text-white text-[14px] md:text-[15px] font-normal flex items-center gap-2"
          >
            <Image
              src="/icons/tick.svg"
              alt="check"
              width={15}
              height={15}
              className="inline"
            />
            {feature}
          </p>
        ))}
      </div>
      <div className="m-5">
        <TertiaryButton
          text={plan.title.toLowerCase() === "free" ? "Prompt" : "Continue"}
          active={Boolean(plan.active)}
          onClick={handleClick}
          disabled={isLoading}
        />
      </div>
      {isLoading && (
        <div className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <p className="text-white/90 text-sm">Creating payment link…</p>
          </div>
        </div>
      )}
    </div>
  );
};

const Pricing = () => {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");
  const { location, isLoading: isLoadingLocation, error } = useGeoLocation();

  const locationBasedPlans = getLocationBasedPricing(pricingPlans, location?.country);

  return (
    <section id="pricing" className="w-screen px-6 md:px-8 max-w-7xl mx-auto flex flex-col items-center justify-center">
      <div className=" mx-auto py-[76px] px-[50px] text-center">
        <h3 className="mb-4 text-white text-[56px] font-medium">Pricing</h3>
        {(!location?.country || location?.country?.toLowerCase() === 'india') && (
          <p className="text-white/70 text-sm mb-4">
            Prices shown in Indian Rupees (INR)
          </p>
        )}
        {error && (
          <p className="text-yellow-500 text-sm mb-4">
            Note: Using default pricing (location detection failed)
          </p>
        )}

        <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#00000024] p-1">
          <button
            className={`px-4 py-2 rounded-full text-sm md:text-base ${
              billingPeriod === "monthly" ? "bg-white text-black" : "text-white"
            }`}
            onClick={() => setBillingPeriod("monthly")}
          >
            Monthly
          </button>
          <button
            className={`px-4 py-2 rounded-full text-sm md:text-base ${
              billingPeriod === "yearly" ? "bg-white text-black" : "text-white"
            }`}
            onClick={() => setBillingPeriod("yearly")}
          >
            Yearly
          </button>
        </div>

        <p className="hidden md:block max-w-[500px] text-white md:text-[14px] mt-4">
          14-day free trial, cancel anytime, code is always yours.
        </p>

        <p className=" block md:hidden max-w-[500px] text-white font-normal">
          Comparison table: “Save $94,000+ vs hiring devs for MVP”
        </p>
      </div>
      <div className="pricing flex flex-col md:flex-row gap-6 md:gap-8 max-w-7xl w-full items-stretch">
        {isLoadingLocation ? (
          <div className="flex justify-center items-center w-full py-8">
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
        ) : (
          locationBasedPlans.map((plan, idx) => (
            <PricingCard
              key={idx}
              plan={plan}
              idx={idx}
              billingPeriod={billingPeriod}
              location={location}
            />
          ))
        )}
      </div>
    </section>
  );
};

export default Pricing;
