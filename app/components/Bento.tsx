import React from "react";
import Image from "next/image";

const Bento = () => {
  return (
    <section className="max-w-7xl mx-auto my-32 px-4">
      <div className="max-w-xl mb-12 mx-auto text-center">
        <h3 className="text-white text-2xl md:text-6xl font-medium">
          Describe your idea
        </h3>
        <p className="text-white/70 max-w-2xl mx-auto mt-4 text-xl">
          Just tell our AI about your product and features you want.
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {/* Grid 1 */}
          <div className="md:col-span-1 bg-black/80 rounded-2xl p-8 min-h-[380px] flex flex-col justify-between items-center border border-white/15">
            <Image
              src="/images/bento-img-1.png"
              alt="SEO goal setting"
              width={280}
              height={280}
              className="mb-6"
            />
            <div>
              <h4 className="text-white font-medium mb-2">Pick your stack</h4>
              <p className="text-white/70 ">
                Choose frameworks — React, TypeScript, Vite. More coming soon:
                Next.js, Vue, Svelte.
              </p>
            </div>
          </div>
          {/* Grid 2 */}
          <div className="md:col-span-2 rounded-2xl p-8 min-h-[380px] flex flex-col justify-end relative overflow-hidden bento-gradient">
            <div className="relative w-full h-full  bento-gradient">
              <Image
                src="/images/hero-img-app-screen.png"
                alt="User-friendly dashboard"
                fill
                className="opacity-60 absolute object-cover"
              />
            </div>

            <div className="relative z-10">
              <h4 className="text-white font-medium mb-2">
                Instant Preview & Chat to Iterate
              </h4>
              <p className="text-white/70  max-w-[300px]">
                Preview your product right away. Make changes just by chatting
                with our AI.
              </p>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {/* Grid 2 */}
          <div className="md:col-span-2 rounded-2xl p-8 min-h-[380px] flex flex-col justify-end relative overflow-hidden bento-gradient">
            <div className="relative w-full h-full p-5">
              <Image
                src="/images/bento-graph.png"
                alt="User-friendly dashboard"
                fill
                className="object-contain absolute"
              />
            </div>

            <div className="relative z-10">
              <h4 className="text-white font-medium mb-2">
                Editor Mode (Full Control)
              </h4>
              <p className="text-white/70  max-w-[300px]">
                Need more? Switch to code editor mode for advanced tweaks. All
                code pushed to GitHub — you own it.
              </p>
            </div>
          </div>
          {/* Grid 1 */}
          <div className="md:col-span-1 bg-black/80 rounded-2xl p-8 min-h-[380px] flex flex-col justify-between items-center border border-white/15">
            <Image
              src="/images/bento-img-2.png"
              alt="SEO goal setting"
              width={220}
              height={220}
              className="mb-6"
            />
            <div>
              <h4 className="text-white font-medium mb-2">Launch</h4>
              <p className="text-white/70 ">
                Go live on your own domain, with hosting, scaling, analytics,
                payments, and DevOps on autopilot.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Bento;
