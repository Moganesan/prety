"use client";
import React, { useEffect, useRef, useState } from "react";
import Badge from "./Badge";
import Image from "next/image";
import { Button } from "@/app/components/ui/button";
import { Send } from "lucide-react";
import { Github } from "lucide-react";
import { useCreateProject } from "@/app/hooks/useProject";
import { useRouter } from "next/navigation";
import { usePricingModal } from "@/app/providers/pricing-modal";
import axios from "axios";

type GraphQLErrorExtensions = {
  code?: string;
  originalError?: { statusCode?: number };
};

type GraphQLErrorShape = {
  message: string;
  extensions?: GraphQLErrorExtensions;
};

type CreateProjectGraphQLData = {
  createProject: { project: { id: string } };
};

type GraphQLResponse<T> = {
  data?: T;
  errors?: GraphQLErrorShape[];
};

const Hero = () => {
  // Add states
  const [prompt, setPrompt] = useState("");
  const createProjectMutation = useCreateProject();
  const router = useRouter();
  const { openPricingModal } = usePricingModal();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [maxAutoHeight, setMaxAutoHeight] = useState<number>(0);

  // Auto-grow the textarea to fit content without an internal scrollbar
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    const limit = maxAutoHeight || Math.round(window.innerHeight * 0.5);
    el.style.height = "auto";
    const newHeight = Math.min(el.scrollHeight, limit);
    el.style.height = `${newHeight}px`;
    el.style.overflowY = el.scrollHeight > limit ? "auto" : "hidden";
  }, [prompt, maxAutoHeight]);

  // Set max auto height to 50% of viewport after mount (avoids SSR issues)
  useEffect(() => {
    setMaxAutoHeight(Math.round(window.innerHeight * 0.5));
  }, []);

  const handleCreateProject = async () => {
    if (!prompt.trim()) return;

    try {
      const result: GraphQLResponse<CreateProjectGraphQLData> =
        await createProjectMutation.mutateAsync(prompt);

      // Handle GraphQL errors (e.g., insufficient credits)
      if (result?.errors?.length) {
        const unauthorized = result.errors.some(
          (e: GraphQLErrorShape) =>
            e?.message?.toLowerCase()?.includes("unauthorized") ||
            e?.extensions?.code === "UNAUTHENTICATED" ||
            e?.extensions?.originalError?.statusCode === 401
        );
        if (unauthorized) {
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
          return;
        }
        const insufficientCredits = result.errors.some(
          (e: GraphQLErrorShape) =>
            e?.message?.toLowerCase()?.includes("insufficient credits") ||
            e?.extensions?.code === "FORBIDDEN" ||
            e?.extensions?.originalError?.statusCode === 403
        );
        if (insufficientCredits) {
          openPricingModal({
            title: "You're out of credits",
            description: "Choose a plan to get more credits.",
          });
          return;
        }
        throw new Error(
          result.errors?.[0]?.message || "Failed to create project"
        );
      }

      const projectId = result?.data?.createProject?.project?.id;
      if (!projectId) {
        throw new Error("Project ID not returned");
      }

      // Navigate to the project page with the project ID
      router.push(`/project?id=${projectId}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      if (
        axios.isAxiosError<{
          statusCode?: number;
          message?: string | string[];
        }>(error)
      ) {
        const status = error.response?.status;
        const statusCode = error.response?.data?.statusCode;
        const message = error.response?.data?.message;
        const messageText = Array.isArray(message)
          ? message.join(", ")
          : message;
        if (
          status === 401 ||
          statusCode === 401 ||
          messageText === "Unauthorized"
        ) {
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
          return;
        }
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !createProjectMutation.isPending) {
      handleCreateProject();
    }
  };

  return (
    <section className="relative hero-section flex flex-col items-center justify-center min-h-screen px-4 overflow-hidden">
      {/* Background circles */}
      <div className="hero-gradient absolute w-[1000px] h-[1000px] -z-10">
        <Image
          src="/images/circles.png"
          alt="Hero circles"
          width={1000}
          height={1000}
        />
      </div>

      {/* Hero content */}
      <div className="hero-content mt-12 mb-6 flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
        <Badge />

        <h1 className="hero-title font-medium leading-[32px] md:leading-[48px] text-[28px] md:text-[48px] hero-text-animate hero-gradient-text mb-3">
          Build Your SaaS Business in Days, <br /> Not Months
        </h1>
        {/* Mobile text */}
        <p className="block md:hidden text-sm text-white mb-3 max-w-2xl hero-text-animate">
          AI that builds your deployment. No coding required SaaS — from landing
          page to backend, payments, hosting, and more.
        </p>
        {/* Desktop text */}
        <p className="hidden md:block text-base text-white mb-3 max-w-2xl hero-text-animate">
          AI that builds your deployment. No coding required SaaS — from landing
          page to backend, payments, hosting, and more.
        </p>
      </div>

      {/* AI Chatbox */}
      <div className="hero-chatbox relative z-10 w-full max-w-4xl mx-auto mb-8 hero-text-animate px-4">
        <div className="bg-gray-950 border border-gray-700 rounded-2xl flex flex-col">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Build me a game where..."
              className="w-full bg-transparent pl-5 pr-16 pt-4 pb-6 text-white placeholder:text-gray-400 text-lg outline-none overflow-auto resize-y rounded-t-2xl min-h-[120px] max-h-[50vh]"
              disabled={createProjectMutation.isPending}
            />
            <Button
              onClick={handleCreateProject}
              disabled={createProjectMutation.isPending || !prompt.trim()}
              className="absolute right-2 bottom-2 h-12 w-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white rounded-xl p-0 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Build"
            >
              {createProjectMutation.isPending ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>

          {/* Bottom toolbar */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-700 text-sm text-gray-400">
            <div className="flex items-center gap-3">
              {/* <Button variant="ghost" size="sm" className="p-0 h-auto">
                <Mic className="w-5 h-5" />
              </Button> */}
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-gray-400 hover:text-white"
              >
                <Github className="w-4 h-4" />
                Connect GitHub
              </Button>
            </div>

            {/* <div className="flex items-center gap-3">
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="w-[180px] bg-gray-800 border-none text-gray-200 focus:ring-0">
                  <SelectValue placeholder="Select AI model" />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-700">
                  <SelectItem value="claude-3.5-sonnet" className="text-gray-200 hover:bg-gray-700">Claude 3.5 Sonnet</SelectItem>
                  <SelectItem value="gpt-4" className="text-gray-200 hover:bg-gray-700">GPT-4</SelectItem>
                  <SelectItem value="gemini-pro" className="text-gray-200 hover:bg-gray-700">Gemini Pro</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                variant="ghost" 
                size="sm" 
                className="p-0 h-auto"
                onClick={() => document.getElementById('imageUpload')?.click()}
              >
                <Plus className="w-5 h-5" />
              </Button>
              <input
                type="file"
                id="imageUpload"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div> */}
          </div>
        </div>
      </div>

      {/* Hero image - Reduced size to give more space to chatbox */}
      {/* <div className="hero-image hero-img-animate flex items-center justify-center rounded-[10px] overflow-hidden max-w-3xl">
        <div className="hero-image-inner p-2 bg-white/10 border border-white/15">
          <Image
            src="/images/hero-img-app-screen.png"
            alt="Hero Image"
            width={800}
            height={800}
          />
        </div>
      </div> */}
      {/* Fade Gradient */}
      <div className="pointer-events-none absolute bottom-0 w-full h-[5rem] md:h-[20rem] bg-gradient-to-t from-black to-transparent -z-10" />
    </section>
  );
};

export default Hero;
