'use client';

import { useEffect, useRef, useState } from 'react';
import {
  signalRService,
  SignalRNotification,
  SignalRChatMessage,
  SignalRDashboardUpdate,
  SignalRSessionStatusChange,
  SignalRCaseAssignment,
  SignalRCriticalCaseAlert,
} from '@/lib/services/signalr';
import { useAuthStore } from '@/stores/auth-store';

type EventCallback<T> = (data: T) => void;

export interface UseSignalROptions {
  enabled?: boolean;
  autoConnect?: boolean;
}

/**
 * Hook for using SignalR in React components
 * Handles connection lifecycle and event subscriptions
 */
export function useSignalR(options: UseSignalROptions = {}) {
  const { enabled = true, autoConnect = true } = options;
  const { isAuthenticated, user } = useAuthStore();
  const [isConnected, setIsConnected] = useState(false);
  const [status, setStatus] = useState<
    'disconnected' | 'connecting' | 'connected' | 'reconnecting'
  >('disconnected');
  const [error, setError] = useState<Error | null>(null);
  const unsubscribeRef = useRef<Map<string, Set<() => void>>>(new Map());

  // Get access token from cookies (stored as httpOnly cookie by backend)
  const getAccessToken = (): Promise<string> => {
    // In a real scenario, this would be retrieved from the auth store or a secure endpoint
    // For now, we'll return empty string since the axios client is configured
    // with credentials: 'include' so cookies are sent automatically
    return Promise.resolve('');
  };

  // Initialize connection on mount
  useEffect(() => {
    if (!enabled || !autoConnect || !isAuthenticated || !user) {
      return;
    }

    let mounted = true;

    const initializeConnection = async () => {
      try {
        setStatus('connecting');

        // Get access token (or empty string if using cookie-based auth)
        const token = await getAccessToken();

        // Connect to SignalR
        try {
          await signalRService.connect(token);

          if (mounted) {
            setIsConnected(true);
            setStatus('connected');
            setError(null);
          }
        } catch (connectError) {
          if (mounted) {
            const error =
              connectError instanceof Error
                ? connectError
                : new Error('Failed to connect to SignalR');
            setError(error);
            setIsConnected(false);
            setStatus('disconnected');
            console.error('SignalR connection error:', error);
          }
        }
      } catch (err) {
        // Error already handled in try block above
      }
    };

    void initializeConnection();

    // Subscribe to connection events
    const unsubscribeConnected = signalRService.subscribe('connection:connected', () => {
      if (mounted) {
        setIsConnected(true);
        setStatus('connected');
        setError(null);
      }
    });

    const unsubscribeDisconnected = signalRService.subscribe('connection:disconnected', () => {
      if (mounted) {
        setIsConnected(false);
        setStatus('disconnected');
      }
    });

    const unsubscribeReconnecting = signalRService.subscribe('connection:reconnecting', () => {
      if (mounted) {
        setStatus('reconnecting');
      }
    });

    const unsubscribeReconnected = signalRService.subscribe('connection:reconnected', () => {
      if (mounted) {
        setStatus('connected');
        setError(null);
      }
    });

    const unsubscribeError = signalRService.subscribe('connection:error', (err?: unknown) => {
      if (mounted) {
        const error = err instanceof Error ? err : new Error('SignalR connection error');
        setError(error);
        setIsConnected(false);
      }
    });

    // Cleanup on unmount
    return () => {
      mounted = false;
      unsubscribeConnected();
      unsubscribeDisconnected();
      unsubscribeReconnecting();
      unsubscribeReconnected();
      unsubscribeError();
    };
  }, [enabled, autoConnect, isAuthenticated, user]);

  // Cleanup on logout
  useEffect(() => {
    if (!isAuthenticated) {
      void signalRService.disconnect();
      setIsConnected(false);
      setStatus('disconnected');
    }
  }, [isAuthenticated]);

  /**
   * Subscribe to notifications
   */
  const onNotification = (callback: EventCallback<SignalRNotification>) => {
    return subscribeToEvent('notification:received', callback as EventCallback<unknown>);
  };

  /**
   * Subscribe to chat messages
   */
  const onChatMessage = (callback: EventCallback<SignalRChatMessage>) => {
    return subscribeToEvent('chat:message', callback as EventCallback<unknown>);
  };

  /**
   * Subscribe to dashboard updates
   */
  const onDashboardUpdate = (callback: EventCallback<SignalRDashboardUpdate>) => {
    return subscribeToEvent('dashboard:update', callback as EventCallback<unknown>);
  };

  /**
   * Subscribe to session status changes
   */
  const onSessionStatusChange = (callback: EventCallback<SignalRSessionStatusChange>) => {
    return subscribeToEvent('session:statusChanged', callback as EventCallback<unknown>);
  };

  /**
   * Subscribe to case assignments
   */
  const onCaseAssignment = (callback: EventCallback<SignalRCaseAssignment>) => {
    return subscribeToEvent('case:assigned', callback as EventCallback<unknown>);
  };

  /**
   * Subscribe to critical case alerts
   */
  const onCriticalCaseAlert = (callback: EventCallback<SignalRCriticalCaseAlert>) => {
    return subscribeToEvent('critical-case:alert', callback as EventCallback<unknown>);
  };

  /**
   * Generic event subscription
   */
  const subscribe = <T = unknown>(event: string, callback: EventCallback<T>): (() => void) => {
    return subscribeToEvent(event, callback as EventCallback<unknown>);
  };

  /**
   * Send a chat message
   */
  const sendChatMessage = async (conversationId: string, content: string) => {
    if (!isConnected) {
      throw new Error('SignalR is not connected');
    }
    return signalRService.sendChatMessage(conversationId, content);
  };

  /**
   * Mark notification as read
   */
  const markNotificationAsRead = async (notificationId: string) => {
    if (!isConnected) {
      throw new Error('SignalR is not connected');
    }
    return signalRService.markNotificationAsRead(notificationId);
  };

  /**
   * Request dashboard update
   */
  const requestDashboardUpdate = async () => {
    if (!isConnected) {
      throw new Error('SignalR is not connected');
    }
    return signalRService.requestDashboardUpdate();
  };

  /**
   * Helper to subscribe and cleanup
   */
  function subscribeToEvent(event: string, callback: EventCallback<unknown>): () => void {
    const unsubscribe = signalRService.subscribe(event, callback as (data?: unknown) => void);

    // Track for cleanup
    if (!unsubscribeRef.current.has(event)) {
      unsubscribeRef.current.set(event, new Set());
    }
    unsubscribeRef.current.get(event)!.add(unsubscribe);

    return () => {
      unsubscribe();
      unsubscribeRef.current.get(event)?.delete(unsubscribe);
    };
  }

  return {
    // Status
    isConnected,
    status,
    error,

    // Event subscriptions
    onNotification,
    onChatMessage,
    onDashboardUpdate,
    onSessionStatusChange,
    onCaseAssignment,
    onCriticalCaseAlert,
    subscribe,

    // Methods
    sendChatMessage,
    markNotificationAsRead,
    requestDashboardUpdate,
  };
}
