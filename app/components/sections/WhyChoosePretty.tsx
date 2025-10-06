import React from "react";
import { ComparisonTable } from "../Comparision";

function WhyChoosePretty() {
  return (
    <section className="pb-28">
      <div className="w-full h-full py-20 flex flex-col items-center gap-6">
        <h1 className="main-title-2 max-w-[40rem] text-center">
          Why Choose Prettyai Over Other Platforms?
        </h1>
        <div className="w-5xl mx-auto mt-12 bg-black">
          <ComparisonTable />
        </div>
      </div>
    </section>
  );
}

export default WhyChoosePretty;
