import React from "react";
import Highlighter from "../Highlighter";
import Image from "next/image";

function PrettyCLISection() {
  return (
    <section className="py-28">
      <div className="flex flex-col items-center gap-6 ">
        <Highlighter text={"Pretty CLI"} />
        <h1 className="main-title-2 max-w-[40rem] text-center">
          Develop faster, smarter <br/> with Pretty CLI
        </h1>
        <p className="max-w-[44rem] text-center text-gray-200">
          For experienced developers: A command-line tool inspired by Claude
          Code but powered on our own infrastructure.Choose powerful open-source
          LLMs like <span className="font-bold">Qwen3</span>,{" "}
          <span className="font-bold">DeepSeek R1</span>, or
          <span className="font-bold"> Kimi K2</span>. Generate, edit, and
          deploy code straight from your terminal—no vendor lock-in, full
          flexibility
        </p>

        <div className="p-3 rounded-3xl border drop-blur my-8 bg-linear-to-b  from-purple-500 from-25% to-purple-800">
          <video
            src="/Pretty_cli_demo.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="rounded-2xl w-[46rem]"
          />
        </div>
      </div>
    </section>
  );
}

export default PrettyCLISection;
