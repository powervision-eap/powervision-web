/* eslint-disable no-console, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument */
'use client';

import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
  IHttpConnectionOptions,
} from '@microsoft/signalr';

// ============================================
// SIGNALR EVENT TYPES
// ============================================

export interface SignalRNotification {
  id: string;
  type: 'case_update' | 'assignment' | 'critical_alert' | 'message';
  title: string;
  message: string;
  relatedId?: string;
  relatedType?: string;
  createdAt: string;
  read: boolean;
}

export interface SignalRChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
  isEdited: boolean;
}

export interface SignalRDashboardUpdate {
  metric: 'active_cases' | 'completed_sessions' | 'avg_utilization' | 'pending_approvals';
  value: number;
  timestamp: string;
}

export interface SignalRSessionStatusChange {
  sessionId: string;
  providerId: string;
  employeeId: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  timestamp: string;
}

export interface SignalRCaseAssignment {
  caseId: string;
  providerId: string;
  providerName: string;
  assignedAt: string;
}

export interface SignalRCriticalCaseAlert {
  caseId: string;
  caseNumber: string;
  riskLevel: 'medium' | 'high' | 'critical';
  riskFactors: string[];
  actionRequired: string;
  createdAt: string;
}

// ============================================
// SIGNALR SERVICE
// ============================================

class SignalRService {
  private connection: HubConnection | null = null;
  private url: string;
  private maxReconnectAttempts: number = 5;
  private reconnectDelayMs: number = 1000;
  private listeners: Map<string, Set<(data?: any) => void>> = new Map();

  constructor() {
    this.url = process.env.NEXT_PUBLIC_SIGNALR_URL || '';
  }

