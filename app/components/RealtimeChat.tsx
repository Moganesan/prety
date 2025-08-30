// WebSocket-Only Chat Component - Fully Authenticated Solution
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import { Send, Bot, User, Loader2, Wifi, WifiOff, AlertCircle } from "lucide-react";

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
  projectId: string; // Required - no general chat
  isDark?: boolean;
}

const RealtimeChat: React.FC<RealtimeChatProps> = ({ projectId, isDark = true }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [authToken, setAuthToken] = useState<string>('');
  const [connectionError, setConnectionError] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get auth token from cookies and decode user info
  useEffect(() => {
    const token = document?.cookie
      ?.split("; ")
      ?.find(row => row.startsWith("auth="))
      ?.split("=")[1];
    
    if (token) {
      setAuthToken(token);
      setIsAuthenticated(true); // Set authenticated if we have a valid token
    } else {
      setConnectionError('No authentication token found');
      setIsAuthenticated(false);
    }
  }, []);

  // Initialize WebSocket connection with authentication
  useEffect(() => {
    if (!authToken || !projectId) {
      return;
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    
    console.log('🔗 Connecting to WebSocket with authentication...');
    const newSocket = io(backendUrl, {
      auth: {
        token: authToken
      },
      transports: ['websocket', 'polling']
    });

    // Connection events
    newSocket.on('connect', () => {
      console.log('✅ Connected to WebSocket');
      setIsConnected(true);
      setConnectionError('');
      
      // Join project room (userId is handled automatically by backend authentication)
      newSocket.emit('join-project', { projectId });
      console.log(`🚪 Joining project room: ${projectId}`);
    });

    newSocket.on('disconnect', (reason) => {
      console.log(`❌ Disconnected: ${reason}`);
      setIsConnected(false);
      
      if (reason === 'io server disconnect') {
        // Server disconnected, try to reconnect
        newSocket.connect();
      }
    });

    newSocket.on('connect_error', (error) => {
      console.error('❌ Connection error:', error);
      setIsConnected(false);
      
      // Handle authentication errors specifically
      if (error.message.includes('Authentication') || error.message.includes('jwt') || error.message.includes('token')) {
        setIsAuthenticated(false);
        setConnectionError('Authentication failed - please log in again');
      } else {
        setConnectionError(`Connection failed: ${error.message}`);
      }
    });

    // Chat events
    newSocket.on('chat-history', (data: { messages: ChatMessage[], projectId?: string }) => {
      console.log(`📋 Received ${data.messages.length} messages for project ${data.projectId}`);
      setMessages(data.messages);
    });

    newSocket.on('new-message', (data: { message: ChatMessage, type: 'user' | 'ai' }) => {
      console.log(`💬 New ${data.type} message:`, data.message);
      setMessages(prev => {
        // Avoid duplicates
        const exists = prev.some(msg => msg.id === data.message.id);
        if (exists) return prev;
        return [...prev, data.message];
      });
    });

    newSocket.on('ai-typing', (data: { isTyping: boolean, projectId?: string }) => {
      console.log(`⌨️ AI typing: ${data.isTyping} for project: ${data.projectId}`);
      setIsAITyping(data.isTyping);
    });

    newSocket.on('error', (data: { message: string }) => {
      console.error('❌ Socket error:', data.message);
      setConnectionError(data.message);
      
      // Handle authentication errors
      if (data.message.includes('Authentication required')) {
        setIsAuthenticated(false);
        setConnectionError('Authentication required - please log in again');
      }
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      console.log('🧹 Cleaning up WebSocket connection...');
      newSocket.emit('leave-project', { projectId });
      newSocket.close();
    };
  }, [authToken, projectId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAITyping]);

  // Send message via WebSocket (userId handled automatically by backend authentication)
  const sendMessage = async () => {
    if (!socket || !newMessage.trim() || isLoading || !isConnected || !isAuthenticated) return;

    setIsLoading(true);
    try {
      console.log(`📤 Sending message: ${newMessage.substring(0, 50)}...`);
      socket.emit('send-message', {
        message: {
          prompt: newMessage,
          projectId
        }
      });

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      setConnectionError('Failed to send message');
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

  // Retry connection
  const retryConnection = () => {
    if (socket) {
      socket.connect();
    }
  };

  // Format timestamp
  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Show login prompt if no auth
  if (!authToken) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">Authentication required</p>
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
              {connectionError.includes('Authentication') ? (
                <Button
                  onClick={() => window.location.href = '/login'}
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
              <p className="text-gray-400 mb-2">Ready to help with your project!</p>
              <p className="text-sm text-gray-500">
                Ask questions about your code, request changes, or get explanations.
              </p>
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
            placeholder="Ask about your project..."
            className="flex-1 border border-gray-600 bg-gray-800 text-white placeholder:text-gray-400"
            disabled={isLoading || !isConnected || !isAuthenticated}
          />
          <Button 
            onClick={sendMessage} 
            size="icon" 
            className="shrink-0 bg-purple-600 hover:bg-purple-700"
            disabled={isLoading || !isConnected || !isAuthenticated || !newMessage.trim()}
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
                : "Disconnected - messages will be sent when connection is restored"
              }
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealtimeChat;