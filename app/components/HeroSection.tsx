"use client";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { ArrowUp, Plus, Loader2 } from "lucide-react";
import { useState } from "react";
import { useCreateProject } from "@/app/hooks/useProject";
import { useRouter } from "next/navigation";

const HeroSection = () => {
  const [prompt, setPrompt] = useState("");
  const createProjectMutation = useCreateProject();
  const router = useRouter();

  const handleCreateProject = async () => {
    if (!prompt.trim()) return;

    try {
      const result = await createProjectMutation.mutateAsync(prompt);
      const projectId = result.data.createProject.project.id;
      
      // Navigate to the project page with the project ID
      router.push(`/project?id=${projectId}`);
    } catch (error) {
      console.error("Failed to create project:", error);
      // You might want to show a toast notification here
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !createProjectMutation.isPending) {
      handleCreateProject();
    }
  };

  return (
    <div className="min-h-screen hero-gradient flex flex-col justify-center items-center px-6 animate-gradient-shift bg-[length:400%_400%]">
      <div className="text-center max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 animate-float">
          Build something{" "}
          <div className="inline-flex items-center">
            <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mr-4">
              <span className="text-2xl md:text-3xl">❤️</span>
            </div>
            Pretty
          </div>
        </h1>

        <p className="text-xl md:text-2xl text-white/90 mb-12 font-light">
          Create apps and websites by chatting with AI
        </p>

        <div className="glass-card rounded-2xl p-6 max-w-2xl mx-auto mb-8">
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask Lovable to create a landing page for my..."
                className="border-0 bg-white/50 backdrop-blur-sm text-gray-900 placeholder:text-gray-600 text-lg py-6 rounded-xl focus:ring-2 focus:ring-lovable-purple/50"
                disabled={createProjectMutation.isPending}
              />
            </div>
            <Button
              size="icon"
              className="h-12 w-12 rounded-xl bg-gray-500/80 hover:bg-gray-600/80 transition-colors disabled:opacity-50"
              onClick={handleCreateProject}
              disabled={createProjectMutation.isPending || !prompt.trim()}
            >
              {createProjectMutation.isPending ? (
                <Loader2 className="h-5 w-5 text-white animate-spin" />
              ) : (
                <ArrowUp className="h-5 w-5 text-white" />
              )}
            </Button>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-700 hover:text-gray-900 hover:bg-white/30"
              >
                <Plus className="h-4 w-4 mr-1" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-700 hover:text-gray-900 hover:bg-white/30 rounded-full px-4"
              >
                🌍 Public
              </Button>
            </div>
            {createProjectMutation.isPending && (
              <div className="text-sm text-gray-600">
                Creating your project...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
