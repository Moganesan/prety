import { useState, useEffect, useRef } from "react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  Code,
  Eye,
  X,
  Save,
  Copy,
  MoreHorizontal,
  Settings,
  FileText,
} from "lucide-react";

interface FileNode {
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  content?: string;
  language?: string;
}

interface Tab {
  id: string;
  name: string;
  content: string;
  language: string;
  isDirty: boolean;
  originalContent: string;
}

interface CodeEditorProps {
  selectedFile: FileNode | null;
  isOutputView: boolean;
}

const CodeEditor = ({ selectedFile, isOutputView }: CodeEditorProps) => {
  const [openTabs, setOpenTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Get language from file extension
  const getLanguageFromFileName = (fileName: string): string => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    switch (extension) {
      case "tsx":
      case "ts":
        return "typescript";
      case "jsx":
      case "js":
        return "javascript";
      case "html":
        return "html";
      case "css":
        return "css";
      case "json":
        return "json";
      case "md":
        return "markdown";
      case "py":
        return "python";
      case "java":
        return "java";
      case "cpp":
      case "cc":
        return "cpp";
      case "c":
        return "c";
      default:
        return "text";
    }
  };

  // Get language color for tab icons
  const getLanguageColor = (language: string) => {
    switch (language) {
      case "typescript":
        return "text-blue-500";
      case "javascript":
        return "text-yellow-500";
      case "html":
        return "text-orange-500";
      case "css":
        return "text-purple-500";
      case "json":
        return "text-green-500";
      case "markdown":
        return "text-gray-500";
      case "python":
        return "text-blue-600";
      case "java":
        return "text-red-500";
      case "cpp":
      case "c":
        return "text-blue-700";
      default:
        return "text-gray-500";
    }
  };

  // Open a new tab when a file is selected
  useEffect(() => {
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.name;
      const existingTab = openTabs.find((tab) => tab.id === tabId);

      if (!existingTab) {
        const language = getLanguageFromFileName(selectedFile.name);
        const content =
          selectedFile.content ||
          `// ${selectedFile.name}\n// Start editing here...`;

        const newTab: Tab = {
          id: tabId,
          name: selectedFile.name,
          content: content,
          language: language,
          isDirty: false,
          originalContent: content,
        };

        setOpenTabs((prev) => [...prev, newTab]);
        setActiveTabId(tabId);
      } else {
        setActiveTabId(tabId);
      }
    }
  }, [selectedFile]);

  // Close a tab
  const closeTab = (tabId: string) => {
    const newTabs = openTabs.filter((tab) => tab.id !== tabId);
    setOpenTabs(newTabs);

    if (activeTabId === tabId) {
      if (newTabs.length > 0) {
        setActiveTabId(newTabs[0].id);
      } else {
        setActiveTabId(null);
      }
    }
  };

  // Update tab content
  const updateTabContent = (tabId: string, newContent: string) => {
    setOpenTabs((prev) =>
      prev.map((tab) => {
        if (tab.id === tabId) {
          return {
            ...tab,
            content: newContent,
            isDirty: newContent !== tab.originalContent,
          };
        }
        return tab;
      })
    );
  };

  // Save current tab
  const saveCurrentTab = () => {
    if (activeTabId) {
      const activeTab = openTabs.find((tab) => tab.id === activeTabId);
      if (activeTab) {
        setOpenTabs((prev) =>
          prev.map((tab) => {
            if (tab.id === activeTabId) {
              return {
                ...tab,
                isDirty: false,
                originalContent: tab.content,
              };
            }
            return tab;
          })
        );
      }
    }
  };

  // Copy current tab content
  const copyCurrentTabContent = () => {
    if (activeTabId) {
      const activeTab = openTabs.find((tab) => tab.id === activeTabId);
      if (activeTab) {
        navigator.clipboard.writeText(activeTab.content);
      }
    }
  };

  // Handle textarea changes
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (activeTabId) {
      updateTabContent(activeTabId, e.target.value);

      // Update cursor position
      const textarea = e.target;
      const cursorPos = textarea.selectionStart;
      const textBeforeCursor = textarea.value.substring(0, cursorPos);
      const lines = textBeforeCursor.split("\n");
      const line = lines.length;
      const column = lines[lines.length - 1].length + 1;

      setCursorPosition({ line, column });
    }
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case "s":
          e.preventDefault();
          saveCurrentTab();
          break;
        case "c":
          e.preventDefault();
          copyCurrentTabContent();
          break;
      }
    }
  };

  // Focus textarea when tab changes
  useEffect(() => {
    if (activeTabId && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [activeTabId]);

  // Get current active tab
  const activeTab = openTabs.find((tab) => tab.id === activeTabId);

  if (isOutputView) {
    return (
      <div className="h-full bg-background flex flex-col">
        <div className="flex items-center justify-between p-2 border-b border-border bg-muted/30">
          <div className="flex items-center space-x-2">
            <Eye className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Output Preview</span>
          </div>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 bg-white dark:bg-gray-900 border border-border m-2 rounded">
          <iframe
            src="/"
            className="w-full h-full rounded"
            title="App Preview"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-background flex flex-col">
      {/* Tab Bar */}
      <div className="flex items-center bg-muted/30 border-b border-border min-h-[40px]">
        <div className="flex items-center flex-1 overflow-x-auto">
          {openTabs.map((tab) => (
            <div
              key={tab.id}
              className={`flex items-center space-x-2 px-3 py-2 text-sm border-r border-border cursor-pointer hover:bg-muted/50 ${
                activeTabId === tab.id
                  ? "bg-background text-foreground"
                  : "text-muted-foreground"
              }`}
              onClick={() => setActiveTabId(tab.id)}
            >
              <Code className={`h-3 w-3 ${getLanguageColor(tab.language)}`} />
              <span className="truncate max-w-[120px]">{tab.name}</span>
              {tab.isDirty && (
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              )}
              <X
                className="h-3 w-3 hover:text-foreground opacity-60 hover:opacity-100"
                onClick={(e) => {
                  e.stopPropagation();
                  closeTab(tab.id);
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center space-x-1 px-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={saveCurrentTab}
            disabled={!activeTab?.isDirty}
          >
            <Save className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyCurrentTabContent}
            disabled={!activeTab}
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 flex">
        {/* Line Numbers */}
        <div className="bg-muted/20 border-r border-border px-2 py-4 text-xs text-muted-foreground select-none">
          {activeTab
            ? activeTab.content.split("\n").map((_, index) => (
                <div key={index + 1} className="leading-6 text-right">
                  {index + 1}
                </div>
              ))
            : Array.from({ length: 50 }, (_, i) => (
                <div key={i + 1} className="leading-6 text-right">
                  {i + 1}
                </div>
              ))}
        </div>

        {/* Code Content */}
        <ScrollArea className="flex-1">
          <div className="relative">
            {activeTab ? (
              <textarea
                ref={textareaRef}
                value={activeTab.content}
                onChange={handleContentChange}
                onKeyDown={handleKeyDown}
                className="w-full h-full p-4 font-mono text-sm bg-transparent border-none outline-none resize-none text-foreground leading-6"
                style={{
                  minHeight: "calc(100vh - 200px)",
                  tabSize: 2,
                }}
                spellCheck={false}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-medium">No file selected</p>
                  <p className="text-sm">
                    Select a file from the explorer to start editing
                  </p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-1 bg-muted/30 border-t border-border text-xs text-muted-foreground">
        <div className="flex items-center space-x-4">
          <span>{activeTab ? `${activeTab.language} React` : "No file"}</span>
          <span>UTF-8</span>
          <span>LF</span>
          {activeTab?.isDirty && (
            <span className="text-orange-500">● Modified</span>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <span>
            Ln {cursorPosition.line}, Col {cursorPosition.column}
          </span>
          <span>Spaces: 2</span>
        </div>
      </div>
    </div>
  );
};

export default CodeEditor;
