"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/app/components/ui/button";
import { EditorView } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import { defaultKeymap, indentWithTab } from "@codemirror/commands";
import { autocompletion } from "@codemirror/autocomplete";
import { lintGutter } from "@codemirror/lint";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { lineNumbers } from "@codemirror/view";
import { highlightActiveLineGutter } from "@codemirror/view";
import prettier from "prettier/standalone";
import parserBabel from "prettier/plugins/babel";
import prettierPluginEstree from "prettier/plugins/estree";
import parserHtml from "prettier/parser-html";
import parserPostcss from "prettier/parser-postcss";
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
} from "lucide-react";
import { getFileIcon } from "@/app/lib/fileIcons";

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
  onFileSelect?: (file: FileNode | null) => void;
  // Add new prop for handling file renames
  onRenameFile?: (oldPath: string, newName: string) => void;
  // Add new prop for handling file deletions
  onFileDeleted?: (path: string) => void;
  // Add prop for tracking deleted files
  deletedFiles?: Set<string>;
}

const CodeEditor = ({
  selectedFile,
  isOutputView,
  onSaveFile,
  onFileSelect,
  onRenameFile,
  onFileDeleted,
  deletedFiles,
}: CodeEditorProps) => {
  const [openTabs, setOpenTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);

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

  // Get language from file extension (web technologies only)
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
      default:
        return "text";
    }
  };

  // Get CodeMirror language extension for web technologies
  const getLanguageExtension = (language: string) => {
    switch (language) {
      case "javascript":
      case "jsx":
        return javascript({ jsx: true });
      case "typescript":
      case "tsx":
        return javascript({ jsx: true, typescript: true }); // Use JavaScript for TypeScript
      case "html":
        return html();
      case "css":
      case "scss":
      case "less":
        return css();
      case "json":
        return json();
      default:
        return []; // No syntax highlighting for other languages
    }
  };

  // Get Prettier parser for language (web technologies only)
  const getPrettierParser = (language: string) => {
    switch (language) {
      case "javascript":
      case "jsx":
        return "babel";
      case "typescript":
      case "tsx":
        return "babel";
      case "html":
        return "html";
      case "css":
        return "css";
      case "json":
        return "json";
      default:
        return "babel";
    }
  };

  // Get Prettier plugins (web technologies only)
  const getPrettierPlugins = (language: string) => {
    const plugins = [];

    if (["javascript", "jsx", "typescript", "tsx"].includes(language)) {
      plugins.push(parserBabel);
      plugins.push(prettierPluginEstree);
    }
    if (language === "html") {
      plugins.push(parserHtml);
    }
    if (language === "css") {
      plugins.push(parserPostcss);
    }

    return plugins;
  };

  // Format code using Prettier (simplified for web technologies)
  const formatCode = async (code: string, language: string) => {
    try {
      // Only format supported web technologies
      if (
        ![
          "javascript",
          "typescript",
          "jsx",
          "tsx",
          "html",
          "css",
          "json",
        ].includes(language)
      ) {
        return code; // Return original code for unsupported languages
      }

      const parser = getPrettierParser(language);
      const plugins = getPrettierPlugins(language);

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

  // Create basic setup for CodeMirror with line numbers and syntax highlighting
  const createBasicSetup = (language: string) => {
    const languageExtension = getLanguageExtension(language);

    return [
      // Line numbers
      lineNumbers(),
      highlightActiveLineGutter(),
      EditorView.lineWrapping,
      EditorView.theme({
        "&": {
          fontSize: "15px",
          fontFamily: "JetBrains Mono, Consolas, 'Courier New', monospace",
          height: "100%",
          overflow: "hidden",
        },
        ".cm-editor": {
          height: "100%",
          overflow: "hidden",
        },
        ".cm-scroller": {
          overflow: "auto !important",
          height: "100%",
        },
        ".cm-content": {
          paddingBottom: "100vh",
          backgroundColor: isDark ? "#1A1C25" : "#fff",
        },
        ".cm-gutters": {
          backgroundColor: isDark ? "#1A1C25" : "#fff",
        },
        ".cm-scroller::-webkit-scrollbar": {
          width: "8px",
          height: "8px",
        },
        ".cm-scroller::-webkit-scrollbar-track": {
          backgroundColor: isDark ? "#232532" : "#f1f5f9",
          borderRadius: "4px",
        },
        ".cm-scroller::-webkit-scrollbar-thumb": {
          backgroundColor: isDark ? "#35384a" : "#cbd5e1",
          borderRadius: "4px",
        },
        ".cm-scroller::-webkit-scrollbar-thumb:hover": {
          backgroundColor: isDark ? "#44475a" : "#94a3b8",
        },
        ".cm-lineNumbers": {
          color: isDark ? "#6b7280" : "#9ca3af",
          fontFamily: "JetBrains Mono, Consolas, 'Courier New', monospace",
          fontSize: "14px",
        },
        ".cm-lineNumbers .cm-gutterElement": {
          padding: "0 8px 0 8px",
        },
        ".cm-activeLineGutter": {
          backgroundColor: isDark ? "#232532" : "#f3f4f6",
          color: isDark ? "#d1d5db" : "#374151",
        },
        ".cm-activeLine": {
          backgroundColor: isDark ? "#232532" : "#f9fafb",
        },
      }),
      // Syntax highlighting
      languageExtension,
      // Theme - use oneDark for syntax highlighting but override background
      isDark ? oneDark : [],
      // Autocompletion
      autocompletion(),
      // Linting
      lintGutter(),
      // Keyboard shortcuts
      keymap.of([
        ...defaultKeymap,
        indentWithTab,
        {
          key: "Ctrl-s",
          run: () => {
            saveCurrentTab();
            return true;
          },
        },
        {
          key: "Cmd-s",
          run: () => {
            saveCurrentTab();
            return true;
          },
        },
      ]),
      // Content change listener
      EditorView.updateListener.of(update => {
        if (update.docChanged) {
          const newContent = update.state.doc.toString();
          if (activeTabId) {
            updateTabContent(activeTabId, newContent);
          }
        }
        if (update.selectionSet) {
          const pos = update.state.selection.main.head;
          const line = update.state.doc.lineAt(pos);
          setCursorPosition({
            line: line.number,
            column: pos - line.from + 1,
          });
        }
      }),
    ];
  };

  // Create CodeMirror editor
  const createEditor = (content: string, language: string) => {
    if (!editorRef.current) return;

    // Destroy existing editor
    if (editorViewRef.current) {
      editorViewRef.current.destroy();
    }

    const state = EditorState.create({
      doc: content,
      extensions: createBasicSetup(language),
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    editorViewRef.current = view;
  };

  // Open a new tab when a file is selected
  useEffect(() => {
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.path || selectedFile.name; // Use path as unique identifier
      const existingTab = openTabs.find(tab => tab.id === tabId);

      if (!existingTab) {
        const language = getLanguageFromFileName(selectedFile.name);
        const content = selectedFile.content || ""; // Don't use placeholder content

        const newTab: Tab = {
          id: tabId,
          name: selectedFile.name,
          content: content,
          language: language,
          isDirty: false,
          originalContent: content,
        };

        setOpenTabs(prev => [...prev, newTab]);
        setTimeout(() => {
          setActiveTabId(tabId);
        }, 0);
      } else {
        // Update existing tab content if it has changed
        if (selectedFile.content && selectedFile.content !== existingTab.content) {
          setOpenTabs(prev =>
            prev.map(tab => {
              if (tab.id === tabId) {
                return {
                  ...tab,
                  content: selectedFile.content || "",
                  originalContent: selectedFile.content || "",
                  isDirty: false,
                };
              }
              return tab;
            })
          );
        }
        setActiveTabId(tabId);
      }
    }
  }, [selectedFile]);

  // Add function to handle file renames in tabs
  const handleFileRename = (oldPath: string, newName: string) => {
    console.log(`CodeEditor: Renaming file from ${oldPath} to ${newName}`);

    setOpenTabs(prev =>
      prev.map(tab => {
        // Check if this tab corresponds to the renamed file by comparing paths
        if (tab.id === oldPath) {
          return {
            ...tab,
            id: oldPath.replace(tab.name, newName), // Update the path-based ID
            name: newName,
          };
        }
        return tab;
      })
    );

    // Update active tab if it was the renamed one
    if (activeTabId === oldPath) {
      const newPath = oldPath.replace(selectedFile?.name || "", newName);
      setActiveTabId(newPath);
    }
  };

  // Add function to handle file deletion in tabs
  const handleFileDeleted = (path: string) => {
    console.log(`CodeEditor: Deleting file ${path}`);

    // Remove the tab for the deleted file
    const newTabs = openTabs.filter(tab => tab.id !== path);
    setOpenTabs(newTabs);

    // If the deleted file was the active tab, switch to another tab
    if (activeTabId === path) {
      if (newTabs.length > 0) {
        setActiveTabId(newTabs[0].id);

        // Update parent component with the new active tab
        if (onFileSelect) {
          const newActiveTab = newTabs[0];
          const fileNode: FileNode = {
            name: newActiveTab.name,
            type: "file",
            content: newActiveTab.content,
            language: newActiveTab.language,
            path: newActiveTab.id,
          };
          onFileSelect(fileNode);
        }
      } else {
        setActiveTabId(null);

        // Destroy editor when all tabs are closed
        if (editorViewRef.current) {
          editorViewRef.current.destroy();
          editorViewRef.current = null;
        }

        // Update parent component to clear selectedFile when all tabs are closed
        if (onFileSelect) {
          console.log("Clearing selectedFile - no tabs left after deletion");
          onFileSelect(null); // Clear the selected file
        }
      }
    }
  };

  // Listen for file deletions from parent component
  useEffect(() => {
    if (deletedFiles && deletedFiles.size > 0) {
      // Handle each deleted file
      deletedFiles.forEach(path => {
        handleFileDeleted(path);
      });
    }
  }, [deletedFiles]);

  // Handle file deletion when selectedFile becomes null (file was deleted)
  useEffect(() => {
    if (!selectedFile && activeTabId) {
      // If selectedFile is null but we have an active tab, the file was deleted
      handleFileDeleted(activeTabId);
    }
  }, [selectedFile]);

  // Handle tab click to update parent component
  const handleTabClick = (tabId: string) => {
    setActiveTabId(tabId);

    const tab = openTabs.find(tab => tab.id === tabId);

    if (tab && onFileSelect) {
      const fileNode: FileNode = {
        name: tab.name,
        type: "file",
        content: tab.content,
        language: tab.language,
        path: tab.id, // Use tab.id as the path
      };
      onFileSelect(fileNode);
    }
  };

  // Get current active tab - use selectedFile as primary source of truth
  const activeTab =
    selectedFile && selectedFile.type === "file"
      ? openTabs.find(
          tab => tab.id === (selectedFile.path || selectedFile.name)
        )
      : openTabs.find(tab => tab.id === activeTabId);

  // Update editor when active tab changes
  useEffect(() => {
    if (activeTab && editorRef.current) {
      createEditor(activeTab.content, activeTab.language);
    } else if (!activeTab && editorViewRef.current) {
      editorViewRef.current.destroy();
      editorViewRef.current = null;
    }
  }, [activeTab, isDark]);

  // Close a tab
  const closeTab = (tabId: string) => {
    const newTabs = openTabs.filter(tab => tab.id !== tabId);

    setOpenTabs(newTabs);

    if (activeTabId === tabId) {
      if (newTabs.length > 0) {
        setActiveTabId(newTabs[0].id);

        // Update parent component with the new active tab
        if (onFileSelect) {
          const newActiveTab = newTabs[0];
          const fileNode: FileNode = {
            name: newActiveTab.name,
            type: "file",
            content: newActiveTab.content,
            language: newActiveTab.language,
            path: newActiveTab.name,
          };
          console.log("Updating parent with new active tab:", fileNode);
          onFileSelect(fileNode);
        }
      } else {
        setActiveTabId(null);

        // Destroy editor when all tabs are closed
        if (editorViewRef.current) {
          editorViewRef.current.destroy();
          editorViewRef.current = null;
        }

        // Update parent component to clear selectedFile when all tabs are closed
        if (onFileSelect) {
          console.log("Clearing selectedFile - no tabs left");
          onFileSelect(null); // Clear the selected file
        }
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
      const tabId = selectedFile.path || selectedFile.name;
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
      const tabId = selectedFile.path || selectedFile.name;
      const activeTab = openTabs.find(tab => tab.id === tabId);
      if (activeTab) {
        navigator.clipboard.writeText(activeTab.content);
      }
    }
  };

  // Format current tab
  const formatCurrentTab = async () => {
    if (selectedFile && selectedFile.type === "file" && editorViewRef.current) {
      const tabId = selectedFile.path || selectedFile.name;
      const activeTab = openTabs.find(tab => tab.id === tabId);
      if (activeTab) {
        try {
          const formattedCode = await formatCode(
            activeTab.content,
            activeTab.language
          );
          updateTabContent(tabId, formattedCode);

          // Update editor content
          const transaction = editorViewRef.current.state.update({
            changes: {
              from: 0,
              to: editorViewRef.current.state.doc.length,
              insert: formattedCode,
            },
          });
          editorViewRef.current.dispatch(transaction);
        } catch (error) {
          console.error("Formatting failed:", error);
        }
      }
    }
  };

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
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Tab Bar */}
      <div
        className={`flex items-center ${isDark ? "border-gray-700" : "bg-gray-100 border-gray-200"}`}
        style={{
          backgroundColor: isDark ? "#1A1C25" : undefined,
        }}
      >
        <div className="flex items-center flex-1 overflow-x-auto min-w-0">
          {openTabs.map(tab => (
            <div
              key={tab.id}
              className={`group flex items-center px-5 py-3 space-x-2 text-sm cursor-pointer transition-colors flex-shrink-0 ${
                activeTabId === tab.id
                  ? isDark
                    ? "bg-[#22252F] text-white relative"
                    : "bg-white text-black relative"
                  : isDark
                    ? "text-gray-400 hover:bg-gray-700"
                    : "text-gray-600 hover:bg-gray-200"
              }`}
              onClick={e => {
                // Only handle tab click if the click target is not the close button
                if (!(e.target as HTMLElement).closest("svg")) {
                  handleTabClick(tab.id);
                }
              }}
            >
              {activeTabId === tab.id && (
                <div
                  style={{
                    position: "absolute",
                    width: "100%",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: "#7C3AED",
                  }}
                />
              )}
              {getFileIcon(tab.name)}
              <span className="truncate max-w-[120px]">{tab.name}</span>
              {tab.isDirty && (
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              )}
              <X
                className="h-3 w-3 hover:text-foreground opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                onClick={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  console.log("Close button clicked for tab:", tab.id);
                  closeTab(tab.id);
                }}
                onMouseDown={e => {
                  e.stopPropagation();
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
            disabled={
              !selectedFile ||
              selectedFile.type !== "file" ||
              !activeTab?.isDirty
            }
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
      <div
        className="flex-1 relative"
        style={{ minHeight: 0, height: "calc(100vh - 120px)" }}
      >
        {selectedFile && selectedFile.type === "file" && activeTab ? (
          <div
            ref={editorRef}
            className="h-full w-full"
            style={{
              height: "100%",
              width: "100%",
              minHeight: 0,
              overflow: "hidden",
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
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
        className={`flex items-center justify-between px-4 py-1 border-t text-xs ${isDark ? "border-gray-700 text-gray-400" : "bg-gray-100 border-gray-200 text-gray-600"}`}
        style={{
          backgroundColor: isDark ? "#1A1C25" : undefined,
        }}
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
