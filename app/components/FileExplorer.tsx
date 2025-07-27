import { useState } from "react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  FileText,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  Code,
  Image,
  Settings,
} from "lucide-react";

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

  // Check if dark mode is active
  const isDark = document.documentElement.classList.contains("dark");

  const toggleFolder = (folderPath: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderPath)) {
      newExpanded.delete(folderPath);
    } else {
      newExpanded.add(folderPath);
    }
    setExpandedFolders(newExpanded);
  };

  const getFileIcon = (file: FileNode) => {
    if (file.type === "folder") {
      return expandedFolders.has(file.path || file.name) ? (
        <FolderOpen className="h-4 w-4 text-blue-400" />
      ) : (
        <Folder className="h-4 w-4 text-blue-400" />
      );
    }

    if (file.name.endsWith(".tsx") || file.name.endsWith(".ts")) {
      return <Code className="h-4 w-4 text-blue-400" />;
    }
    if (file.name.endsWith(".jsx") || file.name.endsWith(".js")) {
      return <Code className="h-4 w-4 text-yellow-400" />;
    }
    if (file.name.endsWith(".json")) {
      return <Settings className="h-4 w-4 text-yellow-400" />;
    }
    if (file.name.endsWith(".md") || file.name.endsWith(".markdown")) {
      return <FileText className="h-4 w-4 text-gray-400" />;
    }
    if (file.name.endsWith(".html")) {
      return <Code className="h-4 w-4 text-orange-400" />;
    }
    if (
      file.name.endsWith(".css") ||
      file.name.endsWith(".scss") ||
      file.name.endsWith(".less")
    ) {
      return <Code className="h-4 w-4 text-purple-400" />;
    }
    if (file.name.endsWith(".py")) {
      return <Code className="h-4 w-4 text-blue-500" />;
    }
    if (file.name.endsWith(".java")) {
      return <Code className="h-4 w-4 text-red-400" />;
    }
    if (
      file.name.endsWith(".cpp") ||
      file.name.endsWith(".cc") ||
      file.name.endsWith(".c")
    ) {
      return <Code className="h-4 w-4 text-blue-600" />;
    }
    if (file.name.endsWith(".php")) {
      return <Code className="h-4 w-4 text-purple-500" />;
    }
    if (file.name.endsWith(".rb")) {
      return <Code className="h-4 w-4 text-red-500" />;
    }
    if (file.name.endsWith(".go")) {
      return <Code className="h-4 w-4 text-blue-700" />;
    }
    if (file.name.endsWith(".rs")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (file.name.endsWith(".swift")) {
      return <Code className="h-4 w-4 text-orange-400" />;
    }
    if (file.name.endsWith(".kt")) {
      return <Code className="h-4 w-4 text-purple-600" />;
    }
    if (file.name.endsWith(".sql")) {
      return <Code className="h-4 w-4 text-blue-500" />;
    }
    if (file.name.endsWith(".sh") || file.name.endsWith(".bash")) {
      return <Code className="h-4 w-4 text-green-500" />;
    }
    if (file.name.endsWith(".yaml") || file.name.endsWith(".yml")) {
      return <Code className="h-4 w-4 text-green-600" />;
    }
    if (file.name.endsWith(".xml")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (file.name.endsWith(".vue")) {
      return <Code className="h-4 w-4 text-green-400" />;
    }
    if (file.name.endsWith(".svelte")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (file.name.endsWith(".astro")) {
      return <Code className="h-4 w-4 text-purple-500" />;
    }
    if (
      file.name.includes("favicon") ||
      file.name.endsWith(".png") ||
      file.name.endsWith(".jpg") ||
      file.name.endsWith(".jpeg") ||
      file.name.endsWith(".gif") ||
      file.name.endsWith(".svg")
    ) {
      return <Image className="h-4 w-4 text-green-400" />;
    }

    return <FileText className="h-4 w-4 text-gray-400" />;
  };

  const renderFileNode = (node: FileNode, depth: number = 0) => {
    const isExpanded = expandedFolders.has(node.path || node.name);
    const isSelected = selectedFile?.path === node.path;

    return (
      <div key={node.path || node.name}>
        <div
          className={`flex items-center space-x-2 py-1 px-2 cursor-pointer text-sm transition-colors ${
            isSelected
              ? isDark
                ? "bg-blue-600 text-white"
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
          {node.type === "folder" &&
            (isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            ))}
          {getFileIcon(node)}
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
      className={`h-full border-r ${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"}`}
    >
      <div
        className={`p-2 border-b ${isDark ? "border-gray-700" : "border-gray-200"}`}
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
