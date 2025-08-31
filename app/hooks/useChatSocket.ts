import { io, Socket } from 'socket.io-client';
import { useEffect, useRef, useState, useCallback } from 'react';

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
  responseType?: 'COMPLETION' | 'TOOL_CALL' | string;
}

interface UseChatSocketProps {
  projectId: string;
  token: string;
  onChatHistory?: (messages: ChatMessage[]) => void;
  onNewMessage?: (data: { message: ChatMessage; type: 'user' | 'ai' }) => void;
  onAITyping?: (isTyping: boolean) => void;
  onConnectionChange?: (isConnected: boolean) => void;
  onError?: (error: string) => void;
}

export function useChatSocket({
  projectId,
  token,
  onChatHistory,
  onNewMessage,
  onAITyping,
  onConnectionChange,
  onError,
}: UseChatSocketProps) {
  const socketRef = useRef<Socket | null>(null);
  const initRef = useRef<boolean>(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize WebSocket connection once
  useEffect(() => {
    if (!token || initRef.current) return;

    initRef.current = true;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

    const socket = io(backendUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket.id);
      setIsConnected(true);
      onConnectionChange?.(true);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
      setIsConnected(false);
      onConnectionChange?.(false);
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Connection error:', error);
      setIsConnected(false);
      onConnectionChange?.(false);
      onError?.(error.message);
    });

    socket.on('chat-history', (data: { messages: ChatMessage[] }) => {
      console.log(`📋 Received ${data.messages.length} messages`);
      onChatHistory?.(data.messages);
    });

    socket.on('new-message', (data: { message: ChatMessage; type: 'user' | 'ai' }) => {
      console.log(`💬 New ${data.type} message:`, data.message);
      onNewMessage?.(data);
    });

    socket.on('ai-typing', (data: { isTyping: boolean }) => {
      console.log(`⌨️ AI typing: ${data.isTyping}`);
      onAITyping?.(data.isTyping);
    });

    socket.on('error', (data: { message: string }) => {
      console.error('❌ Socket error:', data.message);
      onError?.(data.message);
    });

    return () => {
      console.log('🧹 Cleaning up socket connection');
      socket.disconnect();
      socketRef.current = null;
      initRef.current = false;
    };
  }, [token]);

  // Join project room
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !projectId || !isConnected) return;

    console.log(`🚪 Joining project: ${projectId}`);
    socket.emit('join-project', { projectId });

    return () => {
      console.log(`🚪 Leaving project: ${projectId}`);
      socket.emit('leave-project', { projectId });
    };
  }, [projectId, isConnected]);

  // Send message
  const sendMessage = useCallback((prompt: string) => {
    const socket = socketRef.current;

    if (!socket?.connected) {
      onError?.('Not connected to chat server');
      return Promise.reject(new Error('Not connected'));
    }

    if (!prompt?.trim()) {
      return Promise.reject(new Error('Empty message'));
    }

    if (isLoading) {
      console.warn('⚠️ Already sending message, please wait');
      return Promise.reject(new Error('Already sending'));
    }

    console.log(`📤 Sending message: ${prompt.substring(0, 50)}...`);
    setIsLoading(true);

    socket.emit('send-message', {
      message: { prompt, projectId }
    });

    setTimeout(() => {
      setIsLoading(false);
    }, 500);

    return Promise.resolve();
  }, [projectId, isLoading, onError]);

  return {
    sendMessage,
    isConnected,
    isLoading,
  };
}