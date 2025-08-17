"use client";
import { useState, useEffect, useRef } from "react";
import React from "react";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
} from "lucide-react";
import { getFileIcon, setCursorToEnd } from "@/app/lib/fileIcons";
import { FileExplorerContextMenu } from "./FileExplorerContextMenu";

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
  onRenameFile?: (oldPath: string, newName: string) => void;
  onAddFile?: (parentPath: string, fileName: string) => void;
  onAddFolder?: (parentPath: string, folderName: string) => void;
  onDeleteFile?: (path: string) => void;
  expandedFolders?: Set<string>;
  onExpandedFoldersChange?: (expandedFolders: Set<string>) => void;
  isLoading?: boolean; // Add loading state
}

const FileExplorer = ({
  onFileSelect,
  selectedFile,
  fileTree,
  onRenameFile,
  onAddFile,
  onAddFolder,
  onDeleteFile,
  expandedFolders: externalExpandedFolders,
  onExpandedFoldersChange,
  isLoading = false,
}: FileExplorerProps) => {
  const [internalExpandedFolders, setInternalExpandedFolders] = useState<
    Set<string>
  >(new Set(["src"]));
  const [isDark, setIsDark] = useState(false);
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [showThreeDots, setShowThreeDots] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Use external expanded folders if provided, otherwise use internal state
  const expandedFolders = externalExpandedFolders || internalExpandedFolders;
  const setExpandedFolders = (newExpanded: Set<string>) => {
    if (onExpandedFoldersChange) {
      onExpandedFoldersChange(newExpanded);
    } else {
      setInternalExpandedFolders(newExpanded);
    }
  };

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

  // Focus input when editing starts
  useEffect(() => {
    if (editingNode && inputRef.current) {
      // Use setTimeout to ensure the input is rendered before setting cursor position
      setTimeout(() => {
        setCursorToEnd(inputRef.current!);
      }, 0);
    }
  }, [editingNode]);

  const toggleFolder = (folderPath: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
    }
    setExpandedFolders(newExpanded);
  };

  const startRename = (node: FileNode) => {
    setEditingNode(node.path || node.name);
    setEditValue(node.name);
  };

  const handleRename = (node: FileNode) => {
    if (editValue.trim() && editValue !== node.name) {
      if (onRenameFile) {
        onRenameFile(node.path || node.name, editValue.trim());
      }
    } else if (
      !editValue.trim() &&
      (node.name === "New File" || node.name === "New Folder")
    ) {
      // If user leaves the name empty for a newly created item, we should delete it
      if (onDeleteFile) {
        onDeleteFile(node.path || node.name);
      }
    }
    setEditingNode(null);
    setEditValue("");
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent, node: FileNode) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRename(node);
    } else if (e.key === "Escape") {
      e.preventDefault();
      // If it's a newly created item and user presses Escape, we could delete it
      // For now, just cancel editing
      setEditingNode(null);
      setEditValue("");
    }
  };

  const handleRenameBlur = (node: FileNode) => {
    handleRename(node);
  };

  const handleAddFile = (folderPath: string) => {
    // Create a temporary file with a placeholder name
    const tempFileName = "New File";

    if (onAddFile) {
      onAddFile(folderPath, tempFileName);

      // Start editing the new file immediately
      const newFilePath = `${folderPath}/${tempFileName}`;
      setTimeout(() => {
        setEditingNode(newFilePath);
        setEditValue(tempFileName);
      }, 100); // Small delay to ensure the file is created
    }
  };

  const handleAddFolder = (folderPath: string) => {
    // Create a temporary folder with a placeholder name
    const tempFolderName = "New Folder";

    if (onAddFolder) {
      onAddFolder(folderPath, tempFolderName);

      // Start editing the new folder immediately
      const newFolderPath = `${folderPath}/${tempFolderName}`;
      setTimeout(() => {
        setEditingNode(newFolderPath);
        setEditValue(tempFolderName);
      }, 100); // Small delay to ensure the folder is created
    }
  };

  // Ensure all file and folder icons use h-4 w-4 for 16px size
  const getFolderIcon = (file: FileNode) => {
    return expandedFolders.has(file.path || file.name) ? (
      <FolderOpen className="h-4 w-4" style={{ color: "#BFC4CA" }} />
    ) : (
      <Folder className="h-4 w-4" style={{ color: "#BFC4CA" }} />
    );
  };

  const renderFileNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path || node.name);
    const isSelected = selectedFile?.path === node.path;
    const isEditing = editingNode === (node.path || node.name);
    const isFolder = node.type === "folder";

    return (
      <div key={node.path || node.name}>
        <FileExplorerContextMenu
          onRename={() => startRename(node)}
          onDelete={() => onDeleteFile && onDeleteFile(node.path || node.name)}
          onDuplicate={() => alert(`Duplicate ${node.name}`)}
          onDownload={() => alert(`Download ${node.name}`)}
          onOpen={() => onFileSelect(node)}
          onOpenInSplit={() => alert(`Open in split: ${node.name}`)}
          onCopyFilePath={() => alert(`Copy file path: ${node.path}`)}
          onCopyLink={() => alert(`Copy link: ${node.name}`)}
          onAddFile={
            isFolder ? () => handleAddFile(node.path || node.name) : undefined
          }
          onAddFolder={
            isFolder ? () => handleAddFolder(node.path || node.name) : undefined
          }
          isDark={isDark}
          isFolder={isFolder}
        >
          <div
            className={`group flex items-center space-x-2 py-1 px-1 cursor-pointer text-md rounded-md transition-colors ${
              isEditing
                ? isDark
                  ? "bg-blue-500/20 text-blue-200 border border-blue-400/50"
                  : "bg-blue-100/80 text-blue-800 border border-blue-300/60"
                : isSelected
                  ? isDark
                    ? "bg-[#22252F] text-white"
                    : "bg-blue-100 text-blue-900"
                  : isDark
                    ? "text-gray-300 hover:bg-gray-700"
                    : "text-gray-700 hover:bg-gray-200"
            }`}
            style={{ paddingLeft: `${depth * 16 + 8}px` }}
            onClick={() => {
              if (!isEditing) {
                if (node.type === "folder") {
                  toggleFolder(node.path || node.name);
                } else {
                  onFileSelect(node);
                }
              }
            }}
            onMouseEnter={() => {
              if (isFolder) {
                setShowThreeDots(node.path || node.name);
              }
            }}
            onMouseLeave={() => {
              setShowThreeDots(null);
            }}
          >
            {node.type === "folder" ? (
              isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )
            ) : null}
            {node.type === "folder"
              ? getFolderIcon(node)
              : getFileIcon(node.name)}
            {isEditing ? (
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onKeyDown={e => handleRenameKeyDown(e, node)}
                onBlur={() => handleRenameBlur(node)}
                className={`bg-transparent border-none outline-none flex-1 min-w-0 ${
                  isDark ? "text-blue-200" : "text-blue-800"
                }`}
                style={{
                  fontFamily: "inherit",
                  fontSize: "inherit",
                  background: "transparent",
                }}
                onClick={e => e.stopPropagation()}
              />
            ) : (
              <span className="truncate flex-1">{node.name}</span>
            )}
            {isFolder && showThreeDots === (node.path || node.name) && (
              <div
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={e => {
                  e.stopPropagation();
                  // The context menu will be triggered by the parent div
                }}
              >
                <MoreHorizontal className="h-4 w-4 text-gray-400 hover:text-gray-600" />
              </div>
            )}
          </div>
        </FileExplorerContextMenu>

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
        <div className="p-1">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-lovable-purple mx-auto mb-2"></div>
                <p
                  className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  Loading files...
                </p>
              </div>
            </div>
          ) : (
            fileTree.map(node => renderFileNode(node))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default FileExplorer;
