import React from "react";
import { Globe } from "@/app/components/ui/globe";

function PaymentSection() {
  return (
    <section className="py-28 flex flex-col items-center gap-6" id="pricing">
      <div className="flex flex-col items-center gap-6 ">
        <h1 className="main-title-3 max-w-[55rem] text-center text-gray-100 ">
          Global Payments Integration
        </h1>
        <span className="pointer-events-none bg-gradient-to-b from-black from-55% to-gray-300/80 bg-clip-text text-center text-6xl max-w-[45rem] leading-none font-semibold whitespace-pre-wrap text-transparent dark:from-white dark:to-slate-900/10">
          Receive payments from anywhere in the world
        </span>
      </div>

      <div className="bg-background h-[26rem] relative flex size-full items-center justify-center overflow-hidden px-40 pt-8 pb-40 md:pb-60 mx-auto">
        <Globe className="max-w-[1000px]" />
        <div className="pointer-events-none absolute inset-0 h-full bg-gradient-to-t from-[#0a0a0a] from-0% to-transparent to-20%" />
      </div>
      <p className="max-w-[38rem] text-center text-gray-300">
        Accept payments via anywhere in the world— Seamlessly integrate global
        payment gateways like <span className="font-bold">Stripe</span> ,{" "}
        <span className="font-bold">Razorpay</span> ,{" "}
        <span className="font-bold">Dodo Payments</span> , and more. No complex
        APIs, no hassle. Just connect your account and start earning from day
        one.
      </p>
    </section>
  );
}

export default PaymentSection;
