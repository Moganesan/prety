// WebSocket-Only Chat Component - Fully Authenticated Solution
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import {
  Send,
  Bot,
  User,
  Loader2,
  Wifi,
  WifiOff,
  AlertCircle,
} from "lucide-react";
import { useChatSocket } from "@/app/hooks/useChatSocket";

interface ChatMessage {
  id: string;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
  projectId?: string;
  userId: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  cost?: number;
  responseType?: "COMPLETION" | "TOOL_CALL" | string;
}

interface RealtimeChatProps {
  projectId: string; // Required - no general chat
  isDark?: boolean;
}

const RealtimeChat: React.FC<RealtimeChatProps> = ({
  projectId,
  isDark = true,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const [authToken, setAuthToken] = useState<string>("");
  const [connectionError, setConnectionError] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Use the custom hook for WebSocket management
  const {
    sendMessage: sendSocketMessage,
    isConnected,
    isLoading,
  } = useChatSocket({
    projectId,
    token: authToken,
    onChatHistory: chatMessages => {
      console.log(
        `📋 Setting ${chatMessages.length} messages from chat history`
      );
      setMessages(chatMessages);
    },
    onNewMessage: data => {
      console.log(`💬 Adding new ${data.type} message:`, data.message);
      setMessages(prev => {
        // Avoid duplicates
        const exists = prev.some(msg => msg.id === data.message.id);
        if (exists) return prev;
        return [...prev, data.message];
      });
    },
    onAITyping: typing => {
      setIsAITyping(typing);
    },
    onConnectionChange: connected => {
      console.log(`🔌 Connection status changed: ${connected}`);
      if (connected) {
        setConnectionError(""); // Clear errors on successful connection
      }
    },
    onError: error => {
      console.error("🚨 Chat socket error:", error);
      if (
        error.includes("Authentication") ||
        error.includes("jwt") ||
        error.includes("token")
      ) {
        setIsAuthenticated(false);
        setConnectionError("Authentication failed - please log in again");
      } else {
        setConnectionError(error);
      }
    },
  });

  // Get auth token from cookies
  useEffect(() => {
    const token = document?.cookie
      ?.split("; ")
      ?.find(row => row.startsWith("auth="))
      ?.split("=")[1];

    if (token) {
      setAuthToken(token);
      setIsAuthenticated(true); // Set authenticated if we have a valid token
    } else {
      setConnectionError("No authentication token found");
      setIsAuthenticated(false);
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAITyping]);

  // Send message using the custom hook with guards
  const lastClickRef = useRef<number>(0);
  const lastSentPromptRef = useRef<string | null>(null);
  const sendMessage = async () => {
    // Debounce rapid clicks
    const now = Date.now();
    if (now - lastClickRef.current < 500) {
      console.log("⚠️ Ignoring rapid click/send attempt");
      return;
    }
    lastClickRef.current = now;

    if (!newMessage.trim() || isLoading || !isConnected || !isAuthenticated) {
      console.warn("⚠️ Cannot send message:", {
        hasMessage: !!newMessage.trim(),
        isLoading,
        isConnected,
        isAuthenticated,
      });
      return;
    }

    const messageToSend = newMessage.trim();
    // Prevent accidental duplicate sends of the exact same prompt
    if (
      lastSentPromptRef.current &&
      lastSentPromptRef.current === messageToSend
    ) {
      console.warn("⚠️ Duplicate prompt detected, ignoring");
      return;
    }
    setNewMessage(""); // Clear input immediately to prevent double-sends

    try {
      await sendSocketMessage(messageToSend);
      lastSentPromptRef.current = messageToSend;
      console.log("✅ Message sent successfully");
    } catch (error) {
      console.error("❌ Failed to send message:", error);
      setConnectionError("Failed to send message");
    }
  };

  // Debounced key press handler to prevent double Enter presses
  const lastEnterRef = useRef<number>(0);
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      // Debounce rapid Enter key presses
      const now = Date.now();
      if (now - lastEnterRef.current < 300) {
        console.log("⚠️ Ignoring rapid Enter key press");
        return;
      }
      lastEnterRef.current = now;

      sendMessage();
    }
  };

  // Retry connection - simplified since hook manages the socket
  const retryConnection = () => {
    console.log("🔄 Manual retry requested - WebSocket will auto-reconnect");
    setConnectionError("Retrying connection...");
  };

  // Format timestamp
  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Extract plain text from stringified AI content when type === "text"
  const extractTextFromContent = (raw: string): string => {
    try {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed) &&
        (parsed as any).type === "text"
      ) {
        const textValue = (parsed as any).text;
        if (typeof textValue === "string") return textValue;
      }
      if (Array.isArray(parsed)) {
        const firstText = parsed.find(
          item =>
            item &&
            typeof item === "object" &&
            item.type === "text" &&
            typeof item.text === "string"
        );
        if (firstText) return firstText.text as string;
      }
    } catch (_) {
      // not JSON, fall through
    }
    return raw;
  };

  // Show login prompt if no auth
  if (!authToken) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">Authentication required</p>
          <Button
            onClick={() => (window.location.href = "/login")}
            className="bg-purple-600 hover:bg-purple-700"
          >
            Log in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="h-full flex flex-col"
      style={{ backgroundColor: isDark ? "#1A1C25" : undefined }}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-purple-500" />
            <h2 className="font-semibold text-foreground">AI Assistant</h2>
          </div>
          <div className="flex items-center space-x-2">
            {/* Connection Status */}
            {isConnected ? (
              <div className="flex items-center space-x-1 text-green-400">
                <Wifi className="h-4 w-4" />
                <span className="text-xs">Connected</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-red-400">
                <WifiOff className="h-4 w-4" />
                <span className="text-xs">Disconnected</span>
              </div>
            )}
          </div>
        </div>

        {/* Connection Error */}
        {connectionError && (
          <div className="mt-2 p-2 bg-red-900/20 border border-red-500/20 rounded">
            <div className="flex items-center justify-between">
              <span className="text-red-400 text-xs">{connectionError}</span>
              {connectionError.includes("Authentication") ? (
                <Button
                  onClick={() => (window.location.href = "/login")}
                  size="sm"
                  variant="outline"
                  className="text-xs h-6"
                >
                  Log in
                </Button>
              ) : (
                <Button
                  onClick={retryConnection}
                  size="sm"
                  variant="outline"
                  className="text-xs h-6"
                >
                  Retry
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 mb-2">
                Ready to help with your project!
              </p>
              <p className="text-sm text-gray-500">
                Ask questions about your code, request changes, or get
                explanations.
              </p>
            </div>
          )}

          {messages.map(message => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.type === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {message.type === "ai" && (
                <Avatar className="h-8 w-8 bg-purple-600">
                  <AvatarFallback>
                    <Bot className="h-4 w-4 text-white" />
                  </AvatarFallback>
                </Avatar>
              )}

              <div
                className={`max-w-[80%] rounded-lg p-3 ${
                  message.type === "user"
                    ? "bg-purple-600 text-white"
                    : isDark
                      ? "bg-gray-700 text-gray-100"
                      : "bg-gray-100 text-gray-900"
                }`}
              >
                {/* Message body - render tool call UI if applicable */}
                <div className="text-sm whitespace-pre-wrap">
                  {message.type === "ai" &&
                  message.responseType === "TOOL_CALL" ? (
                    <ToolCallView content={message.content} />
                  ) : (
                    extractTextFromContent(message.content)
                  )}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs opacity-70">
                    {formatTime(message.timestamp)}
                  </span>
                  {message.type === "ai" && message.model && (
                    <span className="text-xs opacity-70">{message.model}</span>
                  )}
                </div>
                {/* Removed token and cost display for cleaner AI responses */}
              </div>

              {message.type === "user" && (
                <Avatar className="h-8 w-8 bg-blue-600">
                  <AvatarFallback>
                    <User className="h-4 w-4 text-white" />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}

          {/* AI Typing Indicator */}
          {isAITyping && (
            <div className="flex items-start space-x-3">
              <Avatar className="h-8 w-8 bg-purple-600">
                <AvatarFallback>
                  <Bot className="h-4 w-4 text-white" />
                </AvatarFallback>
              </Avatar>
              <div
                className={`rounded-lg p-3 ${isDark ? "bg-gray-700" : "bg-gray-100"}`}
              >
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex space-x-2">
          <Input
            value={newMessage}
            onChange={e => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask about your project..."
            className="flex-1 border border-gray-600 bg-gray-800 text-white placeholder:text-gray-400"
            disabled={isLoading || !isConnected || !isAuthenticated}
          />
          <Button
            onClick={sendMessage}
            size="icon"
            className="shrink-0 bg-purple-600 hover:bg-purple-700"
            disabled={
              isLoading ||
              !isConnected ||
              !isAuthenticated ||
              !newMessage.trim()
            }
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>

        {(!isConnected || !isAuthenticated) && (
          <div className="mt-2 text-center">
            <span className="text-xs text-red-400">
              {!isAuthenticated
                ? "Authentication required - please log in"
                : "Disconnected - messages will be sent when connection is restored"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeChat;

// Helper component to render TOOL_CALL summaries from stringified content
const ToolCallView: React.FC<{ content: string }> = ({ content }) => {
  type ToolCall = {
    name?: string;
    tool?: string;
    arguments?: any;
    input?: any;
    params?: any;
  };

  const parseContentToCalls = (
    raw: string
  ): { toolName: string; args: any }[] => {
    try {
      const parsed = JSON.parse(raw);

      const toPair = (
        item: ToolCall
      ): { toolName: string; args: any } | null => {
        const toolName = (item?.tool || item?.name) as string | undefined;
        if (!toolName) return null;
        const args = item?.arguments ?? item?.input ?? item?.params ?? {};
        return { toolName, args };
      };

      if (Array.isArray(parsed)) {
        return parsed.map(toPair).filter(Boolean) as {
          toolName: string;
          args: any;
        }[];
      }

      if (parsed && typeof parsed === "object") {
        if (Array.isArray((parsed as any).calls)) {
          return ((parsed as any).calls as ToolCall[])
            .map(toPair)
            .filter(Boolean) as { toolName: string; args: any }[];
        }
        const single = toPair(parsed as ToolCall);
        if (single) return [single];
      }
    } catch (_) {
      // If parsing fails, fall back to raw content
    }
    return [];
  };

  const importantParam = (
    toolName: string,
    args: Record<string, any>
  ): string => {
    switch (toolName) {
      case "pretty-search-files":
        return args?.query ?? "";
      case "pretty-write":
      case "pretty-view":
      case "pretty-line-replace":
      case "pretty-delete":
      case "pretty-check-file":
        return args?.file_path ?? "";
      case "pretty-rename":
        if (args?.original_file_path && args?.new_file_path)
          return `${args.original_file_path} → ${args.new_file_path}`;
        return args?.original_file_path ?? "";
      case "pretty-add-dependency":
      case "pretty-remove-dependency":
        return args?.package ?? "";
      case "pretty-get-image":
        return args?.count
          ? `${args.query ?? ""} (${args.count})`
          : (args?.query ?? "");
      case "pretty-run-command":
        return args?.command ?? "";
      case "pretty-list-directory":
        return args?.path ?? "";
      case "pretty-check-build":
        return args?.build_type ?? "";
      default:
        // Fallback to first primitive value
        const firstKey = Object.keys(args || {}).find(
          k => typeof args[k] !== "object"
        );
        return firstKey ? String(args[firstKey]) : "";
    }
  };

  const toolCalls = parseContentToCalls(content);

  if (!toolCalls.length) {
    return <div className="text-sm whitespace-pre-wrap">{content}</div>;
  }

  return (
    <div className="space-y-2">
      {toolCalls.map((call, idx) => (
        <div key={idx} className="flex items-center flex-wrap gap-2 text-xs">
          <span className="px-2 py-0.5 rounded bg-purple-600/20 text-purple-300 border border-purple-500/30">
            {call.toolName}
          </span>
          {(() => {
            const value = importantParam(call.toolName, call.args);
            return (
              <span className="px-2 py-0.5 rounded bg-gray-500/20 border border-gray-500/30 text-gray-200 max-w-full truncate">
                {value || "—"}
              </span>
            );
          })()}
        </div>
      ))}
    </div>
  );
};
