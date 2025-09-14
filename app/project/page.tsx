"use client";
import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  Suspense,
} from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/app/components/ui/popover";
import {
  Code,
  Eye,
  Play,
  Share,
  ArrowLeft,
  Settings,
  GitBranch,
  Moon,
  Sun,
  Loader2,
  MessageSquare,
  Sparkles,
  HelpCircle,
  RefreshCw,
  Square,
} from "lucide-react";
import RealtimeChat from "@/app/components/RealtimeChat";
import FileExplorer from "@/app/components/FileExplorer";
import CodeEditor from "@/app/components/CodeEditor";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUser } from "@/app/requests/query";
import {
  useProject,
  useProjectStatus,
  useListFiles,
  useReadFile,
  useWriteFile,
  useCreateFile,
  useDeleteFile,
  useRenameFile,
  useRestartProject,
  useStartDevServer,
  useStopDevServer,
  useDevServerStatus,
  useProjectUrls,
} from "@/app/hooks/useProject";
import { updateProject as updateProjectRequest } from "@/app/requests/mutations";

// File structure interface - matches what the components expect
interface FileNode {
  name: string;
  type: "file" | "folder";
  path?: string; // Optional to match component expectations
  language?: string;
  children?: FileNode[];
  content?: string;
  isLoading?: boolean;
}

