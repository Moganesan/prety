"use client";
import { useState, useEffect, useCallback, useRef } from "react";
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

// Copy the actual fileTree array from FileExplorer.tsx here:
const initialFileTree: FileNode[] = [
  {
    name: "src",
    type: "folder",
    path: "src",
    children: [
      {
        name: "components",
        type: "folder",
        path: "src/components",
        children: [
          {
            name: "Header.tsx",
            type: "file",
            path: "src/components/Header.tsx",
            language: "typescript",
            content: `import { Button } from "@/components/ui/button";

const Header = () => {
  return (
    <header className="fixed top-0 w-full z-50">
      <div className="container mx-auto px-6 py-4">
        <h1>My App</h1>
      </div>
    </header>
  );
};

export default Header;`,
          },
          {
            name: "Sidebar.tsx",
            type: "file",
            path: "src/components/Sidebar.tsx",
            language: "typescript",
            content: `import React from 'react';

const Sidebar = () => {
  return (
    <aside className="w-64 bg-background border-r border-border">
      <div className="p-4">
        <h2 className="text-lg font-semibold">Sidebar</h2>
        <nav className="mt-4">
          <ul className="space-y-2">
            <li><a href="#" className="text-muted-foreground hover:text-foreground">Dashboard</a></li>
            <li><a href="#" className="text-muted-foreground hover:text-foreground">Projects</a></li>
            <li><a href="#" className="text-muted-foreground hover:text-foreground">Settings</a></li>
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;`,
          },
        ],
      },
      {
        name: "pages",
        type: "folder",
        path: "src/pages",
        children: [
          {
            name: "Index.tsx",
            type: "file",
            path: "src/pages/Index.tsx",
            language: "typescript",
            content: `import Header from "@/components/Header";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-20 px-6">
        <h1>Welcome to VibeCoding</h1>
        <p>Start building amazing things!</p>
      </main>
    </div>
  );
};

export default Index;`,
          },
          {
            name: "About.tsx",
            type: "file",
            path: "src/pages/About.tsx",
            language: "typescript",
            content: `import React from 'react';

const About = () => {
  return (
    <div className="min-h-screen pt-20 px-6">
      <h1 className="text-3xl font-bold mb-4">About Us</h1>
      <p className="text-muted-foreground">
        We are passionate about creating amazing web applications.
      </p>
    </div>
  );
};

export default About;`,
          },
        ],
      },
      {
        name: "App.tsx",
        type: "file",
        path: "src/App.tsx",
        language: "typescript",
        content: `import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Index from './pages/Index';
import About from './pages/About';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;`,
      },
      {
        name: "main.tsx",
        type: "file",
        path: "src/main.tsx",
        language: "typescript",
        content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`,
      },
    ],
  },
  {
    name: "public",
    type: "folder",
    path: "public",
    children: [
      {
        name: "index.html",
        type: "file",
        path: "public/index.html",
        language: "html",
        content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Web site created using create-react-app" />
    <title>React App</title>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>`,
      },
      { name: "favicon.ico", type: "file", path: "public/favicon.ico" },
    ],
  },
  {
    name: "package.json",
    type: "file",
    path: "package.json",
    language: "json",
    content: `...`,
  },
  {
    name: "tailwind.config.ts",
    type: "file",
    path: "tailwind.config.ts",
    language: "typescript",
    content: `...`,
  },
  {
    name: "README.md",
    type: "file",
    path: "README.md",
    language: "markdown",
    content: `# My App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
...`,
  },
];

const findFileNode = (tree: FileNode[], path: string): FileNode | null => {
  for (const node of tree) {
    if (node.path === path) return node;
    if (node.children) {
      const found = findFileNode(node.children, path);
      if (found) return found;
    }
  }
  return null;
};

const findFileNodeByName = (
  tree: FileNode[],
  name: string
): FileNode | null => {
  for (const node of tree) {
    if (node.name === name && node.type === "file") return node;
    if (node.children) {
      const found = findFileNodeByName(node.children, name);
      if (found) return found;
    }
  }
  return null;
};

const updateFileContent = (
  tree: FileNode[],
  path: string,
  newContent: string
): FileNode[] => {
  return tree.map(node => {
    if (node.type === "file" && node.path === path) {
      return { ...node, content: newContent };
    } else if (node.children) {
      return {
        ...node,
        children: updateFileContent(node.children, path, newContent),
      };
    }
    return node;
  });
};

