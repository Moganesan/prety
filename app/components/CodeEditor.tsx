import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/app/components/ui/button";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import Editor from "@monaco-editor/react";
import prettier from "prettier/standalone";
import parserBabel from "prettier/parser-babel";
import parserHtml from "prettier/parser-html";
import parserPostcss from "prettier/parser-postcss";
import parserMarkdown from "prettier/parser-markdown";
import parserYaml from "prettier/parser-yaml";
import {
  Code,
  Eye,
  X,
  Save,
  Copy,
  MoreHorizontal,
  Settings,
  FileText,
  Zap,
  Download,
  Upload,
} from "lucide-react";

interface FileNode {
  name: string;
  type: "file" | "folder";
  children?: FileNode[];
  content?: string;
  language?: string;
  path?: string; // Added path for saving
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
  onSaveFile: (path: string, content: string) => void;
}

const CodeEditor = ({
  selectedFile,
  isOutputView,
  onSaveFile,
}: CodeEditorProps) => {
  const [openTabs, setOpenTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const editorRef = useRef<any>(null);

  // Check if dark mode is active
  const isDark = document.documentElement.classList.contains("dark");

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
      case "scss":
      case "sass":
        return "scss";
      case "less":
        return "less";
      case "json":
        return "json";
      case "md":
      case "markdown":
        return "markdown";
      case "py":
        return "python";
      case "java":
        return "java";
      case "cpp":
      case "cc":
      case "cxx":
        return "cpp";
      case "c":
        return "c";
      case "php":
        return "php";
      case "rb":
        return "ruby";
      case "go":
        return "go";
      case "rs":
        return "rust";
      case "swift":
        return "swift";
      case "kt":
        return "kotlin";
      case "scala":
        return "scala";
      case "sql":
        return "sql";
      case "sh":
      case "bash":
        return "shell";
      case "yaml":
      case "yml":
        return "yaml";
      case "xml":
        return "xml";
      case "vue":
        return "vue";
      case "svelte":
        return "svelte";
      case "astro":
        return "astro";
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
      case "scss":
      case "less":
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
      case "php":
        return "text-purple-600";
      case "ruby":
        return "text-red-600";
      case "go":
        return "text-blue-800";
      case "rust":
        return "text-orange-600";
      case "swift":
        return "text-orange-500";
      case "kotlin":
        return "text-purple-700";
      case "scala":
        return "text-red-700";
      case "sql":
        return "text-blue-600";
      case "shell":
        return "text-green-600";
      case "yaml":
        return "text-green-700";
      case "xml":
        return "text-orange-600";
      case "vue":
        return "text-green-500";
      case "svelte":
        return "text-orange-600";
      case "astro":
        return "text-purple-600";
      default:
        return "text-gray-500";
    }
  };

  // Get Prettier parser for language
  const getPrettierParser = (language: string) => {
    switch (language) {
      case "javascript":
      case "typescript":
      case "jsx":
      case "tsx":
        return "babel";
      case "html":
        return "html";
      case "css":
      case "scss":
      case "less":
        return "css";
      case "json":
        return "json";
      case "markdown":
        return "markdown";
      case "yaml":
        return "yaml";
      case "python":
        return "python";
      case "java":
        return "java";
      case "cpp":
      case "c":
        return "cpp";
      default:
        return "babel";
    }
  };

  // Get Prettier plugins
  const getPrettierPlugins = (language: string) => {
    const plugins = [];

    if (["javascript", "typescript", "jsx", "tsx"].includes(language)) {
      plugins.push(parserBabel);
    }
    if (language === "html") {
      plugins.push(parserHtml);
    }
    if (["css", "scss", "less"].includes(language)) {
      plugins.push(parserPostcss);
    }
    if (language === "markdown") {
      plugins.push(parserMarkdown);
    }
    if (language === "yaml") {
      plugins.push(parserYaml);
    }

    return plugins;
  };

  // Format code using Prettier
  const formatCode = async (code: string, language: string) => {
    try {
      const parser = getPrettierParser(language);
      const plugins = getPrettierPlugins(language);

      if (plugins.length === 0) {
        return code; // Return original code if no parser available
      }

      const result = await prettier.format(code, {
        parser,
        plugins,
        semi: true,
        singleQuote: false,
        tabWidth: 2,
        useTabs: false,
        printWidth: 80,
        trailingComma: "es5",
      });

      return result;
    } catch (error) {
      console.error("Formatting error:", error);
      return code; // Return original code if formatting fails
    }
  };

  // Open a new tab when a file is selected
  useEffect(() => {
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.name;
      const existingTab = openTabs.find(tab => tab.id === tabId);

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

        setOpenTabs(prev => [...prev, newTab]);
        // Use setTimeout to ensure state is updated before setting activeTabId
        setTimeout(() => {
          setActiveTabId(tabId);
        }, 0);
      } else {
        setActiveTabId(tabId);
      }
    }
  }, [selectedFile, openTabs]);

  // Close a tab
  const closeTab = (tabId: string) => {
    const newTabs = openTabs.filter(tab => tab.id !== tabId);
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
    setOpenTabs(prev =>
      prev.map(tab => {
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
  const saveCurrentTab = useCallback(() => {    
    // Use selectedFile as the primary source of truth
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.name;
      const activeTab = openTabs.find(tab => tab.id === tabId);

      
      if (activeTab && selectedFile.path) {
        setOpenTabs(prev =>
          prev.map(tab => {
            if (tab.id === tabId) {
              return {
                ...tab,
                isDirty: false,
                originalContent: tab.content,
              };
            }
            return tab;
          })
        );
        onSaveFile(selectedFile.path, activeTab.content);
      } 
    } 
  }, [openTabs, selectedFile, onSaveFile]);

  // Copy current tab content
  const copyCurrentTabContent = () => {
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.name;
      const activeTab = openTabs.find(tab => tab.id === tabId);
      if (activeTab) {
        navigator.clipboard.writeText(activeTab.content);
      }
    }
  };

  // Format current tab
  const formatCurrentTab = async () => {
    if (selectedFile && selectedFile.type === "file" && editorRef.current) {
      const tabId = selectedFile.name;
      const activeTab = openTabs.find(tab => tab.id === tabId);
      if (activeTab) {
        try {
          const formattedCode = await formatCode(
            activeTab.content,
            activeTab.language
          );
          updateTabContent(tabId, formattedCode);

          // Update editor content
          editorRef.current.setValue(formattedCode);
        } catch (error) {
          console.error("Formatting failed:", error);
        }
      }
    }
  };

  // Handle editor change
  const handleEditorChange = (value: string | undefined) => {
    if (selectedFile && selectedFile.type === "file" && value !== undefined) {
      const tabId = selectedFile.name;
      updateTabContent(tabId, value);
    }
  };

  // Handle editor mount
  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Update cursor position
    editor.onDidChangeCursorPosition((e: any) => {
      setCursorPosition({
        line: e.position.lineNumber,
        column: e.position.column,
      });
    });

    // ⌨️ Add Ctrl+S / Cmd+S shortcut
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      saveCurrentTab(); // Call your existing save function
    });

    // Note: Monaco Editor has built-in keyboard shortcuts
    // Ctrl/Cmd + S: Save
    // Ctrl/Cmd + C: Copy
    // Ctrl/Cmd + V: Paste
    // Ctrl/Cmd + Z: Undo
    // Ctrl/Cmd + Y: Redo
    // Ctrl/Cmd + F: Find
    // Ctrl/Cmd + H: Replace
    // Ctrl/Cmd + D: Select Next Occurrence
    // Ctrl/Cmd + Shift + F: Format Document (if available)
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveCurrentTab();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [saveCurrentTab]);

  // Get current active tab - use selectedFile as primary source of truth
  const activeTab = selectedFile && selectedFile.type === "file" 
    ? openTabs.find(tab => tab.id === selectedFile.name)
    : openTabs.find(tab => tab.id === activeTabId);

  if (isOutputView) {
    return (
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
              Output Preview
            </span>
          </div>
          <Button variant="ghost" size="sm">
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        <div
          className={`flex-1 border m-2 rounded ${isDark ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
        >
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
    <div
      className={`h-full flex flex-col ${isDark ? "bg-gray-900" : "bg-white"}`}
    >
      {/* Tab Bar */}
      <div
        className={`flex items-center border-b min-h-[40px] ${isDark ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"}`}
      >
        <div className="flex items-center flex-1 overflow-x-auto">
          {openTabs.map(tab => (
            <div
              key={tab.id}
              className={`flex items-center space-x-2 px-3 py-2 text-sm border-r cursor-pointer transition-colors ${
                activeTabId === tab.id
                  ? isDark
                    ? "bg-gray-900 text-white border-gray-700"
                    : "bg-white text-black border-gray-200"
                  : isDark
                    ? "text-gray-400 hover:bg-gray-700 border-gray-700"
                    : "text-gray-600 hover:bg-gray-200 border-gray-200"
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
                onClick={e => {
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
            onClick={formatCurrentTab}
            disabled={!selectedFile || selectedFile.type !== "file"}
            title="Format Code (Ctrl+Shift+F)"
          >
            <Zap className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={saveCurrentTab}
            disabled={!selectedFile || selectedFile.type !== "file" || !activeTab?.isDirty}
            title="Save (Ctrl+S)"
          >
            <Save className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyCurrentTabContent}
            disabled={!selectedFile || selectedFile.type !== "file"}
            title="Copy Code (Ctrl+C)"
          >
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" title="More Options">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1">
        {selectedFile && selectedFile.type === "file" && activeTab ? (
          <Editor
            height="100%"
            defaultLanguage={activeTab.language}
            value={activeTab.content}
            onChange={handleEditorChange}
            onMount={handleEditorDidMount}
            theme={isDark ? "vs-dark" : "light"}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              fontFamily: "JetBrains Mono, Consolas, 'Courier New', monospace",
              lineNumbers: "on",
              roundedSelection: false,
              scrollBeyondLastLine: false,
              readOnly: false,
              automaticLayout: true,
              wordWrap: "on",
              tabSize: 2,
              insertSpaces: true,
              detectIndentation: true,
              trimAutoWhitespace: true,
              largeFileOptimizations: true,
              suggestOnTriggerCharacters: true,
              acceptSuggestionOnCommitCharacter: true,
              acceptSuggestionOnEnter: "on",
              wordBasedSuggestions: true,
              parameterHints: {
                enabled: true,
              },
              autoIndent: "full",
              formatOnPaste: true,
              formatOnType: true,
              folding: false,
              foldingStrategy: "auto",
              showFoldingControls: "never",
              unfoldOnClickAfterEnd: false,
              links: true,
              colorDecorators: true,
              lightbulb: {
                enabled: true,
              },
              codeActionsOnSave: {
                "source.fixAll": true,
                "source.organizeImports": true,
              },
            }}
          />
        ) : (
          <div
            className={`flex items-center justify-center h-full ${isDark ? "text-gray-400" : "text-gray-600"}`}
          >
            <div className="text-center">
              <FileText
                className={`h-12 w-12 mx-auto mb-4 ${isDark ? "opacity-30" : "opacity-50"}`}
              />
              <p
                className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-800"}`}
              >
                No file selected
              </p>
              <p
                className={`text-sm ${isDark ? "text-gray-500" : "text-gray-600"}`}
              >
                Select a file from the explorer to start editing
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div
        className={`flex items-center justify-between px-4 py-1 border-t text-xs ${isDark ? "bg-gray-800 border-gray-700 text-gray-400" : "bg-gray-100 border-gray-200 text-gray-600"}`}
      >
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