  /**
   * Initialize and connect to SignalR hub
   */
  async connect(accessToken: string): Promise<void> {
    if (!this.url) {
      console.warn('[SignalR] URL not configured. Skipping connection.');
      return;
    }

    if (
      this.connection &&
      (this.connection.state === HubConnectionState.Connected ||
        this.connection.state === HubConnectionState.Connecting)
    ) {
      console.log('[SignalR] Already connected or connecting.');
      return;
    }

    try {
      const options: IHttpConnectionOptions = {
        accessTokenFactory: () => accessToken,
        withCredentials: true,
      };

      this.connection = new HubConnectionBuilder()
        .withUrl(this.url, options)
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              console.error('[SignalR] Max reconnection attempts reached');
              return null;
            }
            const delay = this.reconnectDelayMs * Math.pow(2, retryContext.previousRetryCount);
            console.log(
              `[SignalR] Reconnecting in ${delay}ms (attempt ${retryContext.previousRetryCount + 1})`,
            );
            return Math.min(delay, 30000); // Cap at 30 seconds
          },
        })
        .configureLogging(
          process.env.NEXT_PUBLIC_APP_ENV === 'development'
            ? LogLevel.Information
            : LogLevel.Warning,
        )
        .build();

      // Setup event handlers
      this.connection.onreconnecting(() => {
        console.log('[SignalR] Reconnecting...');
        this.notifyListeners('connection:reconnecting');
      });

      this.connection.onreconnected(() => {
        console.log('[SignalR] Reconnected');
        this.maxReconnectAttempts = 5;
        this.notifyListeners('connection:reconnected');
      });

      this.connection.onclose(() => {
        console.log('[SignalR] Connection closed');
        this.notifyListeners('connection:closed');
      });

      // Register hub methods
      this.registerHubMethods();

      await this.connection.start();
      console.log('[SignalR] Connected successfully');
      this.notifyListeners('connection:connected');
    } catch (error) {
      console.error('[SignalR] Connection failed:', error);
      this.notifyListeners('connection:error', error);
      throw error;
    }
  }

  /**
   * Disconnect from SignalR hub
   */
  async disconnect(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop();
        this.connection = null;
        console.log('[SignalR] Disconnected successfully');
        this.notifyListeners('connection:disconnected');
      } catch (error) {
        console.error('[SignalR] Error disconnecting:', error);
      }
    }
  }

  /**
   * Register server-to-client hub methods
   */
  private registerHubMethods(): void {
    if (!this.connection) return;

    // Notification events
    this.connection.on('ReceiveNotification', (notification: SignalRNotification) => {
      console.log('[SignalR] Notification received:', notification);
      this.notifyListeners('notification:received', notification);
    });

    // Chat messages
    this.connection.on('ReceiveChatMessage', (message: SignalRChatMessage) => {
      console.log('[SignalR] Chat message received:', message);
      this.notifyListeners('chat:message', message);
    });

    // Dashboard updates
    this.connection.on('DashboardUpdate', (update: SignalRDashboardUpdate) => {
      console.log('[SignalR] Dashboard update received:', update);
      this.notifyListeners('dashboard:update', update);
    });

    // Session status changes
    this.connection.on('SessionStatusChanged', (status: SignalRSessionStatusChange) => {
      console.log('[SignalR] Session status changed:', status);
      this.notifyListeners('session:statusChanged', status);
    });

    // Case assignments
    this.connection.on('CaseAssigned', (assignment: SignalRCaseAssignment) => {
      console.log('[SignalR] Case assigned:', assignment);
      this.notifyListeners('case:assigned', assignment);
    });

    // Critical case alerts
    this.connection.on('CriticalCaseAlert', (alert: SignalRCriticalCaseAlert) => {
      console.log('[SignalR] Critical case alert:', alert);
      this.notifyListeners('critical-case:alert', alert);
    });
  }

  /**
   * Subscribe to a SignalR event
   */
  subscribe(event: string, callback: (data?: any) => void): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(event)?.delete(callback);
    };
  }

  /**
   * Unsubscribe from a SignalR event
   */
  unsubscribe(event: string, callback?: (data?: any) => void): void {
    if (callback) {
      this.listeners.get(event)?.delete(callback);
    } else {
      this.listeners.delete(event);
    }
  }

  /**
   * Notify all listeners for an event
   */
  private notifyListeners(event: string, data?: any): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error(`[SignalR] Error in listener for event "${event}":`, error);
        }
      });
    }
  }

  /**
   * Invoke a server method (client-to-server)
   */
  async invoke<T = any>(methodName: string, ...args: any[]): Promise<T> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      throw new Error('[SignalR] Connection is not active');
    }

    try {
      const result = await this.connection.invoke<T>(methodName, ...args);
      return result;
    } catch (error) {
      console.error(`[SignalR] Error invoking method "${methodName}":`, error);
      throw error;
    }
  }

  /**
   * Send a chat message
   */
  async sendChatMessage(conversationId: string, content: string): Promise<SignalRChatMessage> {
    return this.invoke('SendChatMessage', conversationId, content);
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId: string): Promise<void> {
    return this.invoke('MarkNotificationAsRead', notificationId);
  }

  /**
   * Request dashboard update
   */
  async requestDashboardUpdate(): Promise<SignalRDashboardUpdate[]> {
    return this.invoke('GetDashboardUpdates');
  }

  /**
   * Get connection state
   */
  getConnectionState(): HubConnectionState | string {
    if (!this.connection) {
      return 'Disconnected';
    }
    return this.connection.state;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connection?.state === HubConnectionState.Connected;
  }

  /**
   * Get connection status as string
   */
  getStatusString(): string {
    if (!this.connection) {
      return 'disconnected';
    }
    switch (this.connection.state) {
      case HubConnectionState.Connected:
        return 'connected';
      case HubConnectionState.Connecting:
        return 'connecting';
      case HubConnectionState.Reconnecting:
        return 'reconnecting';
      case HubConnectionState.Disconnected:
      default:
        return 'disconnected';
    }
  }
}

// Export singleton instance
export const signalRService = new SignalRService();
