"use client";
import React from "react";
import { BackgroundRippleEffect } from "@/app/components/ui/background-ripple-effect";
import Link from "next/link";

function CTASection() {
  return (
    <section className="mb-28 p-12">
      <div className="relative flex min-h-96 w-full flex-col items-center justify-center overflow-hidden mx-auto border  rounded-3xl shadow-2xl">
        <BackgroundRippleEffect />
        <div className="w-full flex flex-col items-center justify-center gap-6 my-32">
          <h2 className="relative z-10 mx-auto max-w-4xl text-center text-2xl font-bold text-neutral-800 md:text-4xl lg:text-7xl dark:text-neutral-100">
            Ready to Build Your SaaS?
          </h2>
          <p className="relative z-10 mx-auto mt-4 max-w-xl text-center text-neutral-800 dark:text-neutral-500">
            Your next big idea is just one prompt away. Join thousands of
            founders and builders launching faster with Prettyai
          </p>
          <div className="bg-white px-5 py-3 border rounded-full text-black font-semibold shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300 z-10">
            <Link href="#">Start Building for Free</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CTASection;
