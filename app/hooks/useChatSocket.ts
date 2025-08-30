import { io, Socket } from 'socket.io-client';
import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { v4 as uuid } from 'uuid';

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
  // Indicates whether the AI message is a normal completion or a tool call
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
  const joinedProjectsRef = useRef<Set<string>>(new Set());
  const inFlightRef = useRef<Map<string, number>>(new Map()); // requestId -> timestamp
  const lastUserPromptRef = useRef<string | null>(null);
  const handlersBoundRef = useRef<boolean>(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Initialize single WebSocket connection
  useEffect(() => {
    if (!token) return;

    // Only create socket if it doesn't exist
    if (!socketRef.current) {
      console.log('🔗 Creating new WebSocket connection...');
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

      const socket = io(backendUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
      });

      socketRef.current = socket;
    }

    const socket = socketRef.current;

    // Bind event handlers only once
    if (!handlersBoundRef.current) {
      handlersBoundRef.current = true;
      console.log('📡 Binding WebSocket event handlers...');

      socket.on('connect', () => {
        const socketId = socket.id;
        console.log('✅ Socket connected:', socketId);
        setIsConnected(true);
        onConnectionChange?.(true);
      });

      socket.on('disconnect', (reason) => {
        console.log('❌ Socket disconnected:', reason);
        setIsConnected(false);
        onConnectionChange?.(false);

        // Clear in-flight requests on disconnect
        inFlightRef.current.clear();
      });

      socket.on('connect_error', (error) => {
        console.error('❌ Connection error:', error);
        setIsConnected(false);
        onConnectionChange?.(false);
        onError?.(error.message);
      });

      // Chat event handlers
      socket.on('chat-history', (data: { messages: ChatMessage[], projectId?: string }) => {
        console.log(`📋 Received ${data.messages.length} messages for project ${data.projectId}`);
        onChatHistory?.(data.messages);
      });

      socket.on('new-message', (data: { message: ChatMessage, type: 'user' | 'ai' }) => {
        console.log(`💬 New ${data.type} message:`, data.message);
        onNewMessage?.(data);
      });

      socket.on('ai-typing', (data: { isTyping: boolean, projectId?: string }) => {
        console.log(`⌨️ AI typing: ${data.isTyping} for project: ${data.projectId}`);
        onAITyping?.(data.isTyping);
      });

      socket.on('error', (data: { message: string }) => {
        console.error('❌ Socket error:', data.message);
        onError?.(data.message);
      });
    }

    // Cleanup function - DO NOT disconnect socket on unmount
    // Let it persist for the session
    return () => {
      console.log('🧹 Component unmounting, keeping socket alive...');
      // Do not disconnect - socket stays alive for the session
    };
  }, [token, onChatHistory, onNewMessage, onAITyping, onConnectionChange, onError]);

  // Handle project room joining with deduplication
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !projectId || !isConnected) return;

    // Only join if we haven't joined this project yet
    if (!joinedProjectsRef.current.has(projectId)) {
      console.log(`🚪 Joining project room: ${projectId}`);
      joinedProjectsRef.current.add(projectId);
      socket.emit('join-project', { projectId });
    } else {
      console.log(`✅ Already joined project room: ${projectId}`);
    }

    // Cleanup: remove from joined projects when projectId changes
    return () => {
      if (joinedProjectsRef.current.has(projectId)) {
        console.log(`🚪 Leaving project room: ${projectId}`);
        socket?.emit('leave-project', { projectId });
        joinedProjectsRef.current.delete(projectId);
      }
    };
  }, [projectId, isConnected]);

  // Idempotent message sending with guards
  const sendMessage = useCallback((prompt: string) => {
    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      console.warn('⚠️ Socket not connected, cannot send message');
      onError?.('Not connected to chat server');
      return Promise.reject(new Error('Not connected'));
    }

    if (!prompt?.trim()) {
      console.warn('⚠️ Empty message, not sending');
      return Promise.reject(new Error('Empty message'));
    }

    // Avoid re-sending the exact same prompt back (e.g., if server echoes content that triggers UI resend)
    if (lastUserPromptRef.current && lastUserPromptRef.current === prompt) {
      console.warn('⚠️ Ignoring duplicate prompt equal to last sent');
      return Promise.reject(new Error('Duplicate prompt'));
    }

    if (isLoading) {
      console.warn('⚠️ Previous message still sending, ignoring new send request');
      return Promise.reject(new Error('Previous message still sending'));
    }

    // Create unique requestId
    const requestId = uuid();
    console.log(`📤 Sending message with requestId: ${requestId}`, {
      prompt: prompt.substring(0, 50) + '...',
      projectId
    });

    // Check if this exact request is already in flight
    if (inFlightRef.current.has(requestId)) {
      console.warn('⚠️ Duplicate requestId detected, ignoring');
      return Promise.reject(new Error('Duplicate request'));
    }

    // Mark as in-flight
    inFlightRef.current.set(requestId, Date.now());
    setIsLoading(true);
    lastUserPromptRef.current = prompt;

    return new Promise<void>((resolve, reject) => {
      // Send with acknowledgment callback
      socket.emit(
        'send-message',
        {
          message: { prompt, projectId },
          requestId
        },
        (ack?: { ok?: boolean; error?: string; messageId?: string }) => {
          // Remove from in-flight
          inFlightRef.current.delete(requestId);
          setIsLoading(false);

          if (ack?.ok) {
            console.log(`✅ Message sent successfully, requestId: ${requestId}, messageId: ${ack.messageId}`);
            resolve();
          } else if (ack?.error) {
            console.error(`❌ Message send failed, requestId: ${requestId}, error:`, ack.error);
            onError?.(ack.error);
            reject(new Error(ack.error));
          } else {
            console.log(`📤 Message sent (no ack), requestId: ${requestId}`);
            resolve();
          }
        }
      );

      // Safety timeout to clear guard if no ack received
      setTimeout(() => {
        if (inFlightRef.current.has(requestId)) {
          console.warn(`⏰ Timeout waiting for ack, requestId: ${requestId}`);
          inFlightRef.current.delete(requestId);
          setIsLoading(false);
          reject(new Error('Send timeout'));
        }
      }, 15000);
    });
  }, [projectId, isLoading, onError]);

  // Cleanup in-flight requests periodically
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      const timeout = 30000; // 30 seconds

      for (const [requestId, timestamp] of inFlightRef.current.entries()) {
        if (now - timestamp > timeout) {
          console.warn(`🧹 Cleaning up stale in-flight request: ${requestId}`);
          inFlightRef.current.delete(requestId);
        }
      }
    }, 10000); // Cleanup every 10 seconds

    return () => clearInterval(cleanup);
  }, []);

  return {
    sendMessage,
    isConnected,
    isLoading,
    // Expose socket for debugging (optional)
    socket: socketRef.current,
  };
}
