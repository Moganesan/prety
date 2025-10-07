"use client";

import React, { useState, useEffect, useRef } from "react";
import Highlighter from "../Highlighter";

function StepsSection() {
  const content = [
    {
      id: 1,
      title: "Describe Your Vision",
      description:
        'Tell our AI what you want to build. For example: "I need a project management tool with tasks, teams, and a client dashboard."',
      content: (
        <video
          src="/pretty_landing_demo1.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="object-cover object-center h-full w-full rounded-xl m-8"
        />
      ),
    },
    {
      id: 2,
      title: "Watch AI Design Your UI",
      description:
        "Our design agent instantly generates a beautiful, responsive frontend based on modern design principles.",
      content: (
        <video
          src="/pretty_landing_demo2.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="object-cover object-center h-full w-full rounded-xl m-8"
        />
      ),
    },
    {
      id: 3,
      title: "Define Your Backend with Words",
      description:
        "Describe your data models, user authentication, and API needs. We build and connect it all—Postgres, Firebase, or your preferred tech.",
      content: (
        <video
        src="/pretty_landing_step3.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="object-cover object-center h-full w-full rounded-xl m-8"
      />
      ),
    },
    {
      id: 4,
      title: "Iterate in Real-Time",
      description:
        'Review your app in a live preview environment. Ask for changes like, "Change the color scheme to dark mode" or "Add a file upload field."',
      content: (
        <video
          src="/pretty_ai_landing_demo_step4.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="object-cover object-center h-full w-full rounded-xl m-8"
        />
      ),
    },
    {
      id: 5,
      title: "Deploy with a Single Click",
      description:
        "Launch on a custom domain with enterprise-grade, auto-scaling infrastructure ready to handle one user or one million.",
      content: (
        <video
        src="/pretty_landing_step5.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="object-cover object-center h-full w-full rounded-xl m-8"
      />
      ),
    },
  ];

  const [currentStep, setCurrentStep] = useState(1);
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const lenis = (window as { lenis?: { scroll: number } }).lenis;
      const scrollTop = lenis ? lenis.scroll : window.pageYOffset;

      const windowHeight = window.innerHeight;
      const { offsetTop: containerTop, offsetHeight: containerHeight } =
        containerRef.current;

      const rawScroll = scrollTop - containerTop;
      const maxScroll = containerHeight - windowHeight;
      const clampedScroll = Math.max(0, Math.min(rawScroll, maxScroll));

      const idx = Math.floor(clampedScroll / windowHeight);
      setCurrentStep(Math.min(idx + 1, content.length));

      const progress = maxScroll > 0 ? (clampedScroll / maxScroll) * 100 : 0;
      setScrollProgress(progress);
    };

    const lenis = (window as { lenis?: { on: (event: string, handler: () => void) => void; off: (event: string, handler: () => void) => void } }).lenis;
    if (lenis) {
      lenis.on("scroll", handleScroll);
    } else {
      let ticking = false;
      const onScroll = () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            handleScroll();
            ticking = false;
          });
          ticking = true;
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    return () => {
      if (lenis) lenis.off("scroll", handleScroll);
    };
  }, []);

  return (
    <section className="py-28">
      {/* Header Section */}
      <div className="flex flex-col items-center gap-6">
        <Highlighter text={"Prompt to Product"} />
        <h1 className="main-title-2 max-w-[55rem] text-center">
          The Fastest Path from Concept to Cashflow Inside the box
        </h1>
        <p className="max-w-[38rem] text-center text-gray-300">
          Stop hustling with code, frameworks, and servers. Prettyai handles the
          entire stack. You focus on your vision; we&apos;ll handle the rest
        </p>
      </div>

      {/* Scroll Section */}
      <section
        ref={containerRef}
        className="relative text-white w-full mx-auto"
        style={{ height: `${(content.length + 1) * 100}vh` }}>
        <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden ">
          <div className="h-screen w-screen bg-linear-to-b  from-transparent from-25% to-purple-800  p-4 px-12">
            {/* Content sections */}
            <div className="relative w-full h-[70%] grid grid-cols-1 md:grid-cols-2 gap-8 px-4">
              {/* Left side - Text */}
              <div className="relative flex items-center">
                {content.map((step) => (
                  <div
                    key={step.id}
                    className={`absolute inset-0 flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                      currentStep === step.id
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 translate-y-100 pointer-events-none"
                    }`}
                    aria-hidden={currentStep !== step.id}>
                    <div>
                      <h3 className="main-title-2 text-white mb-4">
                        {step.title}
                      </h3>
                      <p className="text-[16px] max-w-[28rem] text-white leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Right side - Visual Content */}
              <div className="relative h-full hidden md:block">
                {content.map((step) => (
                  <div
                    key={step.id}
                    className={`absolute top-20 transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] ${
                      currentStep === step.id
                        ? "opacity-100 scale-100 pointer-events-auto"
                        : "opacity-0 scale-95 pointer-events-none"
                    }`}
                    aria-hidden={currentStep !== step.id}>
                    {step.content}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom timeline */}
            <div className="absolute bottom-10 left-0 right-0 z-20 px-4 mx-5">
              {/* Step labels */}
              <div className="hidden md:flex justify-around w-full mb-6">
                {content.map((step) => {
                  const stepNames = [
                    { name: "💭 Describe", emoji: "💭" },
                    { name: "🎨 Design", emoji: "🎨" },
                    { name: "⚙️ Backend", emoji: "⚙️" },
                    { name: "🔄 Iterate", emoji: "🔄" },
                    { name: "🚀 Deploy", emoji: "🚀" }
                  ];
                  const stepInfo = stepNames[step.id - 1];
                  return (
                    <div
                      key={step.id}
                      className={`transition-all duration-500 ${
                        currentStep === step.id ? "opacity-100" : "opacity-20"
                      }`}>
                      <div className="text-sm font-medium whitespace-nowrap text-white">
                        {stepInfo.name}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mobile single label */}
              <div className="md:hidden relative w-full mb-6 h-6">
                {content.map((step) => {
                  const stepNames = [
                    { name: "💭 Describe", emoji: "💭" },
                    { name: "🎨 Design", emoji: "🎨" },
                    { name: "⚙️ Backend", emoji: "⚙️" },
                    { name: "🔄 Iterate", emoji: "🔄" },
                    { name: "🚀 Deploy", emoji: "🚀" }
                  ];
                  const stepInfo = stepNames[step.id - 1];
                  return (
                    <div
                      key={step.id}
                      className={`absolute left-1/2 -translate-x-1/2 transition-all duration-500 ${
                        currentStep === step.id ? "opacity-100" : "opacity-0"
                      }`}>
                      <div className="text-sm font-medium whitespace-nowrap text-white">
                        {stepInfo.name}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Progress line */}
              <div className="relative w-full">
                <div
                  className="absolute -top-2 left-0 h-[2px] bg-transparent"
                  style={{
                    width: `${scrollProgress}%`,
                    transform: "translateY(-50%)",
                    background: "rgba(255,255,255,1)",
                    borderRadius: "10px",
                    margin: "10px 0",
                  }}
                />
                {/* Dots */}
                <div className="flex items-center justify-around relative w-full">
                  {content.map((step) => (
                    <div
                      key={step.id}
                      className={`w-[.3rem] h-[.3rem] rounded-full transition-all duration-300 ${
                        currentStep === step.id
                          ? "bg-white scale-150 shadow-lg"
                          : "bg-[#fff6]"
                      }`}></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}

export default StepsSection;
