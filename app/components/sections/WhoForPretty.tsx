import React from "react";
import Highlighter from "../Highlighter";
import { TestimonialCard } from "@/app/components/ui/animated-card";

function WhoForPretty() {
  const testimonials = [
    {
      quote:
        "Stop building the same things over and over. Launch MVPs for clients in days, not months. Build and scale your own products without limits.",
      name: "For Freelancers & Solopreneurs",
      src: "/user-image.jpeg",
    },
    {
      quote:
        "Accelerate internal tool development and prototype new products at lightning speed. Empower your non-technical teams to build solutions securely and at scale.",
      name: "For Enterprises",
      src: "/user-image.jpeg",
    },
    {
      quote:
        "You have deep knowledge but lack the technical team. Turn your expertise into a recurring revenue machine without writing a single line of code.",
      name: "For the Industry Expert",
      src: "/user-image.jpeg",
    },
  ];

  return (
    <section className="pb-28">
      <div className="w-full h-full py-20 flex flex-col items-center gap-6">
        <Highlighter text={"Who is PrettyAI for ?"} />
        <h1 className="main-title-2 max-w-[40rem] text-center">
          Built for Builders, <br /> Not Just Developers
        </h1>
        <TestimonialCard testimonials={testimonials} />
      </div>
    </section>
  );
}

export default WhoForPretty;
