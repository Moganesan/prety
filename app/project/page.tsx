"use client";
import { useState, useEffect } from "react";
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
  Moon,
  Sun,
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
  const [isDark, setIsDark] = useState(true);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    // Initialize theme on mount
    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, []);

  return (
    <div className={`h-screen flex flex-col ${isDark ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>
      {/* Top Header */}
      <header className={`flex items-center justify-between px-4 py-2 border-b ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>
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
              <span className={`font-semibold ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>
                VibeCoding Platform
              </span>
            </div>
          </div>
          <div className={`flex items-center space-x-1 text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            <GitBranch className="h-3 w-3" />
            <span>main</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant={isOutputView ? "default" : "ghost"}
            size="sm"
            onClick={() => setIsOutputView(false)}
            className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}
          >
            <Code className="h-4 w-4 mr-1" />
            Editor
          </Button>
          <Button
            variant={isOutputView ? "ghost" : "default"}
            size="sm"
            onClick={() => setIsOutputView(true)}
            className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}
          >
            <Eye className="h-4 w-4 mr-1" />
            Output
          </Button>
          <div className={`w-px h-6 mx-2 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`} />
          <Button variant="ghost" size="sm" className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}>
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
          <Button variant="ghost" size="sm" onClick={toggleTheme} className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}>
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="sm" className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}>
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
          className={`absolute left-80 top-1/2 transform -translate-y-1/2 z-10 border shadow-sm ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          <Menu className="h-4 w-4" />
        </Button>

        {/* Right Side - File Explorer + Editor */}
        <div className="flex-1 flex overflow-hidden">
          {/* File Explorer */}
          <div className={`w-64 border-r ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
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
      <div className={`flex items-center justify-between px-4 py-1 border-t text-xs ${isDark ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-600'}`}>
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
