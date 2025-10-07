import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateProject } from "@/app/hooks/useProject";

// --- SVG Icon Components ---
// Using inline SVGs to keep everything in one file.

const PlusIcon = ({ className = "w-6 h-6" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <line x1="12" y1="5" x2="12" y2="19"></line>
    <line x1="5" y1="12" x2="19" y2="12"></line>
  </svg>
);

const GlobeIcon = ({ className = "w-5 h-5" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <circle cx="12" cy="12" r="10"></circle>
    <line x1="2" y1="12" x2="22" y2="12"></line>
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
  </svg>
);

const MicIcon = ({ className = "w-6 h-6" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
    <line x1="12" y1="19" x2="12" y2="23"></line>
  </svg>
);

const ArrowUpIcon = ({ className = "w-6 h-6" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}>
    <line x1="12" y1="19" x2="12" y2="5"></line>
    <polyline points="5 12 12 5 19 12"></polyline>
  </svg>
);

// --- Main App Component ---

export default function PromptInput() {
  const [prompt, setPrompt] = useState("");
  const createProjectMutation = useCreateProject();
  const router = useRouter();

  // --- Event Handlers for buttons ---
  // For now, they just log to the console.
  const handlePlusClick = () => {
    console.log("Plus button clicked!");
  };

  const handlePublicClick = () => {
    console.log("Public button clicked!");
  };

  const handleMicClick = () => {
    console.log("Mic button clicked!");
    // You could integrate a speech-to-text API here.
  };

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
    <div className="bg-[#1a1a1a] rounded-3xl p-6 flex flex-col min-h-[140px] shadow-lg">
      {/* Text area for user input */}
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Ask Pretty to create a web app"
        className="flex-grow bg-transparent text-gray-200 text-lg placeholder-gray-400 border-none focus:outline-none resize-none w-full"
        rows={3}
        disabled={createProjectMutation.isPending}
      />

      {/* Bottom controls container */}
      <div className="flex justify-between items-center mt-3">
        {/* Left-side controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePlusClick}
            className="p-2 rounded-full bg-gray-600/50 hover:bg-gray-600/80 text-gray-300 transition-colors duration-200"
            aria-label="Add attachment">
            <PlusIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handlePublicClick}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-gray-600/50 hover:bg-gray-600/80 text-gray-300 transition-colors duration-200 text-sm"
            aria-label="Set visibility to public">
            <GlobeIcon className="w-4 h-4" />
            <span>Public</span>
          </button>
        </div>

        {/* Right-side controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleMicClick}
            className="p-2 rounded-full bg-gray-600/50 hover:bg-gray-600/80 text-gray-300 transition-colors duration-200"
            aria-label="Use voice input">
            <MicIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handleCreateProject}
            disabled={!prompt.trim() || createProjectMutation.isPending}
            className="p-2 rounded-full bg-gray-200 text-gray-800 hover:bg-white disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
            aria-label="Submit message">
            <ArrowUpIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