const Project = () => {
  const searchParams = useSearchParams();
  const projectId = searchParams.get("id");

  // All hooks must be called at the top level, before any conditional returns
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [explorerWidth, setExplorerWidth] = useState(180);
  const [previewWidth, setPreviewWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const [isExplorerResizing, setIsExplorerResizing] = useState(false);
  const [isPreviewResizing, setIsPreviewResizing] = useState(false);
  const [activeMode, setActiveMode] = useState<"chat" | "editor">("chat");
  const [isDark, setIsDark] = useState(true);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(
    new Set()
  );
  const [deletedFiles, setDeletedFiles] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [previewKey, setPreviewKey] = useState(0); // For forcing iframe refresh
  const [isCreatingFile, setIsCreatingFile] = useState(false);
  const [isDeletingFile, setIsDeletingFile] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState("");

  // Simplified loading state only

  const ensureProtocol = useCallback((url: string | undefined | null) => {
    if (!url) return "";
    if (url.startsWith("//")) return `https:${url}`;
    const hasProtocol = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url);
    return hasProtocol ? url : `https://${url}`;
  }, []);

  const isMixedContentBlocked = useCallback((url: string) => {
    if (!url) return false;
    if (typeof window === "undefined") return false;
    const onHttps = window.location.protocol === "https:";
    const isHttp = /^http:\/\//i.test(url);
    return onHttps && isHttp;
  }, []);

  // API hooks
  const { data: projectData } = useProject(projectId || "", !!projectId);
  const { data: projectStatusData } = useProjectStatus(
    projectId || "",
    !!projectId && isLoading
  );

  console.log("projectData", projectData);
  const restartProjectMutation = useRestartProject();
  const queryClient = useQueryClient();
  const updateProjectMutation = useMutation({
    mutationFn: ({
      projectId,
      name,
      description,
      isPublic,
    }: {
      projectId: string;
      name?: string;
      description?: string;
      isPublic?: boolean;
    }) => updateProjectRequest(projectId, { name, description, isPublic }),
    onSuccess: () => {
      if (projectId) {
        queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      }
    },
  });
  const normalizedStatus = useMemo(() => {
    const s = projectStatusData?.data?.getProjectStatus?.status;
    return typeof s === "string" ? s.trim().toUpperCase() : undefined;
  }, [projectStatusData?.data?.getProjectStatus?.status]);
  const {
    data: filesData,
    isLoading: filesLoading,
    isError: filesIsError,
    error: filesError,
    refetch: refetchFiles,
  } = useListFiles(projectId || "", "", !!projectId && !isLoading);
  const { data: selectedFileData, isLoading: fileContentLoading } = useReadFile(
    projectId || "",
    selectedFilePath || "",
    !!projectId && !!selectedFilePath && !isLoading
  );

  const writeFileMutation = useWriteFile();
  const createFileMutation = useCreateFile();
  const deleteFileMutation = useDeleteFile();
  const renameFileMutation = useRenameFile();
  const startDevServerMutation = useStartDevServer();
  const stopDevServerMutation = useStopDevServer();
  const { data: devServerStatusData, refetch: refetchDevServerStatus } =
    useDevServerStatus(projectId || "", !!projectId);
  const isDevRunning = devServerStatusData?.data?.getDevServerStatus?.isRunning;
  const { data: projectUrlsData } = useProjectUrls(projectId || "", !!projectId);

  // Explorer polling state when container is not yet accessible
  const [explorerPolling, setExplorerPolling] = useState(false);
  const explorerPollingRef = useRef<number | null>(null);

  // Get user data for authentication
  const { data: userResponse, isLoading: userLoading } = useQuery({
    queryKey: ["user"],
    queryFn: getUser,
    retry: false,
  });

  const user = userResponse?.data?.me;

  // Helper functions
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

  // (removed unused current time ticker)

  // Initialize theme on mount (force dark by default)
  useEffect(() => {
    document.documentElement.classList.add("dark");
    setIsDark(true);
  }, []);

  // When status becomes RUNNING, stop loading
  useEffect(() => {
    if (normalizedStatus === "RUNNING") {
      setIsLoading(false);
    }
  }, [normalizedStatus]);

  // Update file tree when files data changes
  useEffect(() => {
    if (filesData?.data?.listFiles) {
      const files = filesData.data.listFiles;
      // Use backend data directly since it matches our FileNode structure
      setFileTree(files);
    }
  }, [filesData]);

  // Start polling if container not accessible; stop when it is
  useEffect(() => {
    const errorMessage = (filesError as Error | undefined)?.message;
    const shouldPoll =
      !!projectId && errorMessage === "Container not accessible";

    if (shouldPoll && !explorerPolling) {
      setExplorerPolling(true);
      // Kick an immediate refetch and then every 5s
      void refetchFiles();
      explorerPollingRef.current = window.setInterval(() => {
        void refetchFiles();
      }, 5000);
    }

    // Cleanup when leaving error state or unmount
    if (!shouldPoll && explorerPolling) {
      setExplorerPolling(false);
      if (explorerPollingRef.current) {
        clearInterval(explorerPollingRef.current);
        explorerPollingRef.current = null;
      }
    }

    return () => {
      if (explorerPollingRef.current) {
        clearInterval(explorerPollingRef.current);
        explorerPollingRef.current = null;
      }
    };
  }, [projectId, filesIsError, filesError, refetchFiles, explorerPolling]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!userLoading && !user) {
      window.location.href = "/login";
    }
  }, [user, userLoading]);

  // Clear deleted files after processing
  useEffect(() => {
    if (deletedFiles.size > 0) {
      const timer = setTimeout(() => {
        setDeletedFiles(new Set());
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [deletedFiles]);

  const selectedFile = selectedFilePath
    ? findFileNode(fileTree, selectedFilePath)
    : null;

  // Create file object with content for CodeEditor
  const getFileWithContent = useMemo(() => {
    console.log("getFileWithContent called:", {
      hasSelectedFile: !!selectedFile,
      hasFileData: !!selectedFileData?.data?.readFile,
      selectedFilePath,
      fileContentLoading,
      selectedFileDataPath: selectedFileData?.data?.readFile
        ? "has content"
        : "no content",
    });

    // Only return content if it matches the currently selected file path
    // This prevents returning stale content from previous file selections
    const isContentForCurrentFile =
      selectedFileData?.data?.readFile &&
      selectedFile?.path === selectedFilePath;

    // If we have a selected file but no content yet, return the file with loading state
    if (selectedFile && !isContentForCurrentFile) {
      console.log("getFileWithContent returning file with loading state");
      return {
        name: selectedFile.name,
        path: selectedFile.path,
        type: selectedFile.type,
        children: selectedFile.children || [],
        language: selectedFile.language || "",
        content: "", // Empty content while loading
        isLoading: true,
      };
    }

    // If we have both file and content for the correct file, return the complete file
    if (selectedFile && isContentForCurrentFile) {
      const fileWithContent = {
        name: selectedFile.name,
        path: selectedFile.path,
        type: selectedFile.type,
        children: selectedFile.children || [],
        language: selectedFile.language || "",
        content: selectedFileData.data.readFile,
        isLoading: false,
      };

      console.log("getFileWithContent returning complete file:", {
        name: fileWithContent.name,
        path: fileWithContent.path,
        contentLength: fileWithContent.content.length,
        isContentForCorrectFile: true,
      });

      return fileWithContent;
    }

    console.log("getFileWithContent returning null");
    return null;
  }, [
    selectedFile,
    selectedFileData?.data?.readFile,
    selectedFilePath,
    fileContentLoading,
  ]);

  const handleFileSelect = (file: FileNode | null) => {
    console.log("handleFileSelect called:", {
      file: file ? { name: file.name, path: file.path, type: file.type } : null,
      currentSelectedFilePath: selectedFilePath,
      fileTreeLength: fileTree.length,
    });

    if (!file) {
      console.log("Clearing selected file");
      setSelectedFilePath(null);
      return;
    }

    // First try to find the file by path if available
    let targetPath = file.path;

    if (!targetPath) {
      // If no path, try to find by name in the file tree
      const foundFile = findFileNodeByName(fileTree, file.name);
      if (foundFile && foundFile.path) {
        targetPath = foundFile.path;
        console.log("Found file by name:", {
          name: file.name,
          path: targetPath,
        });
      } else {
        // Fallback to using the name as path
        targetPath = file.name;
        console.log("Using name as path:", targetPath);
      }
    }

    // Only update if the path is actually different
    if (targetPath !== selectedFilePath) {
      console.log("Setting new selected file path:", {
        from: selectedFilePath,
        to: targetPath,
      });

      setSelectedFilePath(targetPath);
    } else {
      console.log("File path unchanged, skipping update");
    }
  };

  const handleSaveFile = async (path: string, newContent: string) => {
    if (!projectId) {
      console.error("No project ID available for saving file");
      return;
    }

    // Validate content before sending
    if (!newContent || newContent.trim() === "") {
      console.error("Cannot save empty content for file:", path);
      return;
    }

    try {
      console.log(`Saving file: ${path}`, {
        projectId,
        filePath: path,
        contentLength: newContent.length,
        contentPreview:
          newContent.substring(0, 100) + (newContent.length > 100 ? "..." : ""),
        isContentEmpty: !newContent || newContent.trim() === "",
        contentType: typeof newContent,
      });

      const result = await writeFileMutation.mutateAsync({
        projectId,
        filePath: path,
        content: newContent,
      });

      console.log(`File saved successfully: ${path}`, result);

      // Update file tree
      setFileTree(prev => updateFileContent(prev, path, newContent));
    } catch (error) {
      console.error("Failed to save file:", error);
      // You could add a toast notification here for better UX
      // For now, let's show a more detailed error
      if (error instanceof Error) {
        console.error("Error details:", error.message);
      }

      // Log the actual request that was sent
      console.error("Request details:", {
        projectId,
        filePath: path,
        contentLength: newContent?.length,
        contentPreview: newContent?.substring(0, 50),
      });
    }
  };

  const handleRenameFile = async (oldPath: string, newName: string) => {
    if (!projectId) return;

    console.log(`Renaming ${oldPath} to ${newName}`);

    try {
      // Calculate the new path
      const oldPathParts = oldPath.split("/");
      // const oldName = oldPathParts[oldPathParts.length - 1];
      const parentPath = oldPathParts.slice(0, -1).join("/");
      const newPath = parentPath ? `${parentPath}/${newName}` : newName;

      // Call the backend API
      await renameFileMutation.mutateAsync({
        projectId,
        oldPath,
        newPath,
      });

      // Update the local file tree
      const updateNodeInTree = (nodes: FileNode[]): FileNode[] => {
        return nodes.map(node => {
          if (node.path === oldPath) {
            return {
              ...node,
              name: newName,
              path: newPath,
            };
          }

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

      // Update selected file path if it was the renamed file
      if (selectedFilePath === oldPath) {
        setSelectedFilePath(newPath);
      }
    } catch (error) {
      console.error("Failed to rename file:", error);
    }
  };

  const handleAddFile = async (parentPath: string, fileName: string) => {
    if (!projectId) return;

    console.log(`Adding file ${fileName} to ${parentPath}`);

    setIsCreatingFile(true);

    try {
      const newExpandedFolders = new Set(expandedFolders);
      newExpandedFolders.add(parentPath);
      setExpandedFolders(newExpandedFolders);

      const newFilePath = `${parentPath}/${fileName}`;
      await createFileMutation.mutateAsync({
        projectId,
        filePath: newFilePath,
        isDirectory: false,
      });

      const newFile: FileNode = {
        name: fileName,
        type: "file",
        path: newFilePath,
        language: "javascript",
        content: "", // Don't set placeholder content, let it be loaded from backend
      };

      setFileTree(prevTree => {
        const addFileToTree = (nodes: FileNode[]): FileNode[] => {
          return nodes.map(node => {
            if (node.path === parentPath && node.type === "folder") {
              return {
                ...node,
                children: [...(node.children || []), newFile],
              };
            }

            if (node.children) {
              return {
                ...node,
                children: addFileToTree(node.children),
              };
            }

            return node;
          });
        };

        return addFileToTree(prevTree);
      });
    } catch (error) {
      console.error("Failed to create file:", error);
    } finally {
      setIsCreatingFile(false);
    }
  };

  const handleAddFolder = async (parentPath: string, folderName: string) => {
    if (!projectId) return;

    console.log(`Adding folder ${folderName} to ${parentPath}`);

    setIsCreatingFile(true);

    try {
      const newExpandedFolders = new Set(expandedFolders);
      newExpandedFolders.add(parentPath);
      setExpandedFolders(newExpandedFolders);

      const newFolderPath = `${parentPath}/${folderName}`;
      await createFileMutation.mutateAsync({
        projectId,
        filePath: newFolderPath,
        isDirectory: true,
      });

      const newFolder: FileNode = {
        name: folderName,
        type: "folder",
        path: newFolderPath,
        children: [],
      };

      setFileTree(prevTree => {
        const addFolderToTree = (nodes: FileNode[]): FileNode[] => {
          return nodes.map(node => {
            if (node.path === parentPath && node.type === "folder") {
              return {
                ...node,
                children: [...(node.children || []), newFolder],
              };
            }

            if (node.children) {
              return {
                ...node,
                children: addFolderToTree(node.children),
              };
            }

            return node;
          });
        };

        return addFolderToTree(prevTree);
      });
    } catch (error) {
      console.error("Failed to create folder:", error);
    } finally {
      setIsCreatingFile(false);
    }
  };

  const handleDeleteFile = async (path: string) => {
    if (!projectId) return;

    console.log(`Deleting file/folder: ${path}`);

    setIsDeletingFile(true);

    try {
      await deleteFileMutation.mutateAsync({
        projectId,
        filePath: path,
      });

      setFileTree(prevTree => {
        const deleteFromTree = (nodes: FileNode[]): FileNode[] => {
          return nodes.filter(node => {
            if (node.path === path) {
              return false;
            }
            if (node.children) {
              node.children = deleteFromTree(node.children);
            }
            return true;
          });
        };

        return deleteFromTree(prevTree);
      });

      setDeletedFiles(prev => new Set([...prev, path]));
    } catch (error) {
      console.error("Failed to delete file:", error);
    } finally {
      setIsDeletingFile(false);
    }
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

  const refreshPreview = () => {
    setPreviewKey(prev => prev + 1);
  };

  // Resize handlers for sidebar
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return;

      const newWidth = e.clientX;
      const minWidth = 250;
      const maxWidth = 1000;

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        setSidebarWidth(newWidth);
      }
    },
    [isResizing]
  );

  // Resize handlers for explorer
  const handleExplorerMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExplorerResizing(true);
  };

  const handleExplorerMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isExplorerResizing) return;

      const newWidth = e.clientX - sidebarWidth;
      const minWidth = 150;
      const maxWidth = 250;

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        setExplorerWidth(newWidth);
      }
    },
    [isExplorerResizing, sidebarWidth]
  );

  // Preview resize handlers
  const handlePreviewMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsPreviewResizing(true);
  };

  const handlePreviewMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isPreviewResizing) return;

      const newWidth = window.innerWidth - e.clientX;
      const minWidth = 300;
      const maxWidth = 800;

      if (newWidth >= minWidth && newWidth <= maxWidth) {
        setPreviewWidth(newWidth);
      }
    },
    [isPreviewResizing]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    setIsExplorerResizing(false);
    setIsPreviewResizing(false);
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

  useEffect(() => {
    if (isPreviewResizing) {
      document.addEventListener("mousemove", handlePreviewMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      return () => {
        document.removeEventListener("mousemove", handlePreviewMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isPreviewResizing, handlePreviewMouseMove, handleMouseUp]);

  // Sidebar Component
  const Sidebar = () => (
    <div
      className={`h-full w-16 flex flex-col items-center py-4 ${isDark ? "bg-gray-900 border-r border-gray-700" : "bg-white border-r border-gray-200"}`}
    >
      {/* AI Chat Toggle */}
      <button
        onClick={() => setActiveMode("chat")}
        className={`w-10 h-10 rounded-lg mb-4 flex items-center justify-center transition-all duration-200 ${
          activeMode === "chat"
            ? "bg-lovable-purple text-white"
            : isDark
              ? "text-gray-400 hover:text-white hover:bg-gray-800"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        }`}
        title="AI Chat"
      >
        <MessageSquare className="h-5 w-5" />
      </button>

      {/* Code Editor Toggle */}
      <button
        onClick={() => setActiveMode("editor")}
        className={`w-10 h-10 rounded-lg mb-4 flex items-center justify-center transition-all duration-200 ${
          activeMode === "editor"
            ? "bg-lovable-purple text-white"
            : isDark
              ? "text-gray-400 hover:text-white hover:bg-gray-800"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        }`}
        title="Code Editor"
      >
        <Code className="h-5 w-5" />
      </button>

      {/* Divider */}
      <div
        className={`w-8 h-px mb-4 ${isDark ? "bg-gray-700" : "bg-gray-300"}`}
      />

      {/* AI Features */}
      <button
        className={`w-10 h-10 rounded-lg mb-2 flex items-center justify-center transition-all duration-200 ${
          isDark
            ? "text-gray-400 hover:text-white hover:bg-gray-800"
            : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        }`}
        title="AI Features"
      >
        <Sparkles className="h-5 w-5" />
      </button>

      {/* Help */}
      <button
        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${
          isDark
            ? "text-gray-400 hover:text-white hover:bg-gray-800"
            : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        }`}
        title="Help"
      >
        <HelpCircle className="h-5 w-5" />
      </button>
    </div>
  );

  // Wake Up Screen Component
  const WakeUpScreen = () => (
    <div
      className={`h-screen flex flex-col items-center justify-center ${isDark ? "text-white" : "text-black"}`}
      style={{ backgroundColor: isDark ? "#0F1017" : "#F5F5F5" }}
    >
      <div className="text-center mb-8">
        <Image
          src="/logo.png"
          alt="Logo"
          width={64}
          height={64}
          className="rounded-xl mb-6 mx-auto"
        />
        <h1 className="text-2xl font-bold mb-2">Assistant is asleep</h1>
        <p className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}>
          Wake up the assistant to start your environment.
        </p>
      </div>
      <Button
        onClick={() => projectId && restartProjectMutation.mutate(projectId)}
        disabled={restartProjectMutation.isPending}
        className="relative overflow-hidden text-white bg-gradient-to-r from-lovable-purple via-lovable-pink to-lovable-blue hover:from-lovable-purple hover:via-lovable-pink hover:to-lovable-blue shadow-[0_0_30px_rgba(140,69,255,0.45)] hover:shadow-[0_0_50px_rgba(140,69,255,0.7)] ring-2 ring-purple-500/40 hover:ring-purple-400/60 transition-all duration-200 rounded-xl px-5 py-2 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {restartProjectMutation.isPending ? (
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
        ) : (
          <Play className="h-4 w-4 mr-2 text-white" />
        )}
        Wake Up Assistant
      </Button>
    </div>
  );

  // Loading Screen Component (simplified)
  const LoadingScreen = () => (
    <div
      className={`h-screen flex flex-col items-center justify-center ${isDark ? "text-white" : "text-black"}`}
      style={{ backgroundColor: isDark ? "#0F1017" : "#F5F5F5" }}
    >
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-lovable-purple mx-auto mb-4" />
        <h1 className="text-2xl font-bold">Initialising environment…</h1>
      </div>
    </div>
  );

  // Show loading while checking authentication
  if (userLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-4" />
          <p className="text-white">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if user is not authenticated (will redirect)
  if (!user) {
    return null;
  }

  // If STOPPED, show wake-up screen (no loading UI)
  if (normalizedStatus === "STOPPED") {
    return <WakeUpScreen />;
  }

  // Show loading if no project ID or still loading
  if (!projectId || isLoading) {
    return <LoadingScreen />;
  }

  return (
    <>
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
                <Image
                  src="/logo.png"
                  alt="Logo"
                  width={24}
                  height={24}
                  className="rounded-full"
                />
              </div>
              <div className="flex items-center gap-2">
                {isEditingName ? (
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && projectId) {
                        updateProjectMutation.mutate({
                          projectId,
                          name: editName,
                        });
                        setIsEditingName(false);
                      } else if (e.key === "Escape") {
                        setIsEditingName(false);
                      }
                    }}
                    onBlur={() => setIsEditingName(false)}
                    className={`bg-transparent border-b border-gray-600 focus:outline-none focus:border-purple-400 text-sm ${isDark ? "text-gray-200" : "text-gray-800"}`}
                    autoFocus
                  />
                ) : (
                  <span
                    className={`font-semibold ${isDark ? "text-gray-200" : "text-gray-800"}`}
                  >
                    {projectData?.data?.getProject?.name || "Untitled Project"}
                  </span>
                )}
                <button
                  className={`p-1 rounded hover:bg-gray-800 ${isDark ? "text-gray-400 hover:text-white" : "text-gray-600 hover:text-gray-900"}`}
                  title="Edit project name"
                  onClick={() => {
                    setEditName(projectData?.data?.getProject?.name || "");
                    setIsEditingName(true);
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-4 h-4"
                  >
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-9 9A2 2 0 016.05 16H4a1 1 0 01-1-1v-2.05a2 2 0 01.586-1.414l9-9z" />
                    <path d="M15 7l-2-2" />
                  </svg>
                </button>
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
            {/* Credit Balance */}
            {user?.creditBalance !== undefined && (
              <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border ${
                isDark 
                  ? "bg-gray-800/50 border-gray-700 hover:bg-gray-800/70" 
                  : "bg-gray-100/50 border-gray-200 hover:bg-gray-100/70"
              } transition-colors duration-200`}>
                <div className="flex items-center space-x-1.5">
                  <div className="w-2 h-2 bg-gradient-to-r from-lovable-purple to-lovable-pink rounded-full"></div>
                  <div className={`text-xs font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}>
                    Credits
                  </div>
                </div>
                <div className={`text-sm font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                  {user.creditBalance.toFixed(1)}
                </div>
              </div>
            )}
            <div
              className="w-px h-6 mx-2"
              style={{ background: isDark ? "#23242d" : "#23242d" }}
            />
            {isDevRunning ? (
              <Button
                size="sm"
                onClick={() => {
                  if (projectId)
                    stopDevServerMutation.mutate(projectId, {
                      onSettled: () => {
                        refetchDevServerStatus();
                      },
                    });
                }}
                disabled={stopDevServerMutation.isPending}
                className="text-white bg-gradient-to-r from-rose-600 to-rose-500 hover:opacity-90"
              >
                {stopDevServerMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Square className="h-4 w-4 mr-1" />
                )}
                Stop
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  if (projectId)
                    startDevServerMutation.mutate(projectId, {
                      onSettled: () => {
                        refetchDevServerStatus();
                      },
                    });
                }}
                disabled={
                  startDevServerMutation.isPending ||
                  !projectData?.data?.getProject?.previewUrl
                }
                className="text-white bg-gradient-to-r from-green-600 to-green-500 hover:opacity-90"
              >
                {startDevServerMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-1" />
                )}
                Run
              </Button>
            )}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-lovable-purple to-lovable-blue text-white hover:opacity-90"
                >
                  <Share className="h-4 w-4 mr-1" />
                  Publish
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className={`${isDark ? "bg-gray-900 border-gray-700 text-gray-200" : "bg-white border-gray-200 text-gray-800"} w-80`}> 
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Development</span>
                    {projectUrlsData?.data?.getProjectUrls?.development ? (
                      <a
                        href={ensureProtocol(projectUrlsData?.data?.getProjectUrls?.development)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-purple-400 hover:text-purple-300 underline"
                      >
                        Open
                      </a>
                    ) : (
                      <span className="text-xs text-gray-500">Not available</span>
                    )}
                  </div>
                  {projectUrlsData?.data?.getProjectUrls?.development && (
                    <div className={`text-xs break-all rounded p-2 ${isDark ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"}`}>
                      {ensureProtocol(projectUrlsData?.data?.getProjectUrls?.development)}
                    </div>
                  )}
                  <div className={`h-px ${isDark ? "bg-gray-700" : "bg-gray-200"}`} />
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Production</span>
                    {projectUrlsData?.data?.getProjectUrls?.production ? (
                      <a
                        href={ensureProtocol(projectUrlsData?.data?.getProjectUrls?.production)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-purple-400 hover:text-purple-300 underline"
                      >
                        Open
                      </a>
                    ) : (
                      <span className="text-xs text-gray-500">Not available</span>
                    )}
                  </div>
                  {projectUrlsData?.data?.getProjectUrls?.production && (
                    <div className={`text-xs break-all rounded p-2 ${isDark ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"}`}>
                      {ensureProtocol(projectUrlsData?.data?.getProjectUrls?.production)}
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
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
          {/* Left Sidebar */}
          <Sidebar />

          {/* Content Area */}
          <div className="flex-1 flex overflow-hidden">
            {/* Chat Mode */}
            {activeMode === "chat" && (
              <>
                {/* Chat Interface */}
                <div
                  style={{
                    width: sidebarWidth,
                    minWidth: 250,
                    maxWidth: 1000,
                    transition: isResizing ? 'none' : 'width 0.1s ease-out',
                  }}
                >
                  <RealtimeChat
                    projectId={projectId || ""}
                    isDark={isDark}
                    isInputDisabled={
                      (projectData?.data?.getProject?.buildStatus || "")
                        .toLowerCase() === "building" ||
                      devServerStatusData?.data?.getDevServerStatus?.isRunning === false
                    }
                  />
                </div>

                {/* Chat Resize Handle */}
                <div
                  className="w-1 cursor-col-resize"
                  style={{
                    background: isResizing ? "#23242d" : "#23242d",
                    cursor: "col-resize",
                  }}
                  onMouseDown={handleMouseDown}
                />

                {/* Preview Window - Chat Mode (Fixed Width) */}
                <div
                  style={{
                    flex: 1,
                    minWidth: 300,
                  }}
                >
                  <div
                    className={`h-full flex flex-col ${isDark ? "bg-gray-900" : "bg-white"}`}
                  >
                    <div
                      className={`flex items-center justify-between p-2 border-b ${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"}`}
                    >
                      <div className="flex items-center space-x-2">
                        <Eye
                          className={`h-4 w-4 ${isDark ? "text-gray-400" : "text-gray-600"}`}
                        />
                        <span
                          className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}
                        >
                          Live Preview
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={refreshPreview}
                          title="Refresh Preview"
                          className={
                            isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"
                          }
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        {projectData?.data?.getProject?.previewUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const raw = projectData?.data?.getProject
                                ?.previewUrl as string;
                              if (raw)
                                window.open(
                                  raw,
                                  "_blank",
                                  "noopener,noreferrer"
                                );
                            }}
                            className={
                              isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"
                            }
                            title="Open in new tab"
                          >
                            Open in new tab
                          </Button>
                        )}
                      </div>
                    </div>

                    <div
                      className={`flex-1 border m-2 rounded ${isDark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
                    >
                      {projectData?.data?.getProject?.previewUrl ? (
                        (() => {
                          const raw = projectData?.data?.getProject
                            ?.previewUrl as string;
                          if (isMixedContentBlocked(raw)) {
                            return (
                              <div className="flex items-center justify-center h-full">
                                <div className="text-center px-4">
                                  <Eye
                                    className={`h-12 w-12 mx-auto mb-4 ${isDark ? "text-gray-400" : "text-gray-600"}`}
                                  />
                                  <p
                                    className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-800"}`}
                                  >
                                    Preview blocked due to mixed content
                                  </p>
                                  <p
                                    className={`text-sm ${isDark ? "text-gray-500" : "text-gray-600"}`}
                                  >
                                    This preview is HTTP and cannot be embedded
                                    on an HTTPS page.
                                  </p>
                                  <div className="mt-3">
                                    <a
                                      href={raw}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-sm text-purple-400 hover:text-purple-300 underline"
                                    >
                                      Open preview in new tab
                                    </a>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return (
                            <iframe
                              key={previewKey}
                              src={ensureProtocol(raw)}
                              className="w-full h-full rounded"
                              title="Live Preview"
                              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
                              allow="clipboard-read; clipboard-write; fullscreen; geolocation; microphone; camera; autoplay"
                              referrerPolicy="no-referrer"
                            />
                          );
                        })()
                      ) : (
                        <>
                          <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                              <div className="relative w-16 h-16 mx-auto mb-6">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-lovable-purple to-lovable-blue opacity-30 blur-lg animate-pulse" />
                                <Loader2 className="h-16 w-16 text-lovable-purple animate-spin mx-auto" />
                              </div>
                              <p
                                className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-800"}`}
                              >
                                Building your project…
                              </p>
                              <p
                                className={`text-sm ${isDark ? "text-gray-500" : "text-gray-600"}`}
                              >
                                Preparing preview environment
                              </p>
                              <div className="w-64 mx-auto mt-4">
                                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                  <div className="w-1/3 h-full bg-gradient-to-r from-lovable-purple to-lovable-blue animate-pulse rounded-full" />
                                </div>
                              </div>
                              <div className="mt-3 flex items-center justify-center space-x-2">
                                <span className="w-2 h-2 bg-lovable-purple rounded-full animate-bounce" />
                                <span
                                  className="w-2 h-2 bg-lovable-pink rounded-full animate-bounce"
                                  style={{ animationDelay: "0.1s" }}
                                />
                                <span
                                  className="w-2 h-2 bg-lovable-blue rounded-full animate-bounce"
                                  style={{ animationDelay: "0.2s" }}
                                />
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Editor Mode */}
            {activeMode === "editor" && (
              <>
                {/* File Explorer */}
                <div
                  style={{
                    width: explorerWidth,
                    minWidth: 150,
                    maxWidth: 250,
                    transition: isExplorerResizing ? 'none' : 'width 0.1s ease-out',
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
                    isLoading={
                      explorerPolling ||
                      filesLoading ||
                      isCreatingFile ||
                      isDeletingFile
                    }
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

                {/* Code Editor */}
                <div 
                  className="flex-1"
                  style={{
                    transition: (isExplorerResizing || isPreviewResizing) ? 'none' : 'all 0.1s ease-out',
                  }}
                >
                  <CodeEditor
                    selectedFile={getFileWithContent}
                    onSaveFile={handleSaveFile}
                    onFileSelect={handleFileSelect}
                    onRenameFile={handleRenameFile}
                    onFileDeleted={handleDeleteFile}
                    deletedFiles={deletedFiles}
                  />
                </div>

                {/* Preview Resize Handle - Only in Editor Mode */}
                <div
                  className="w-1 cursor-col-resize"
                  style={{
                    background: isPreviewResizing ? "#23242d" : "#23242d",
                    cursor: "col-resize",
                  }}
                  onMouseDown={handlePreviewMouseDown}
                />

                {/* Preview Window - Editor Mode (Resizable) */}
                <div
                  style={{
                    width: previewWidth,
                    minWidth: 300,
                    maxWidth: 800,
                    transition: isPreviewResizing ? 'none' : 'width 0.1s ease-out',
                  }}
                >
                  <div
                    className={`h-full flex flex-col ${isDark ? "bg-gray-900" : "bg-white"}`}
                  >
                    <div
                      className={`flex items-center justify-between p-2 border-b ${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"}`}
                    >
                      <div className="flex items-center space-x-2">
                        <Eye
                          className={`h-4 w-4 ${isDark ? "text-gray-400" : "text-gray-600"}`}
                        />
                        <span
                          className={`text-sm font-medium ${isDark ? "text-gray-200" : "text-gray-800"}`}
                        >
                          Live Preview
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={refreshPreview}
                          title="Refresh Preview"
                          className={
                            isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"
                          }
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                        {projectData?.data?.getProject?.previewUrl && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const raw = projectData?.data?.getProject
                                ?.previewUrl as string;
                              if (raw)
                                window.open(
                                  raw,
                                  "_blank",
                                  "noopener,noreferrer"
                                );
                            }}
                            className={
                              isDark ? "hover:bg-gray-700" : "hover:bg-gray-200"
                            }
                            title="Open in new tab"
                          >
                            Open in new tab
                          </Button>
                        )}
                      </div>
                    </div>

                    <div
                      className={`flex-1 border m-2 rounded ${isDark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
                    >
                      {projectData?.data?.getProject?.previewUrl ? (
                        (() => {
                          const raw = projectData?.data?.getProject
                            ?.previewUrl as string;
                          if (isMixedContentBlocked(raw)) {
                            return (
                              <div className="flex items-center justify-center h-full">
                                <div className="text-center px-4">
                                  <Eye
                                    className={`h-12 w-12 mx-auto mb-4 ${isDark ? "text-gray-400" : "text-gray-600"}`}
                                  />
                                  <p
                                    className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-800"}`}
                                  >
                                    Preview blocked due to mixed content
                                  </p>
                                  <p
                                    className={`text-sm ${isDark ? "text-gray-500" : "text-gray-600"}`}
                                  >
                                    This preview is HTTP and cannot be embedded
                                    on an HTTPS page.
                                  </p>
                                  <div className="mt-3">
                                    <a
                                      href={raw}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-sm text-purple-400 hover:text-purple-300 underline"
                                    >
                                      Open preview in new tab
                                    </a>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                          return (
                            <iframe
                              key={previewKey}
                              src={ensureProtocol(raw)}
                              className="w-full h-full rounded"
                              title="Live Preview"
                              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
                              allow="clipboard-read; clipboard-write; fullscreen; geolocation; microphone; camera; autoplay"
                              referrerPolicy="no-referrer"
                            />
                          );
                        })()
                      ) : (
                        <>
                          <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                              <div className="relative w-16 h-16 mx-auto mb-6">
                                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-lovable-purple to-lovable-blue opacity-30 blur-lg animate-pulse" />
                                <Loader2 className="h-16 w-16 text-lovable-purple animate-spin mx-auto" />
                              </div>
                              <p
                                className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-800"}`}
                              >
                                Building your project…
                              </p>
                              <p
                                className={`text-sm ${isDark ? "text-gray-500" : "text-gray-600"}`}
                              >
                                Preparing preview environment
                              </p>
                              <div className="w-64 mx-auto mt-4">
                                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                  <div className="w-1/3 h-full bg-gradient-to-r from-lovable-purple to-lovable-blue animate-pulse rounded-full" />
                                </div>
                              </div>
                              <div className="mt-3 flex items-center justify-center space-x-2">
                                <span className="w-2 h-2 bg-lovable-purple rounded-full animate-bounce" />
                                <span
                                  className="w-2 h-2 bg-lovable-pink rounded-full animate-bounce"
                                  style={{ animationDelay: "0.1s" }}
                                />
                                <span
                                  className="w-2 h-2 bg-lovable-blue rounded-full animate-bounce"
                                  style={{ animationDelay: "0.2s" }}
                                />
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const ProjectPage = () => (
  <Suspense
    fallback={
      <div className="h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-500 mx-auto mb-4" />
          <p className="text-white">Loading project…</p>
        </div>
      </div>
    }
  >
    <Project />
  </Suspense>
);

export default ProjectPage;
