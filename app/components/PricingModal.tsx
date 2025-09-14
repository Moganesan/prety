"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { pricingPlans, PricingCard, BillingPeriod } from "./Pricing";
import { getLocationBasedPricing } from "@/app/lib/currency";
import { useGeoLocation } from "@/app/hooks/useGeoLocation";

interface PricingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
}

const PricingModal: React.FC<PricingModalProps> = ({
  open,
  onOpenChange,
  title = "Pricing",
  description = "Choose the plan that fits your workflow.",
}) => {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");
  const { location, isLoading: isLoadingLocation, error } = useGeoLocation();

  const locationBasedPlans = getLocationBasedPricing(pricingPlans, location?.country);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl mx-auto max-h-[90vh] overflow-y-auto p-0 bg-transparent">
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="mx-auto px-6 md:px-8 py-10 text-center">
          <h3 className="mb-4 text-white text-[32px] md:text-[56px] font-medium">
            Pricing
          </h3>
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
                billingPeriod === "monthly"
                  ? "bg-white text-black"
                  : "text-white"
              }`}
              onClick={() => setBillingPeriod("monthly")}
            >
              Monthly
            </button>
            <button
              className={`px-4 py-2 rounded-full text-sm md:text-base ${
                billingPeriod === "yearly"
                  ? "bg-white text-black"
                  : "text-white"
              }`}
              onClick={() => setBillingPeriod("yearly")}
            >
              Yearly
            </button>
          </div>

          <p className="hidden md:block max-w-[500px] mx-auto text-white md:text-[14px] mt-4">
            14-day free trial, cancel anytime, code is always yours.
          </p>

          <p className="block md:hidden max-w-[500px] mx-auto text-white font-normal">
            Comparison table: “Save $94,000+ vs hiring devs for MVP”
          </p>
        </div>

        <div className="pricing grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full mt-2 px-6 md:px-8 pb-12 items-stretch">
          {isLoadingLocation ? (
            <div className="col-span-full flex justify-center items-center py-8">
              <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          ) : (
            locationBasedPlans.map((plan, idx) => (
              <div
                key={idx}
                className="animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-300"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <PricingCard
                  plan={plan}
                  idx={idx}
                  billingPeriod={billingPeriod}
                  location={location}
                />
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PricingModal;
