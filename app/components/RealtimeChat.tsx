/* eslint-disable @typescript-eslint/no-explicit-any */
// WebSocket-Only Chat Component - Fully Authenticated Solution
"use client";

import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
import { usePricingModal } from "@/app/providers/pricing-modal";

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
  isInputDisabled?: boolean;
}

const RealtimeChat: React.FC<RealtimeChatProps> = ({
  projectId,
  isDark = true,
  isInputDisabled = false,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const [authToken, setAuthToken] = useState<string>("");
  const [connectionError, setConnectionError] = useState<string>("");
  const [insufficientCreditsActive, setInsufficientCreditsActive] =
    useState(false);
  const [insufficientMessage, setInsufficientMessage] = useState<string>("");
  const [showCreditsBanner, setShowCreditsBanner] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { openPricingModal } = usePricingModal();

  // Use the custom hook for WebSocket management
  const {
    sendMessage: sendSocketMessage,
    isConnected,
    isLoading,
  } = useChatSocket({
    projectId,
    token: authToken,
    onChatHistory: setMessages,
    onNewMessage: data => {
      setMessages(prev => {
        const exists = prev.some(msg => msg.id === data.message.id);
        if (exists) return prev;
        return [...prev, data.message];
      });
    },
    onAITyping: setIsAITyping,
    onConnectionChange: connected => {
      if (connected) setConnectionError("");
    },
    onError: error => {
      const lower = (error || "").toLowerCase();
      const isInsufficient =
        lower.includes("insufficient credits") && lower.includes("minimum 0.5");
      if (isInsufficient) {
        // Persist error UI and disable input
        setInsufficientCreditsActive(true);
        setShowCreditsBanner(true);
        setInsufficientMessage(error);
        setIsAITyping(false);
        // Optional telemetry
        try {
          console.log("analytics", {
            event: "insufficient_credits_notice_shown",
          });
        } catch {}
        return;
      }

      if (
        lower.includes("authentication") ||
        lower.includes("jwt") ||
        lower.includes("token")
      ) {
        setIsAuthenticated(false);
        setConnectionError("Authentication failed - please log in again");
      } else {
        setConnectionError(error);
      }
    },
  });

  const subscriptionErrorActive = (connectionError || "")
    .toLowerCase()
    .includes("subscription");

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

  // Clear insufficient state when returning from /pricing via focus
  useEffect(() => {
    const onFocus = () => {
      if (sessionStorage.getItem("navigated_to_pricing")) {
        sessionStorage.removeItem("navigated_to_pricing");
        setInsufficientCreditsActive(false);
        setShowCreditsBanner(false);
        setInsufficientMessage("");
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  // Send message
  const sendMessage = async () => {
    if (insufficientCreditsActive) {
      // Do not clear input; show inline helper via banner below
      return;
    }
    if (
      !newMessage.trim() ||
      isLoading ||
      isAITyping ||
      !isConnected ||
      !isAuthenticated ||
      connectionError
    )
      return;

    const messageToSend = newMessage.trim();
    setNewMessage("");

    try {
      await sendSocketMessage(messageToSend);
    } catch {
      setNewMessage(messageToSend); // Restore message on error
      setConnectionError("Failed to send message");
    }
  };

  // Full Markdown rendering via react-markdown + remark-gfm
  const renderMarkdown = (text: string): React.ReactNode => {
    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: (props) => (
            <a
              {...props}
              target="_blank"
              rel="noreferrer"
              className="underline text-purple-300 hover:text-purple-200"
            />
          ),
          code: (props) => {
            const { inline, className, children, ...rest } = props as any;
            const isInline = inline || !String(children).includes("\n");
            return isInline ? (
              <code
                className={`${isDark ? "bg-gray-800 text-gray-200" : "bg-gray-200 text-gray-900"} px-1 py-0.5 rounded`}
                {...rest}
              >
                {children}
              </code>
            ) : (
              <pre
                className={`${isDark ? "bg-gray-800 text-gray-100" : "bg-gray-100 text-gray-900"} p-2 rounded overflow-auto`}
              >
                <code className={className} {...rest}>
                  {children}
                </code>
              </pre>
            );
          },
          p: (props) => (
            <p className="leading-relaxed my-1 first:mt-0 last:mb-0" {...props} />
          ),
          ul: (props) => (
            <ul className="list-disc ml-6 space-y-0" {...props} />
          ),
          ol: (props) => (
            <ol className="list-decimal ml-6 space-y-0" {...props} />
          ),
          li: (props) => (
            <li className="my-0 py-0 leading-relaxed" {...props} />
          ),
          blockquote: (props) => (
            <blockquote
              className={`${isDark ? "border-l-4 border-gray-600 bg-gray-800/50" : "border-l-4 border-gray-300 bg-gray-100"} pl-3 py-1 my-2 rounded`}
              {...props}
            />
          ),
          hr: () => (
            <div className={`${isDark ? "border-gray-700" : "border-gray-300"} my-2 border-t`} />
          ),
          h1: props => <h1 className="text-xl font-bold" {...props} />,
          h2: props => <h2 className="text-lg font-semibold" {...props} />,
          h3: props => <h3 className="text-base font-semibold" {...props} />,
          table: props => (
            <div className="overflow-x-auto my-0.5">
              <table className="w-full text-sm" {...props} />
            </div>
          ),
          th: props => (
            <th
              className={`${isDark ? "bg-gray-800" : "bg-gray-100"} px-2 py-1 text-left font-medium`}
              {...props}
            />
          ),
          td: props => <td className="px-2 align-top" {...props} />,
        }}
      >
        {text}
      </ReactMarkdown>
    );
  };

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Retry connection
  const retryConnection = () => {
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
    } catch {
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

        {/* Insufficient Credits Banner */}
        {showCreditsBanner && (
          <div className="mt-3 p-3 bg-yellow-900/30 border border-yellow-600/40 rounded">
            <div className="flex items-start justify-between gap-3">
              <div className="text-left">
                <div className="text-sm font-semibold text-yellow-300">
                  Insufficient credits
                </div>
                <div className="text-xs text-yellow-200 mt-1">
                  {(() => {
                    const m = insufficientMessage;
                    const match =
                      /You have\s+([0-9]*\.?[0-9]+)\s+credits/i.exec(m || "");
                    if (match) {
                      return `You have ${match[1]} credits remaining. Minimum 0.5 required to chat.`;
                    }
                    return (
                      m ||
                      "You are out of credits. Minimum 0.5 required to chat."
                    );
                  })()}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  className="h-7 bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={() => {
                    openPricingModal({
                      title: "Insufficient credits",
                      description:
                        insufficientMessage ||
                        "Choose a plan to get more credits.",
                    });
                  }}
                >
                  Buy credits
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs border-yellow-700 text-yellow-200"
                  onClick={() => setShowCreditsBanner(false)}
                >
                  Dismiss
                </Button>
              </div>
            </div>
            <div className="text-[11px] text-yellow-300 mt-2">
              Minimum 0.5 credits required to chat.
            </div>
          </div>
        )}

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
              ) : subscriptionErrorActive ? (
                <Button
                  onClick={() =>
                    openPricingModal({
                      title: "No active subscription",
                      description:
                        connectionError ||
                        "Choose a plan to continue chatting.",
                    })
                  }
                  size="sm"
                  className="text-xs h-6 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Buy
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
        <div className="space-y-2">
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
                className={`max-w-[80%] rounded-lg p-2 ${
                  message.type === "user"
                    ? "bg-purple-600 text-white"
                    : isDark
                      ? "bg-gray-700 text-gray-100"
                      : "bg-gray-100 text-gray-900"
                }`}
              >
                {/* Message body - render tool call UI if applicable */}
                <div className="text-sm">
                  {message.type === "ai" && message.responseType === "TOOL_CALL" ? (
                    <ToolCallView content={message.content} />
                  ) : (
                    renderMarkdown(extractTextFromContent(message.content))
                  )}
                </div>
                <div className="flex items-center justify-between mt-1">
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
                className={`rounded-lg p-2 ${isDark ? "bg-gray-700" : "bg-gray-100"}`}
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
            disabled={
              isLoading ||
              isAITyping ||
              !isConnected ||
              !isAuthenticated ||
              insufficientCreditsActive ||
              !!connectionError ||
              isInputDisabled
            }
          />
          <Button
            onClick={sendMessage}
            size="icon"
            className="shrink-0 bg-purple-600 hover:bg-purple-700"
            disabled={
              isLoading ||
              isAITyping ||
              !isConnected ||
              !isAuthenticated ||
              !newMessage.trim() ||
              insufficientCreditsActive ||
              !!connectionError ||
              isInputDisabled
            }
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>

        {(!isConnected || !isAuthenticated || insufficientCreditsActive) && (
          <div className="mt-2 text-center">
            <span className="text-xs text-red-400">
              {insufficientCreditsActive
                ? "Minimum 0.5 credits required to chat."
                : !isAuthenticated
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
    } catch {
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