const Project = () => {
  const [isOutputView, setIsOutputView] = useState(false);
  const [fileTree, setFileTree] = useState<FileNode[]>(initialFileTree);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(320); // Default width: 320px (w-80)
  const [explorerWidth, setExplorerWidth] = useState(180); // Default width: 220px - fits content better
  const [isResizing, setIsResizing] = useState(false);
  const [isExplorerResizing, setIsExplorerResizing] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [currentTime, setCurrentTime] = useState("00:00:00");
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set(["src"])
  );
  const [deletedFiles, setDeletedFiles] = useState<Set<string>>(new Set());

  // Initialize time on client side to prevent hydration mismatch
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString());
    };

    updateTime(); // Set initial time
    const interval = setInterval(updateTime, 1000); // Update every second

    return () => clearInterval(interval);
  }, []);

  // Clear deleted files after processing
  useEffect(() => {
    if (deletedFiles.size > 0) {
      const timer = setTimeout(() => {
        setDeletedFiles(new Set());
      }, 100); // Small delay to ensure CodeEditor processes the deletions
      return () => clearTimeout(timer);
    }
  }, [deletedFiles]);

  const selectedFile = selectedFilePath
    ? findFileNode(fileTree, selectedFilePath)
    : null;

  const handleFileSelect = (file: FileNode | null) => {
    if (!file) {
      // Clear selected file when null is passed (all tabs closed)
      setSelectedFilePath(null);
      return;
    }

    // First try to find the fileby name in the file tree
    const foundFile = findFileNodeByName(fileTree, file.name);

    if (foundFile && foundFile.path) {
      // Use the found file's path
      setSelectedFilePath(foundFile.path);
    } else if (file.path) {
      // If no file found by name, try the provided path
      setSelectedFilePath(file.path);
    } else {
      // Last resort: use the file name as path
      setSelectedFilePath(file.name);
    }
  };

  const handleSaveFile = (path: string, newContent: string) => {
    setFileTree(prev => updateFileContent(prev, path, newContent));
  };

  // Add the rename file handler
  const handleRenameFile = (oldPath: string, newName: string) => {
    console.log(`Renaming ${oldPath} to ${newName}`);

    const updateNodeInTree = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.path === oldPath) {
          // Create new path by replacing the old name with new name
          const newPath = node.path?.replace(node.name, newName) || newName;

          return {
            ...node,
            name: newName,
            path: newPath,
          };
        }

        // Recursively update children if this is a folder
        if (node.children) {
          return {
            ...node,
            children: updateNodeInTree(node.children),
          };
        }

        return node;
      });
    };

    setFileTree(prevTree => updateNodeInTree(prevTree));

    // Update selected file if it was the renamed one
    if (selectedFilePath === oldPath) {
      const newPath = selectedFilePath.replace(
        selectedFile?.name || "",
        newName
      );
      setSelectedFilePath(newPath);
    }
  };

  // Add file handler
  const handleAddFile = (parentPath: string, fileName: string) => {
    console.log(`Adding file ${fileName} to ${parentPath}`);

    // Automatically expand the parent folder
    const newExpandedFolders = new Set(expandedFolders);
    newExpandedFolders.add(parentPath);
    setExpandedFolders(newExpandedFolders);

    const addFileToTree = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.path === parentPath && node.type === "folder") {
          const newFilePath = `${parentPath}/${fileName}`;
          const newFile: FileNode = {
            name: fileName,
            type: "file",
            path: newFilePath,
            language: "javascript", // Default to JavaScript
            content: `// ${fileName}\n// Start editing here...`,
          };

          return {
            ...node,
            children: [...(node.children || []), newFile],
          };
        }

        // Recursively update children if this is a folder
        if (node.children) {
          return {
            ...node,
            children: addFileToTree(node.children),
          };
        }

        return node;
      });
    };

    setFileTree(prevTree => addFileToTree(prevTree));
  };

  // Add folder handler
  const handleAddFolder = (parentPath: string, folderName: string) => {
    console.log(`Adding folder ${folderName} to ${parentPath}`);

    // Automatically expand the parent folder
    const newExpandedFolders = new Set(expandedFolders);
    newExpandedFolders.add(parentPath);
    setExpandedFolders(newExpandedFolders);

    const addFolderToTree = (nodes: FileNode[]): FileNode[] => {
      return nodes.map(node => {
        if (node.path === parentPath && node.type === "folder") {
          const newFolderPath = `${parentPath}/${folderName}`;
          const newFolder: FileNode = {
            name: folderName,
            type: "folder",
            path: newFolderPath,
            children: [],
          };

          return {
            ...node,
            children: [...(node.children || []), newFolder],
          };
        }

        // Recursively update children if this is a folder
        if (node.children) {
          return {
            ...node,
            children: addFolderToTree(node.children),
          };
        }

        return node;
      });
    };

    setFileTree(prevTree => addFolderToTree(prevTree));
  };

  // Delete file handler
  const handleDeleteFile = (path: string) => {
    console.log(`Deleting file/folder: ${path}`);

    const deleteFromTree = (nodes: FileNode[]): FileNode[] => {
      return nodes.filter(node => {
        if (node.path === path) {
          return false; // Remove this node
        }
        if (node.children) {
          node.children = deleteFromTree(node.children);
        }
        return true; // Keep this node
      });
    };

    setFileTree(prevTree => deleteFromTree(prevTree));

    // Track the deleted file
    setDeletedFiles(prev => new Set([...prev, path]));
  };

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  useEffect(() => {
    // Initialize theme on mount
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);
  }, []);

  // Resize handlers for sidebar
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return;

      const newWidth = e.clientX;
      const minWidth = 250; // Static minimum width
      const maxWidth = 1000; // Static maximum width

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        // Reduce speed by using a smaller increment
        const currentWidth = sidebarWidth;
        const diff = newWidth - currentWidth;
        const speedFactor = 0.2; // Much slower resizing

        setSidebarWidth(currentWidth + diff * speedFactor);
      }
    },
    [isResizing, sidebarWidth]
  );

  // Resize handlers for explorer
  const handleExplorerMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    console.log("Explorer resize handle clicked");
    setIsExplorerResizing(true);
  };

  const handleExplorerMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isExplorerResizing) return;

      console.log(
        "Explorer resize moving, clientX:",
        e.clientX,
        "sidebarWidth:",
        sidebarWidth
      );

      // Calculate width directly from mouse position
      const newWidth = e.clientX - sidebarWidth;
      const minWidth = 150; // Reduced minimum width for explorer
      const maxWidth = 250; // Further reduced maximum width for explorer

      console.log(
        "Calculated newWidth:",
        newWidth,
        "minWidth:",
        minWidth,
        "maxWidth:",
        maxWidth
      );

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        // Set width directly without speed factor for more responsive resizing
        console.log("Setting explorer width to:", newWidth);
        setExplorerWidth(newWidth);
      }
    },
    [isExplorerResizing, sidebarWidth]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    setIsExplorerResizing(false);
  }, []);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    if (isExplorerResizing) {
      document.addEventListener("mousemove", handleExplorerMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handleExplorerMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isExplorerResizing, handleExplorerMouseMove, handleMouseUp]);

  return (
    <div
      className={`h-screen flex flex-col ${isDark ? "text-white" : "text-black"}`}
      style={{ backgroundColor: isDark ? "#0F1017" : "#F5F5F5" }}
    >
      {/* Top Header */}
      <header
        className="flex items-center justify-between px-4 py-2 z-30"
        style={{ backgroundColor: isDark ? "#0F1017" : "#F5F5F5" }}
      >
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
              <span
                className={`font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}
              >
                VibeCoding Platform
              </span>
            </div>
          </div>
          <div
            className={`flex items-center space-x-1 text-xs ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            <GitBranch className="h-3 w-3" />
            <span>main</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant={isOutputView ? "default" : "ghost"}
            size="sm"
            onClick={() => setIsOutputView(false)}
            className={isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"}
          >
            <Code className="h-4 w-4 mr-1" />
            Editor
          </Button>
          <Button
            variant={isOutputView ? "ghost" : "default"}
            size="sm"
            onClick={() => setIsOutputView(true)}
            className={isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"}
          >
            <Eye className="h-4 w-4 mr-1" />
            Output
          </Button>
          <div
            className="w-px h-6 mx-2"
            style={{ background: isDark ? "#23242d" : "#23242d" }}
          />
          <Button
            variant="ghost"
            size="sm"
            className={isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"}
          >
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
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className={isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"}
          >
            {isDark ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Chatbot */}
        <div
          style={{
            width: sidebarWidth,
            minWidth: 250,
            maxWidth: 1000,
          }}
        >
          <Chatbot isDark={isDark} />
        </div>

        {/* Resize Handle */}
        <div
          className="w-1 cursor-col-resize"
          style={{
            background: isResizing ? "#23242d" : "#23242d",
            cursor: "col-resize",
          }}
          onMouseDown={handleMouseDown}
        />

        {/* Right Side - File Explorer + Editor */}
        <div className="flex-1 flex overflow-hidden">
          {/* File Explorer */}
          <div
            style={{
              width: explorerWidth,
              minWidth: 150,
              maxWidth: 250,
            }}
          >
            <FileExplorer
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              fileTree={fileTree}
              onRenameFile={handleRenameFile}
              onAddFile={handleAddFile}
              onAddFolder={handleAddFolder}
              onDeleteFile={handleDeleteFile}
              expandedFolders={expandedFolders}
              onExpandedFoldersChange={setExpandedFolders}
            />
          </div>

          {/* Explorer Resize Handle */}
          <div
            className="w-1 cursor-col-resize"
            style={{
              background: isExplorerResizing ? "#23242d" : "#23242d",
              cursor: "col-resize",
            }}
            onMouseDown={handleExplorerMouseDown}
          />

          {/* Code Editor / Output */}
          <div className="flex-1">
            <CodeEditor
              selectedFile={selectedFile}
              isOutputView={isOutputView}
              onSaveFile={handleSaveFile}
              onFileSelect={handleFileSelect}
              onRenameFile={handleRenameFile}
              onFileDeleted={handleDeleteFile}
              deletedFiles={deletedFiles}
            />
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div
        className="flex items-center justify-between px-4 py-1 text-xs"
        style={{
          backgroundColor: isDark ? "#1A1C25" : undefined,
          borderTop: "none",
          color: isDark ? "#888" : undefined,
        }}
      >
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Connected</span>
          </span>
          <span>VibeCoding v1.0.0</span>
        </div>
        <div className="flex items-center space-x-4">
          <span>Ready</span>
          <span>{currentTime}</span>
        </div>
      </div>
    </div>
  );
};

export default Project;
