// Fixed RealtimeChat component with proper authentication and debugging

"use client";
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Send, Bot, User, Loader2, Wifi, WifiOff } from "lucide-react";

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  projectId?: string;
  userId: string;
  model?: string;
  inputTokens?: number;
  outputTokens?: number;
  cost?: number;
}

interface RealtimeChatProps {
  projectId?: string;
  isDark?: boolean;
}

// Helper function to decode JWT and get user info
const decodeJWT = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

const RealtimeChat: React.FC<RealtimeChatProps> = ({ projectId, isDark = true }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [authToken, setAuthToken] = useState<string>('');
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Add debug logging helper
  const addDebugLog = useCallback((message: string) => {
    console.log(`[DEBUG] ${message}`);
    setDebugInfo(prev => [...prev.slice(-4), `${new Date().toLocaleTimeString()}: ${message}`]);
  }, []);

  // Get auth token from cookies and decode to get real userId
  useEffect(() => {
    const token = document?.cookie
      ?.split("; ")
      ?.find(row => row.startsWith("auth="))
      ?.split("=")[1];
    
    if (token) {
      setAuthToken(token);
      
      // Decode JWT to get real user info
      const decoded = decodeJWT(token);
      if (decoded && decoded.sub) {
        setUserId(decoded.sub); // Usually 'sub' contains user ID
        addDebugLog(`Decoded user ID: ${decoded.sub}`);
      } else if (decoded && decoded.id) {
        setUserId(decoded.id);
        addDebugLog(`Decoded user ID: ${decoded.id}`);
      } else {
        addDebugLog('Failed to decode user ID from JWT');
        console.log('JWT payload:', decoded);
      }
    } else {
      addDebugLog('No auth token found in cookies');
    }
  }, [addDebugLog]);

  // Load initial chat history via REST API
  const loadChatHistory = useCallback(async () => {
    if (!authToken || !userId) return;

    // Only load chat history if we have a projectId
    if (!projectId) {
      addDebugLog('No projectId provided - chat history not available for general chat');
      return;
    }

    try {
      addDebugLog(`Loading chat history for project: ${projectId}`);
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      
      // Use project-specific endpoint
      const endpoint = `/api/chat/history/${projectId}`;
      
      const response = await fetch(`${backendUrl}${endpoint}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const history = await response.json();
      addDebugLog(`Loaded ${history.length} messages for project ${projectId}`);
      setMessages(history);
    } catch (error) {
      addDebugLog(`Failed to load chat history: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Error loading chat history:', error);
    }
  }, [authToken, userId, projectId, addDebugLog]);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!authToken || !userId) {
      addDebugLog('Waiting for auth token and user ID...');
      return;
    }

    addDebugLog('Initializing WebSocket connection...');
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    
    const newSocket = io(backendUrl, {
      auth: {
        token: authToken
      },
      transports: ['websocket', 'polling']
    });

    // Connection events
    newSocket.on('connect', () => {
      addDebugLog('✅ Connected to WebSocket');
      setIsConnected(true);
      
      // Only join project room if projectId exists
      if (projectId) {
        addDebugLog(`Joining project room: ${projectId}`);
        newSocket.emit('join-project', { projectId, userId });
        
        // Load initial chat history via REST API as backup
        loadChatHistory();
      } else {
        addDebugLog('No projectId - project-specific chat required');
        // Chat system requires projectId - no general chat available
      }
    });

    newSocket.on('disconnect', (reason) => {
      addDebugLog(`❌ Disconnected: ${reason}`);
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      addDebugLog(`Connection error: ${error.message}`);
      setIsConnected(false);
    });

    // Chat events
    newSocket.on('chat-history', (data: { messages: ChatMessage[], projectId?: string }) => {
      addDebugLog(`📋 Received ${data.messages.length} messages via WebSocket`);
      console.log('Full chat history data:', data);
      setMessages(data.messages);
    });

    newSocket.on('new-message', (data: { message: ChatMessage, type: 'user' | 'ai' }) => {
      addDebugLog(`💬 New ${data.type} message received`);
      console.log('New message data:', data);
      setMessages(prev => {
        // Avoid duplicates
        const exists = prev.some(msg => msg.id === data.message.id);
        if (exists) return prev;
        return [...prev, data.message];
      });
    });

    newSocket.on('ai-typing', (data: { isTyping: boolean, projectId?: string }) => {
      addDebugLog(`🤖 AI typing: ${data.isTyping}`);
      setIsAITyping(data.isTyping);
    });

    newSocket.on('error', (data: { message: string }) => {
      addDebugLog(`❌ Socket error: ${data.message}`);
      console.error('Socket error:', data);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      if (projectId) {
        newSocket.emit('leave-project', { projectId });
      }
      newSocket.close();
    };
  }, [authToken, userId, projectId, addDebugLog, loadChatHistory]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAITyping]);

  // Send message via WebSocket
  const sendMessage = async () => {
    if (!socket || !newMessage.trim() || isLoading || !userId) return;

    setIsLoading(true);
    addDebugLog(`Sending message: "${newMessage.substring(0, 20)}..."`);
    
    try {
      // Send via WebSocket
      socket.emit('send-message', {
        userId,
        message: {
          prompt: newMessage,
          projectId
        }
      });

      setNewMessage('');
      addDebugLog('Message sent via WebSocket');
    } catch (error) {
      addDebugLog(`Error sending message: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Alternative: Send via REST API (fallback)
  const sendMessageREST = async () => {
    if (!newMessage.trim() || isLoading || !authToken) return;

    setIsLoading(true);
    addDebugLog('Sending message via REST API...');
    
    try {
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/chat/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({
          prompt: newMessage,
          projectId
        })
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const result = await response.json();
      addDebugLog('Message sent via REST API');
      console.log('REST API result:', result);
      setNewMessage('');
    } catch (error) {
      addDebugLog(`REST API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Error sending message via REST:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Format timestamp
  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!authToken) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Please log in to use the chat</p>
          <Button
            onClick={() => window.location.href = '/login'}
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
      style={{
        backgroundColor: isDark ? "#1A1C25" : undefined,
      }}
    >
      {/* Header with Debug Info */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bot className="h-5 w-5 text-purple-500" />
            <h2 className="font-semibold text-foreground">AI Assistant</h2>
            {projectId && (
              <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                Project: {projectId}
              </span>
            )}
            <span className="text-xs bg-blue-700 text-blue-300 px-2 py-1 rounded">
              User: {userId || 'Loading...'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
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
        
        {/* Debug Info */}
        <div className="mt-2 text-xs text-gray-500">
          <details>
            <summary className="cursor-pointer">Debug Info ({debugInfo.length})</summary>
            <div className="mt-1 space-y-1 max-h-20 overflow-y-auto">
              {debugInfo.map((info, index) => (
                <div key={index}>{info}</div>
              ))}
            </div>
          </details>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Bot className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              {projectId ? (
                <>
                  <p className="text-gray-400 mb-2">Ready to help with your project!</p>
                  <p className="text-sm text-gray-500">
                    Ask questions about your code, request changes, or get explanations.
                  </p>
                  {!isConnected && (
                    <Button
                      onClick={loadChatHistory}
                      className="mt-4 bg-blue-600 hover:bg-blue-700"
                      size="sm"
                    >
                      Reload Chat History
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <p className="text-gray-400 mb-2">Project Required</p>
                  <p className="text-sm text-gray-500">
                    This chat is project-specific. Please select a project to start chatting with AI about your code.
                  </p>
                </>
              )}
            </div>
          )}

          {messages.map((message) => (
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
                <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs opacity-70">
                    {formatTime(message.timestamp)}
                  </span>
                  {message.type === 'ai' && message.model && (
                    <span className="text-xs opacity-70">
                      {message.model}
                    </span>
                  )}
                </div>
                {message.type === 'ai' && (message.inputTokens || message.outputTokens || message.cost) && (
                  <div className="text-xs opacity-60 mt-1 space-x-2">
                    {message.inputTokens && <span>In: {message.inputTokens}</span>}
                    {message.outputTokens && <span>Out: {message.outputTokens}</span>}
                    {message.cost && <span>Cost: ${message.cost.toFixed(4)}</span>}
                  </div>
                )}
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
              <div className={`rounded-lg p-3 ${isDark ? "bg-gray-700" : "bg-gray-100"}`}>
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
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
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={projectId ? "Ask about your project..." : "Select a project to enable chat..."}
            className="flex-1 border border-gray-600 bg-gray-800 text-white placeholder:text-gray-400"
            disabled={isLoading || !userId || !projectId}
          />
          <Button 
            onClick={sendMessage} 
            size="icon" 
            className="shrink-0 bg-purple-600 hover:bg-purple-700"
            disabled={isLoading || !isConnected || !newMessage.trim() || !userId || !projectId}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        {projectId && (
          <div className="mt-2 flex justify-center space-x-4">
            {!isConnected && (
              <button
                onClick={sendMessageREST}
                className="text-xs text-gray-400 hover:text-gray-300 underline"
                disabled={isLoading || !newMessage.trim() || !userId}
              >
                Send via REST API (fallback)
              </button>
            )}
            <button
              onClick={loadChatHistory}
              className="text-xs text-blue-400 hover:text-blue-300 underline"
              disabled={isLoading || !userId}
            >
              Reload History
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeChat;