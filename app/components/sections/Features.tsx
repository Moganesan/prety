"use client";
import { Tabs } from "@/app/components/ui/tabs";
import React, { useEffect, useRef, useState } from "react";
import Button from "@/app/components/Button";
import Highlighter from "@/app/components/Highlighter";
import Image from "next/image";

const DummyContent = () => {
  return (
    <img
      src="/dashboard-img.jpeg"
      alt="dummy image"
      width="1000"
      height="1000"
      className="object-cover object-left-top h-[60%]  md:h-[80%] absolute -bottom-10 inset-x-0 w-[90%] rounded-xl mx-auto"
    />
  );
};

function Features() {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const tabs = [
    {
      title: "Clean & Modern",
      value: "clean",
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-white bg-linear-to-t  from-black from-25% to-purple-800 ">
          <p className="text-xl md:text-4xl font-bold">Clean and Modern</p>
          <p className="text-gray-300 text-sm max-w-md mt-4">
            Every Prettyai app follows best design principles and modern design
            systems, built with popular UI libraries for a rich user experience
          </p>
          <DummyContent />
        </div>
      ),
    },
    {
      title: "Customizable Backend",
      value: "customizable",
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-white bg-linear-to-t  from-black from-25% to-purple-800 ">
          <p className="text-xl md:text-4xl font-bold"> Customizable Backend</p>
          <p className="text-gray-300 text-sm max-w-md mt-4">
            Describe your data needs; Prettyai creates tailored APIs and
            integrates them with your frontend.
          </p>
          <DummyContent />
        </div>
      ),
    },
    {
      title: "Autopilot DevOps",
      value: "playground",
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-white bg-linear-to-t  from-black from-25% to-purple-800 ">
          <p className="text-xl md:text-4xl font-bold">Autopilot DevOps</p>
          <p className="text-gray-300 text-sm max-w-md mt-4">
            Your product scales automatically—resources like RAM and CPU are
            allocated in real-time based on demand. Monitor usage just like AWS
            dashboards.
          </p>
          <DummyContent />
        </div>
      ),
    },
    {
      title: "Secured by Bug Bot",
      value: "content",
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-white bg-linear-to-t  from-black from-25% to-purple-800 ">
          <p className="text-xl md:text-4xl font-bold">Secured by Bug Bot</p>
          <p className="text-gray-300 text-sm max-w-md mt-4">
            Every line of AI-generated code is audited by our Bug Bot agent,
            ensuring security and fixing vulnerabilities automatically.
          </p>
          <DummyContent />
        </div>
      ),
    },
    {
      title: "Support",
      value: "Support",
      content: (
        <div className="w-full overflow-hidden relative h-full rounded-2xl p-10 text-white bg-linear-to-t  from-black from-25% to-purple-800 ">
          <p className="text-xl md:text-4xl font-bold">Customer Support</p>
          <p className="text-gray-300 text-sm max-w-md mt-4">
            Launch your own AI-driven chatbox—set custom system prompts to
            communicate with customers and handle support at scale
          </p>
          <DummyContent />
        </div>
      ),
    },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (!scrollContainerRef.current) return;

      const container = scrollContainerRef.current;
      const rect = container.getBoundingClientRect();
      const containerHeight = container.offsetHeight;
      const windowHeight = window.innerHeight;

      const scrollProgress = -rect.top / (containerHeight - windowHeight);
      const progress = Math.max(0, Math.min(1, scrollProgress));

      const tabIndex = Math.min(
        Math.floor(progress * tabs.length),
        tabs.length - 1
      );

      setActiveTabIndex(tabIndex);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [tabs.length]);

  return (
    <section className="py-28">
      <div className="flex flex-col items-center gap-6 ">
        <Highlighter text={"Features & Benefits"} />
        <h1 className="main-title-2 max-w-[55rem] text-center">
          Built for Performance
        </h1>
        <p className="max-w-[38rem] text-center text-gray-300">
          We manage the entire technical stack from frontend, backend, security,
          and scaling. so you can focus on growing your business
        </p>
      </div>
      <div
        ref={scrollContainerRef}
        style={{ height: `${tabs.length * 100}vh` }}
      >
        <div className="sticky top-0 h-screen pt-16 overflow-hidden ">
          <div className="h-[20rem] md:h-[45rem] [perspective:1000px] relative b flex flex-col max-w-7xl mx-auto w-full  items-start justify-start my-10 ">
            <Tabs tabs={tabs} activeTabIndex={activeTabIndex} containerClassName="containerClassName" activeTabClassName="activeTabClassName" tabClassName="tabClassName" contentClassName="contentClassName" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Features;
