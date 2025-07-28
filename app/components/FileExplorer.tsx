"use client"
import { useState, useEffect } from "react";
import React from "react";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Folder, FolderOpen, ChevronRight, ChevronDown } from "lucide-react";
import { getFileIcon } from "@/app/lib/fileIcons";

interface FileNode {
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  content?: string;
  language?: string;
  path?: string;
}

interface FileExplorerProps {
  onFileSelect: (file: FileNode) => void;
  selectedFile: FileNode | null;
  fileTree: FileNode[];
}

const FileExplorer = ({
  onFileSelect,
  selectedFile,
  fileTree,
}: FileExplorerProps) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["src"])
  );
  const [isDark, setIsDark] = useState(false);

  // Check if dark mode is active
  useEffect(() => {
    const checkDarkMode = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    
    checkDarkMode();
    
    // Listen for theme changes
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    
    return () => observer.disconnect();
  }, []);

  const toggleFolder = (folderPath: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
    }
    setExpandedFolders(newExpanded);
  };

  // Ensure all file and folder icons use h-4 w-4 for 16px size
  const getFolderIcon = (file: FileNode) => {
    return expandedFolders.has(file.path || file.name)
      ? <FolderOpen className="h-4 w-4" style={{ color: "#BFC4CA" }} />
      : <Folder className="h-4 w-4" style={{ color: "#BFC4CA" }} />;
  };

  const renderFileNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path || node.name);
    const isSelected = selectedFile?.path === node.path;

    return (
      <div key={node.path || node.name}>
        <div
          className={`flex items-center space-x-2 py-1 px-1 cursor-pointer text-md rounded-md transition-colors ${
            isSelected
              ? isDark
                ? "bg-[#22252F] text-white"
                : "bg-blue-100 text-blue-900"
              : isDark
                ? "text-gray-300 hover:bg-gray-700"
                : "text-gray-700 hover:bg-gray-200"
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => {
            if (node.type === "folder") {
              toggleFolder(node.path || node.name);
            } else {
              onFileSelect(node);
            }
          }}
        >
          {node.type === "folder"
            ? (
                isExpanded
                  ? <ChevronDown className="h-3 w-3" />
                  : <ChevronRight className="h-3 w-3" />
              )
            : null}
          {node.type === "folder"
            ? getFolderIcon(node)
            : getFileIcon(node.name)}
          <span className="truncate">{node.name}</span>
        </div>

        {node.type === "folder" && isExpanded && node.children && (
          <div>
            {node.children.map(child => renderFileNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className={`h-full border-r ${isDark ? "border-gray-700" : "bg-gray-100 border-gray-200"}`}
      style={{
        backgroundColor: isDark ? "#1A1C25" : undefined,
      }}
    >
      <div
        className="flex items-center min-h-[40px] px-3 py-2"
        style={{ backgroundColor: isDark ? "#1A1C25" : undefined }}
      >
        <h3
          className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}
        >
          Explorer
        </h3>
      </div>
      <ScrollArea className="h-full">
        <div className="p-1">{fileTree.map(node => renderFileNode(node))}</div>
      </ScrollArea>
    </div>
  );
};

export default FileExplorer;
