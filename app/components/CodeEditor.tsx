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
  isLoading?: boolean; // Add loading state
}

interface Tab {
  id: string;
  name: string;
  content: string;
  language: string;
  isDirty: boolean;
  originalContent: string;
  uniqueId: string; // Add unique identifier to prevent duplicate keys
}

interface CodeEditorProps {
  selectedFile: FileNode | null;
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
  onSaveFile,
  onFileSelect,
  onRenameFile,
  onFileDeleted,
  deletedFiles,
}: CodeEditorProps) => {
  const [openTabs, setOpenTabs] = useState<Tab[]>([]);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const updateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isTypingRef = useRef(false);
  const currentLanguageRef = useRef<string>("");
  const isProgrammaticUpdateRef = useRef(false);
  const currentActiveTabIdRef = useRef<string | null>(null);


  const [isDark, setIsDark] = useState(false);

  // Helper function to determine if content is dirty (has unsaved changes)
  const isContentDirty = (
    currentContent: string,
    originalContent: string
  ): boolean => {
    return currentContent !== originalContent;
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

    return () => {
      observer.disconnect();
      // Clear any pending update timeout
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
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
        if (update.docChanged && !isProgrammaticUpdateRef.current) {
          isTypingRef.current = true;
          const newContent = update.state.doc.toString();

          // Get active tab ID from ref to avoid closure issues
          const currentActiveTabId = currentActiveTabIdRef.current;

          console.log("Editor content changed:", {
            activeTabId: currentActiveTabId,
            selectedFilePath: selectedFile?.path,
            newContentLength: newContent.length,
            newContentPreview:
              newContent.substring(0, 50) +
              (newContent.length > 50 ? "..." : ""),
            isProgrammaticUpdate: isProgrammaticUpdateRef.current,
          });

          // Only update the currently active tab
          if (currentActiveTabId) {
            console.log("Updating content for active tab:", currentActiveTabId);
            updateTabContent(currentActiveTabId, newContent);
          } else {
            console.warn("No active tab ID when content changed");
          }

          // Reset typing flag after a short delay
          setTimeout(() => {
            isTypingRef.current = false;
          }, 100);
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
    currentLanguageRef.current = language;
  };

  // Update existing editor content
  const updateEditorContent = (content: string) => {
    if (editorViewRef.current) {
      const currentContent = editorViewRef.current.state.doc.toString();

      // Only update if content is different
      if (currentContent !== content) {
        console.log("Updating editor content programmatically:", {
          currentLength: currentContent.length,
          newLength: content.length,
          activeTabId: selectedFile?.path,
        });

        // Set flag to prevent update listener from firing
        isProgrammaticUpdateRef.current = true;
        
        const transaction = editorViewRef.current.state.update({
          changes: {
            from: 0,
            to: currentContent.length,
            insert: content,
          },
        });
        editorViewRef.current.dispatch(transaction);
        
        // Reset flag after a longer delay to ensure the update is complete
        setTimeout(() => {
          isProgrammaticUpdateRef.current = false;
          console.log("Programmatic update flag reset");
        }, 100); // Increased from 50ms to 100ms
      }
    }
  };

  // Update current active tab ID ref when selectedFile changes
  useEffect(() => {
    currentActiveTabIdRef.current = selectedFile?.path || selectedFile?.name || null;
  }, [selectedFile?.path, selectedFile?.name]);

  // Open a new tab when a file is selected
  useEffect(() => {
    console.log("File selection effect triggered:", {
      selectedFile: selectedFile
        ? {
            name: selectedFile.name,
            path: selectedFile.path,
            type: selectedFile.type,
            isLoading: selectedFile.isLoading,
            contentLength: selectedFile.content?.length || 0,
          }
        : null,
      openTabsCount: openTabs.length,
      activeTabId: selectedFile?.path,
    });
    
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.path || selectedFile.name; // Use path as unique identifier
      const existingTab = openTabs.find(tab => tab.id === tabId);

      console.log("Processing file selection:", {
        tabId,
        existingTab: existingTab
          ? { name: existingTab.name, isDirty: existingTab.isDirty }
          : null,
        selectedFileContent: selectedFile.content
          ? `${selectedFile.content.length} chars`
          : "empty",
      });

      if (!existingTab) {
        const language = getLanguageFromFileName(selectedFile.name);
        const content = selectedFile.content || ""; // Don't use placeholder content

        console.log("Creating new tab:", {
          tabId,
          name: selectedFile.name,
          language,
          contentLength: content.length,
        });

        const newTab: Tab = {
          id: tabId,
          name: selectedFile.name,
          content: content,
          language: language,
          isDirty: false, // New tabs start as clean since content comes from server
          originalContent: content, // Original content matches server content
          uniqueId: `${tabId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Ensure unique ID
        };

        setOpenTabs(prev => [...prev, newTab]);

        console.log("New tab created and activated:", tabId);
      } else {
        // For existing tabs, we need to be more careful about content updates
        const currentTabContent = existingTab.content;
        const newFileContent = selectedFile.content || "";

        console.log("Existing tab found:", {
          tabId,
          currentContentLength: currentTabContent.length,
          newContentLength: newFileContent.length,
          contentChanged: newFileContent !== currentTabContent,
          isOriginalContent: newFileContent !== existingTab.originalContent,
          hasNewContent: newFileContent.length > 0,
          currentTabEmpty: currentTabContent.length === 0,
          isLoading: selectedFile.isLoading,
        });

        // Only update content if:
        // 1. We have new content from the API AND
        // 2. The current tab is empty (first load) OR we're loading fresh content AND content is different
        if (
          newFileContent.length > 0 &&
          (currentTabContent.length === 0 ||
            (selectedFile.isLoading === false &&
              newFileContent !== currentTabContent))
        ) {
          console.log(
            "Updating existing tab content with new content from API"
          );

          // When loading content from server, always reset dirty state to false
          // since this represents the "saved" state from the backend
          setOpenTabs(prev =>
            prev.map(tab => {
              if (tab.id === tabId) {
                return {
                  ...tab,
                  content: newFileContent,
                  originalContent: newFileContent, // Update original content to match server
                  isDirty: false, // Reset dirty state since this is from server
                };
              }
              return tab;
            })
          );
        }

        console.log("Existing tab activated:", tabId);
      }
    } else if (!selectedFile) {
      console.log("No file selected");
    }
  }, [
    selectedFile?.path,
    selectedFile?.name,
    selectedFile?.content,
    selectedFile?.isLoading,
  ]); // Include content and loading state in dependencies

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
            uniqueId: `${oldPath.replace(tab.name, newName)}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Update unique ID
          };
        }
        return tab;
      })
    );

    // Note: No need to update active tab since it comes from selectedFile.path
    // The parent component will handle the rename and update selectedFile accordingly
  };

  // Add function to handle file deletion in tabs
  const handleFileDeleted = (path: string) => {
    console.log(`CodeEditor: Deleting file ${path}`);

    // Remove the tab for the deleted file
    const newTabs = openTabs.filter(tab => tab.id !== path);
    setOpenTabs(newTabs);

    // If the deleted file was the active tab, switch to another tab
    if (selectedFile?.path === path) {
      if (newTabs.length > 0) {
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
    if (!selectedFile) {
      // If selectedFile is null, all tabs should be closed
      setOpenTabs([]);
      
      // Destroy editor when no file is selected
      if (editorViewRef.current) {
        editorViewRef.current.destroy();
        editorViewRef.current = null;
      }
    }
  }, [selectedFile]);

  // Handle tab click to update parent component
  const handleTabClick = (tabId: string) => {
    console.log("handleTabClick called:", {
      fromTabId: selectedFile?.path,
      toTabId: tabId,
      isDifferentTab: selectedFile?.path !== tabId,
    });

    // Only update if we're actually switching to a different tab
    if (selectedFile?.path !== tabId) {
      // Set programmatic update flag to prevent content change listener from firing
      // during tab switch
      isProgrammaticUpdateRef.current = true;

      const tab = openTabs.find(tab => tab.id === tabId);

      if (tab && onFileSelect) {
        console.log("Switching to tab:", {
          tabId,
          tabName: tab.name,
          contentLength: tab.content.length,
        });

        const fileNode: FileNode = {
          name: tab.name,
          type: "file",
          content: tab.content,
          language: tab.language,
          path: tab.id, // Use tab.id as the path
        };
        onFileSelect(fileNode);
      }

      // Reset the flag after a delay to allow the editor to update
      setTimeout(() => {
        isProgrammaticUpdateRef.current = false;
        console.log("Tab switch programmatic update flag reset");
      }, 150); // Longer delay for tab switches
    }
  };

  // Get current active tab - use selectedFile as primary source of truth
  const activeTab =
    selectedFile && selectedFile.type === "file"
      ? openTabs.find(
          tab => tab.id === (selectedFile.path || selectedFile.name)
        )
      : null;

  // Update editor when active tab changes
  useEffect(() => {
    console.log("Editor update effect triggered:", {
      activeTab: activeTab
        ? {
            id: activeTab.id,
            name: activeTab.name,
            language: activeTab.language,
            contentLength: activeTab.content.length,
            contentPreview: activeTab.content.substring(0, 50) + "...",
            hasContent: activeTab.content.length > 0,
          }
        : null,
      hasEditorRef: !!editorRef.current,
      hasEditorView: !!editorViewRef.current,
      isTyping: isTypingRef.current,
      selectedFileLoading: selectedFile?.isLoading,
    });

    if (activeTab && editorRef.current) {
      // Only create new editor if it doesn't exist or if the language changed
      if (!editorViewRef.current) {
        console.log("Creating new editor for tab:", activeTab.name);
        createEditor(activeTab.content, activeTab.language);
      } else {
        // Check if language changed - if so, recreate editor
        const needsLanguageChange =
          currentLanguageRef.current !== activeTab.language;

        if (needsLanguageChange) {
          console.log(
            "Language changed, recreating editor for tab:",
            activeTab.name
          );
          createEditor(activeTab.content, activeTab.language);
          currentLanguageRef.current = activeTab.language;
        } else {
          // Update content if it's different and user is not actively typing
          const currentContent = editorViewRef.current.state.doc.toString();

          console.log("Checking editor content update:", {
            tabName: activeTab.name,
            currentLength: currentContent.length,
            tabContentLength: activeTab.content.length,
            contentMatches: currentContent === activeTab.content,
            isTyping: isTypingRef.current,
            hasContent: activeTab.content.length > 0,
          });

          // Only update if:
          // 1. Content is different AND
          // 2. User is not typing AND
          // 3. Tab has content (not empty)
          if (
            currentContent !== activeTab.content &&
            !isTypingRef.current &&
            activeTab.content.length > 0
          ) {
            console.log("Updating editor content for tab:", activeTab.name);
            updateEditorContent(activeTab.content);
          } else if (isTypingRef.current) {
            console.log(
              "User is typing, skipping editor update for tab:",
              activeTab.name
            );
          } else if (activeTab.content.length === 0) {
            console.log(
              "Tab has no content, skipping editor update for:",
              activeTab.name
            );
          } else {
            console.log(
              "Editor content already matches tab content for:",
              activeTab.name
            );
          }
        }
      }
    } else if (!activeTab && editorViewRef.current) {
      console.log("No active tab, destroying editor");
      editorViewRef.current.destroy();
      editorViewRef.current = null;
    }
  }, [activeTab?.id, activeTab?.language, activeTab?.content]); // Include content to update editor when content changes



  // Handle theme changes separately
  useEffect(() => {
    if (activeTab && editorRef.current && editorViewRef.current) {
      // Recreate editor when theme changes to apply new theme
      createEditor(activeTab.content, activeTab.language);
    }
  }, [isDark]);

  // Close a tab
  const closeTab = (tabId: string) => {
    const newTabs = openTabs.filter(tab => tab.id !== tabId);

    setOpenTabs(newTabs);

    if (selectedFile?.path === tabId) {
      if (newTabs.length > 0) {
        // Only update parent component if we're switching to a different tab
        if (onFileSelect) {
          const newActiveTab = newTabs[0];
          const fileNode: FileNode = {
            name: newActiveTab.name,
            type: "file",
            content: newActiveTab.content,
            language: newActiveTab.language,
            path: newActiveTab.id,
          };
          console.log("Updating parent with new active tab:", fileNode);
          onFileSelect(fileNode);
        }
      } else {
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
    console.log("updateTabContent called:", {
      tabId,
      activeTabId: currentActiveTabIdRef.current,
      newContentLength: newContent.length,
      newContentPreview:
        newContent.substring(0, 50) + (newContent.length > 50 ? "..." : ""),
    });

    // CRITICAL FIX: Only update if this is actually the active tab
    // This prevents updating the wrong tab when switching between tabs
    if (tabId !== currentActiveTabIdRef.current) {
      console.warn("Attempting to update non-active tab, ignoring:", {
        tabId,
        activeTabId: currentActiveTabIdRef.current,
        tabName: openTabs.find(t => t.id === tabId)?.name,
        activeTabName: openTabs.find(t => t.id === currentActiveTabIdRef.current)?.name,
      });
      return;
    }

    // Clear previous timeout if it exists
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
    }

    // Set a new timeout to update the state
    updateTimeoutRef.current = setTimeout(() => {
      setOpenTabs(prev => {
        const tab = prev.find(t => t.id === tabId);
        if (!tab) {
          console.warn("Tab not found for update:", tabId);
          return prev; // Tab not found
        }

        // Only update if content actually changed
        if (tab.content === newContent) {
          console.log("Content unchanged, skipping update");
          return prev; // No change needed
        }

        // Only mark as dirty if the new content is different from the original content
        // AND the user has actually made changes (not just loading from server)
        const isDirty = isContentDirty(newContent, tab.originalContent);

        console.log("Updating tab content:", {
          tabName: tab.name,
          oldContentLength: tab.content.length,
          newContentLength: newContent.length,
          isDirty,
          contentChanged: tab.content !== newContent,
          originalContentLength: tab.originalContent.length,
          differsFromOriginal: newContent !== tab.originalContent,
        });

        return prev.map(tab => {
          if (tab.id === tabId) {
            return {
              ...tab,
              content: newContent,
              isDirty,
            };
          }
          return tab;
        });
      });
    }, 50); // Increased debounce to 50ms for better performance
  };

  // Save current tab
  const saveCurrentTab = useCallback(() => {
    console.log("saveCurrentTab called", {
      selectedFile: selectedFile
        ? {
            name: selectedFile.name,
            path: selectedFile.path,
            type: selectedFile.type,
          }
        : null,
      activeTabId: selectedFile?.path,
      openTabs: openTabs.length,
    });

    // Use selectedFile as the primary source of truth
    if (selectedFile && selectedFile.type === "file") {
      const tabId = selectedFile.path || selectedFile.name;
      const activeTab = openTabs.find(tab => tab.id === tabId);

      console.log("Found active tab for saving:", {
        tabId,
        activeTab: activeTab
          ? {
              name: activeTab.name,
              isDirty: activeTab.isDirty,
              contentLength: activeTab.content.length,
            }
          : null,
      });

      if (activeTab && selectedFile.path) {
        // Get the current content from the editor if it exists
        let currentContent = activeTab.content;

        if (editorViewRef.current) {
          const editorContent = editorViewRef.current.state.doc.toString();
          console.log("Editor content vs tab content:", {
            editorContentLength: editorContent.length,
            tabContentLength: activeTab.content.length,
            areEqual: editorContent === activeTab.content,
          });
          currentContent = editorContent;
        }

        console.log("Saving file with content:", {
          path: selectedFile.path,
          contentLength: currentContent.length,
          isDirty: activeTab.isDirty,
          contentPreview:
            currentContent.substring(0, 100) +
            (currentContent.length > 100 ? "..." : ""),
        });

        // Validate that content is not empty
        if (!currentContent || currentContent.trim() === "") {
          console.error("Cannot save empty content");
          return;
        }

        // CRITICAL: Validate that we're saving the correct file
        if (selectedFile.path !== tabId) {
          console.error(
            "Active tab mismatch - not saving to prevent wrong file save",
            {
              activeTabId: selectedFile.path,
              targetTabId: tabId,
              selectedFilePath: selectedFile.path,
            }
          );
          return;
        }

        // Additional validation: ensure the content belongs to the correct file
        const currentTab = openTabs.find(tab => tab.id === selectedFile.path);
        if (!currentTab || currentTab.name !== selectedFile.name) {
          console.error(
            "Tab name mismatch - not saving to prevent wrong file save",
            {
              currentTabName: currentTab?.name,
              selectedFileName: selectedFile.name,
              activeTabId: selectedFile.path,
            }
          );
          return;
        }

        // Update tab state to mark as saved
        setOpenTabs(prev =>
          prev.map(tab => {
            if (tab.id === tabId) {
              return {
                ...tab,
                isDirty: false,
                originalContent: currentContent,
              };
            }
            return tab;
          })
        );

        // Call the save function
        console.log("Calling onSaveFile with:", {
          path: selectedFile.path,
          contentLength: currentContent.length,
          fileName: selectedFile.name,
        });
        onSaveFile(selectedFile.path, currentContent);
      } else {
        console.warn("Cannot save file:", {
          hasActiveTab: !!activeTab,
          hasPath: !!selectedFile.path,
          tabId,
          selectedFilePath: selectedFile.path,
        });
      }
    } else {
      console.warn("No selected file to save");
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
          updateEditorContent(formattedCode);
        } catch (error) {
          console.error("Formatting failed:", error);
        }
      }
    }
  };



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
              key={tab.uniqueId}
              className={`group flex items-center px-5 py-3 space-x-2 text-sm cursor-pointer transition-colors flex-shrink-0 ${
                selectedFile?.path === tab.id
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
              {selectedFile?.path === tab.id && (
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
        {(() => {
          // console.log("Editor render condition:", {
          //   hasSelectedFile: !!selectedFile,
          //   selectedFileType: selectedFile?.type,
          //   hasActiveTab: !!activeTab,
          //   selectedFileLoading: selectedFile?.isLoading,
          //   activeTabContentLength: activeTab?.content?.length || 0,
          //   shouldShowLoading: selectedFile?.isLoading,
          //   shouldShowEditor: !selectedFile?.isLoading,
          // });

          if (selectedFile && selectedFile.type === "file" && activeTab) {
            if (selectedFile.isLoading) {
              return (
                <div
                  className={`flex items-center justify-center h-full ${isDark ? "text-gray-400" : "text-gray-600"}`}
                >
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-lovable-purple mx-auto mb-4"></div>
                    <p
                      className={`text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-800"}`}
                    >
                      Loading file content...
                    </p>
                    <p
                      className={`text-sm ${isDark ? "text-gray-500" : "text-gray-600"}`}
                    >
                      Please wait while we fetch the file
                    </p>
                  </div>
                </div>
              );
            } else {
              return (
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
              );
            }
          } else {
            return (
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
            );
          }
        })()}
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
