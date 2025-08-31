"use client";
import React, { useState, useEffect, useRef } from "react";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Loader2,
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
  isLoading?: boolean; // General loading state
  isCreatingFile?: boolean; // File creation loading state
  isDeletingFile?: boolean; // File deletion loading state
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
  isCreatingFile = false,
  isDeletingFile = false,
}: FileExplorerProps) => {
  const [internalExpandedFolders, setInternalExpandedFolders] = useState<
    Set<string>
  >(new Set(["src"]));
  const [isDark, setIsDark] = useState(true);
  const [showThreeDots, setShowThreeDots] = useState<string | null>(null);

  // New state for filename dialog
  const [showFilenameDialog, setShowFilenameDialog] = useState(false);
  const [filenameDialogValue, setFilenameDialogValue] = useState("");
  const [pendingFileCreation, setPendingFileCreation] = useState<{
    type: "file" | "folder";
    parentPath: string;
  } | null>(null);
  const filenameDialogRef = useRef<HTMLInputElement>(null);

  // New state for rename dialog
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [renameDialogValue, setRenameDialogValue] = useState("");
  const [pendingRename, setPendingRename] = useState<{
    oldPath: string;
    oldName: string;
    type: "file" | "folder";
  } | null>(null);
  const renameDialogRef = useRef<HTMLInputElement>(null);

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

  // Focus filename dialog input when it opens
  useEffect(() => {
    if (showFilenameDialog && filenameDialogRef.current) {
      setTimeout(() => {
        filenameDialogRef.current?.focus();
        filenameDialogRef.current?.select();
      }, 0);
    }
  }, [showFilenameDialog]);

  // Focus rename dialog input when it opens
  useEffect(() => {
    if (showRenameDialog && renameDialogRef.current) {
      setTimeout(() => {
        renameDialogRef.current?.focus();
        renameDialogRef.current?.select();
      }, 0);
    }
  }, [showRenameDialog]);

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
    // Step 1: Show rename dialog
    setPendingRename({
      oldPath: node.path || node.name,
      oldName: node.name,
      type: node.type,
    });
    setRenameDialogValue(node.name);
    setShowRenameDialog(true);
  };

  const handleAddFile = (folderPath: string) => {
    // Step 1: Show filename dialog
    setPendingFileCreation({ type: "file", parentPath: folderPath });
    setFilenameDialogValue("");
    setShowFilenameDialog(true);
  };

  const handleAddFolder = (folderPath: string) => {
    // Step 1: Show filename dialog
    setPendingFileCreation({ type: "folder", parentPath: folderPath });
    setFilenameDialogValue("");
    setShowFilenameDialog(true);
  };

  // Dialog handlers
  const handleFilenameDialogSubmit = () => {
    if (!pendingFileCreation || !filenameDialogValue) return;

    const { type, parentPath } = pendingFileCreation;
    const name = filenameDialogValue;

    // Step 2: Create file/folder in backend
    if (type === "file" && onAddFile) {
      onAddFile(parentPath, name);
    } else if (type === "folder" && onAddFolder) {
      onAddFolder(parentPath, name);
    }

    // Close dialog
    setShowFilenameDialog(false);
    setPendingFileCreation(null);
    setFilenameDialogValue("");
  };

  const handleFilenameDialogCancel = () => {
    setShowFilenameDialog(false);
    setPendingFileCreation(null);
    setFilenameDialogValue("");
  };

  const handleFilenameDialogKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleFilenameDialogSubmit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleFilenameDialogCancel();
    }
  };

  // Rename dialog handlers
  const handleRenameDialogSubmit = () => {
    if (!pendingRename || !renameDialogValue) return;

    const { oldPath, oldName, type } = pendingRename;
    const newName = renameDialogValue;

    // Step 2: Rename file/folder in backend
    if (onRenameFile) {
      onRenameFile(oldPath, newName);
    }

    // Close dialog
    setShowRenameDialog(false);
    setPendingRename(null);
    setRenameDialogValue("");
  };

  const handleRenameDialogCancel = () => {
    setShowRenameDialog(false);
    setPendingRename(null);
    setRenameDialogValue("");
  };

  const handleRenameDialogKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRenameDialogSubmit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleRenameDialogCancel();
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
            <span className="truncate flex-1">{node.name}</span>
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
                <Loader2 className="h-6 w-6 animate-spin text-lovable-purple mx-auto mb-2" />
                <p
                  className={`text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  {isCreatingFile
                    ? "Creating file..."
                    : isDeletingFile
                      ? "Deleting file..."
                      : "Loading files..."}
                </p>
              </div>
            </div>
          ) : (
            fileTree.map(node => renderFileNode(node))
          )}
        </div>
      </ScrollArea>

      {/* Filename Dialog */}
      {showFilenameDialog && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black opacity-50"></div>
          {/* Dialog */}
          <div className="relative h-full flex items-center justify-center">
            <div
              className={`p-6 rounded-lg shadow-lg max-w-md w-full mx-4 ${
                isDark ? "bg-gray-100 text-gray-900" : "bg-white text-gray-900"
              }`}
            >
              <h3 className="text-lg font-medium mb-4">
                Create New{" "}
                {pendingFileCreation?.type === "folder" ? "Folder" : "File"}
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  {pendingFileCreation?.type === "folder" ? "Folder" : "File"}{" "}
                  Name:
                </label>
                <input
                  ref={filenameDialogRef}
                  type="text"
                  value={filenameDialogValue}
                  onChange={e => {
                    // Don't allow spaces
                    const value = e.target.value.replace(/\s/g, "");
                    setFilenameDialogValue(value);
                  }}
                  onKeyDown={handleFilenameDialogKeyDown}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark
                      ? "bg-white border-gray-300 text-gray-900"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                  placeholder={`Enter ${pendingFileCreation?.type === "folder" ? "folder" : "file"} name...`}
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleFilenameDialogCancel}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    isDark
                      ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleFilenameDialogSubmit}
                  disabled={!filenameDialogValue}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    filenameDialogValue
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : isDark
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Dialog */}
      {showRenameDialog && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black opacity-50"></div>
          {/* Dialog */}
          <div className="relative h-full flex items-center justify-center">
            <div
              className={`p-6 rounded-lg shadow-lg max-w-md w-full mx-4 ${
                isDark ? "bg-gray-100 text-gray-900" : "bg-white text-gray-900"
              }`}
            >
              <h3 className="text-lg font-medium mb-4">
                Rename {pendingRename?.type === "folder" ? "Folder" : "File"}
              </h3>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  New Name:
                </label>
                <input
                  ref={renameDialogRef}
                  type="text"
                  value={renameDialogValue}
                  onChange={e => {
                    // Don't allow spaces
                    const value = e.target.value.replace(/\s/g, "");
                    setRenameDialogValue(value);
                  }}
                  onKeyDown={handleRenameDialogKeyDown}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isDark
                      ? "bg-white border-gray-300 text-gray-900"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                  placeholder={`Enter new ${pendingRename?.type === "folder" ? "folder" : "file"} name...`}
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleRenameDialogCancel}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    isDark
                      ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleRenameDialogSubmit}
                  disabled={!renameDialogValue}
                  className={`px-4 py-2 rounded-md text-sm font-medium ${
                    renameDialogValue
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : isDark
                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  Rename
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileExplorer;
