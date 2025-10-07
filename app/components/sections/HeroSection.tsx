"use client";

import React from "react";
import Button from "../Button";
import Highlighter from "../Highlighter";
import Image from "next/image";
import { OrbitingCirclesDemo } from "../Orbit";
import PromptInput  from "../ui/prompt-input";

function HeroSection() {
  const placeholders = [
    "Describe the SaaS app you want to build...",
    "I need a dashboard for my e-commerce analytics",
    "Build a subscription management tool for my startup",
    "Create a landing page with user authentication",
    "Generate a REST API for a todo app",
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
  };
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("submitted");
  };

  return (
    <section className="h-[80vh] p-8 ">
      <div
        className="relative h-full w-full rounded-[3rem] flex flex-col items-center justify-center overflow-hidden"
        style={{
          backgroundImage: "url('/bg-gradient.png'), linear-gradient(to bottom, transparent, #7c3aed 95%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Orbiting Circles */}
        <div className="h-[500px] w-full absolute -z-1 opacity-50">
          <OrbitingCirclesDemo />
        </div>

        {/* Text box */}
        <div className="absolute top-20 flex flex-col items-center gap-6">
          <Highlighter text={" All-in-one solution for building SaaS"} />
          <h1 className=" text-center mt-6 text-6xl font-bold">
            Transform your Idea into SaaS
          </h1>
          <p className="max-w-[38rem] text-center text-gray-300">
            Prettyai is your AI co-founder, developer, and DevOps team, all in
            one. Describe your app in plain English, and watch our agents build,
            launch, and scale it for you.
          </p>
          <div className="mt-6 w-full">
            <PromptInput />
          </div>
        </div>

        {/* DashBoard Image */}
        {/* <div className="image-container p-4 rounded-3xl border mt-8  drop-blur">
          <Image
            src={"/dashboard-img.jpeg"}
            width={1200}
            height={1200}
            alt="dashboard-img"
            className="rounded-2xl"
          />
        </div> */}
      </div>
    </section>
  );
}

export default HeroSection;
