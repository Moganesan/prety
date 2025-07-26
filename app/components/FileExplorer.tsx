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
}

const fileTree: FileNode[] = [
  {
    name: "src",
    type: "folder",
    children: [
      {
        name: "components",
        type: "folder",
        children: [
          {
            name: "Header.tsx",
            type: "file",
            language: "typescript",
            content: `import { Button } from "@/components/ui/button";\n\nconst Header = () => {\n  return (\n    <header className="fixed top-0 w-full z-50">\n      <div className="container mx-auto px-6 py-4">\n        <h1>My App</h1>\n      </div>\n    </header>\n  );\n};\n\nexport default Header;`,
          },
          { name: "Sidebar.tsx", type: "file", language: "typescript" },
        ],
      },
      {
        name: "pages",
        type: "folder",
        children: [
          {
            name: "Index.tsx",
            type: "file",
            language: "typescript",
            content: `import Header from "@/components/Header";\n\nconst Index = () => {\n  return (\n    <div className="min-h-screen">\n      <Header />\n      <main className="pt-20 px-6">\n        <h1>Welcome to VibeCoding</h1>\n        <p>Start building amazing things!</p>\n      </main>\n    </div>\n  );\n};\n\nexport default Index;`,
          },
          { name: "About.tsx", type: "file", language: "typescript" },
        ],
      },
      { name: "App.tsx", type: "file", language: "typescript" },
      { name: "main.tsx", type: "file", language: "typescript" },
    ],
  },
  {
    name: "public",
    type: "folder",
    children: [
      { name: "index.html", type: "file", language: "html" },
      { name: "favicon.ico", type: "file" },
    ],
  },
  { name: "package.json", type: "file", language: "json" },
  { name: "tailwind.config.ts", type: "file", language: "typescript" },
  { name: "README.md", type: "file", language: "markdown" },
];

interface FileExplorerProps {
  onFileSelect: (file: FileNode) => void;
  selectedFile: string | null;
}

const FileExplorer = ({ onFileSelect, selectedFile }: FileExplorerProps) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["src"])
  );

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
      return expandedFolders.has(file.name) ? (
        <FolderOpen className="h-4 w-4" />
      ) : (
        <Folder className="h-4 w-4" />
      );
    }

    if (file.name.endsWith(".tsx") || file.name.endsWith(".ts")) {
      return <Code className="h-4 w-4 text-blue-500" />;
    }
    if (file.name.endsWith(".json")) {
      return <Settings className="h-4 w-4 text-yellow-500" />;
    }
    if (file.name.endsWith(".md")) {
      return <FileText className="h-4 w-4 text-gray-500" />;
    }
    if (file.name.endsWith(".html")) {
      return <Code className="h-4 w-4 text-orange-500" />;
    }
    if (
      file.name.includes("favicon") ||
      file.name.endsWith(".png") ||
      file.name.endsWith(".jpg")
    ) {
      return <Image className="h-4 w-4 text-green-500" />;
    }

    return <FileText className="h-4 w-4" />;
  };

  const renderFileNode = (
    node: FileNode,
    path: string = "",
    depth: number = 0
  ) => {
    const fullPath = path ? `${path}/${node.name}` : node.name;
    const isExpanded = expandedFolders.has(fullPath);
    const isSelected = selectedFile === fullPath;

    return (
      <div key={fullPath}>
        <div
          className={`flex items-center space-x-2 py-1 px-2 hover:bg-muted/50 cursor-pointer text-sm ${
            isSelected ? "bg-primary/20 text-primary" : "text-muted-foreground"
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onClick={() => {
            if (node.type === "folder") {
              toggleFolder(fullPath);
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
            {node.children.map((child) =>
              renderFileNode(child, fullPath, depth + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full bg-background border-r border-border">
      <div className="p-2 border-b border-border">
        <h3 className="text-sm font-medium text-foreground">Explorer</h3>
      </div>
      <ScrollArea className="h-full">
        <div className="p-1">
          {fileTree.map((node) => renderFileNode(node))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default FileExplorer;
