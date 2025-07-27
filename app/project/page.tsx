"use client";
import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import {
  Code,
  Eye,
  Play,
  Share,
  Menu,
  ArrowLeft,
  Settings,
  GitBranch,
} from "lucide-react";
import Chatbot from "@/app/components/Chatbot";
import FileExplorer from "@/app/components/FileExplorer";
import CodeEditor from "@/app/components/CodeEditor";

interface FileNode {
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  content?: string;
  language?: string;
  path?: string;
}

const Project = () => {
  const [isOutputView, setIsOutputView] = useState(false);
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 bg-gradient-to-br from-lovable-purple to-lovable-pink rounded flex items-center justify-center">
              <span className="text-white font-bold text-xs">V</span>
            </div>
            <div>
              <span className="font-semibold text-foreground">
                VibeCoding Platform
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
            <GitBranch className="h-3 w-3" />
            <span>main</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant={isOutputView ? "default" : "ghost"}
            size="sm"
            onClick={() => setIsOutputView(false)}
          >
            <Code className="h-4 w-4 mr-1" />
            Editor
          </Button>
          <Button
            variant={isOutputView ? "ghost" : "default"}
            size="sm"
            onClick={() => setIsOutputView(true)}
          >
            <Eye className="h-4 w-4 mr-1" />
            Output
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button variant="ghost" size="sm">
            <Play className="h-4 w-4 mr-1" />
            Run
          </Button>
          <Button
            size="sm"
            className="bg-gradient-to-r from-lovable-purple to-lovable-blue text-white hover:opacity-90"
          >
            <Share className="h-4 w-4 mr-1" />
            Publish
          </Button>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Chatbot */}
        <div
          className={`${
            sidebarCollapsed ? "w-0" : "w-80"
          } transition-all duration-300 border-r border-border`}
        >
          {!sidebarCollapsed && <Chatbot />}
        </div>

        {/* Toggle Sidebar Button */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute left-80 top-1/2 transform -translate-y-1/2 z-10 bg-background border border-border shadow-sm"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Right Side - File Explorer + Editor */}
        <div className="flex-1 flex overflow-hidden">
          {/* File Explorer */}
          <div className="w-64 border-r border-border">
            <FileExplorer
              onFileSelect={setSelectedFile}
              selectedFile={selectedFile}
            />
          </div>

          {/* Code Editor / Output */}
          <div className="flex-1">
            <CodeEditor
              selectedFile={selectedFile}
              isOutputView={isOutputView}
            />
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-muted/30 border-t border-border text-xs text-muted-foreground">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Connected</span>
          </span>
          <span>VibeCoding v1.0.0</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Ready</span>
          <span>{new Date().toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
};

export default Project;
