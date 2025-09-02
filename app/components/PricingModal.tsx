"use client";
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { pricingPlans, PricingCard } from "./Pricing";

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
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-full w-screen h-screen left-0 top-0 translate-x-0 rounded-none p-4 sm:p-6 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:slide-out-to-top-1 duration-300">
        <DialogHeader>
          <DialogTitle className="text-white text-2xl">{title}</DialogTitle>
          <DialogDescription className="text-gray-400 text-sm">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="pricing grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-4">
          {pricingPlans.map((plan, idx) => (
            <div
              key={idx}
              className="animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-300"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <PricingCard plan={plan} idx={idx} />
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PricingModal;
