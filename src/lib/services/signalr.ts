'use client';

import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
  IHttpConnectionOptions,
} from '@microsoft/signalr';

const isDev = process.env.NEXT_PUBLIC_APP_ENV === 'development';

/** Debug-guarded logger — only emits in development (errors always visible) */
const signalRLogger = {
  log: (...args: unknown[]) => {
    if (isDev) console.log(...args); // eslint-disable-line no-console -- REASON: Development-only debug logging (isDev guard)
  },
  warn: (...args: unknown[]) => {
    if (isDev) console.warn(...args); // eslint-disable-line no-console -- REASON: Development-only warning logging (isDev guard)
  },
  error: (...args: unknown[]) => {
    console.error(...args); // eslint-disable-line no-console -- errors always visible
  },
};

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
  private maxReconnectAttempts: number = 5;
  private reconnectDelayMs: number = 1000;
  private listeners: Map<string, Set<(data?: unknown) => void>> = new Map();
  // ✅ Azure MCP Best Practice: negotiate endpoint URL (backend provides hub URL + token)
  // NEXT_PUBLIC_SIGNALR_URL should point to backend negotiate endpoint:
  //   /api/mobile/chat/signalr/negotiate
  // The negotiate response includes: { url, accessToken } for the hub connection
  private readonly negotiateUrl: string;

  constructor() {
    this.negotiateUrl = process.env.NEXT_PUBLIC_SIGNALR_URL || '';
  }

  /**
   * Fetch hub URL + access token from backend negotiate endpoint
   * ✅ Azure MCP Best Practice: Client never holds Azure credentials directly
   * Backend uses Managed Identity to generate the client access token
   */
  private async negotiateWithBackend(
    appAccessToken: string,
  ): Promise<{ url: string; accessToken: string } | null> {
    if (!this.negotiateUrl) return null;
    try {
      const response = await fetch(this.negotiateUrl, {
        headers: { Authorization: `Bearer ${appAccessToken}` },
      });
      if (!response.ok) {
        signalRLogger.warn('[SignalR] Negotiate failed:', response.status);
        return null;
      }
      return (await response.json()) as { url: string; accessToken: string };
    } catch (error) {
      signalRLogger.error('[SignalR] Negotiate error:', error);
      return null;
    }
  }

  /**
   * Initialize and connect to SignalR hub
   * ✅ Uses backend negotiate endpoint to get hub URL + access token (Managed Identity)
   */
  async connect(accessToken: string): Promise<void> {
    if (!this.negotiateUrl) {
      signalRLogger.warn('[SignalR] NEXT_PUBLIC_SIGNALR_URL not configured. Skipping connection.');
      return;
    }

    if (
      this.connection &&
      (this.connection.state === HubConnectionState.Connected ||
        this.connection.state === HubConnectionState.Connecting)
    ) {
      signalRLogger.log('[SignalR] Already connected or connecting.');
      return;
    }

    try {
      // ✅ Get hub URL + token from backend (Managed Identity negotiate)
      const negotiateResult = await this.negotiateWithBackend(accessToken);
      if (!negotiateResult?.url || !negotiateResult?.accessToken) {
        signalRLogger.warn('[SignalR] Negotiate returned no result — SignalR disabled');
        return;
      }

      const { url: hubUrl, accessToken: hubToken } = negotiateResult;

      const options: IHttpConnectionOptions = {
        // Use the hub token (SignalR-specific), not the application JWT
        accessTokenFactory: () => hubToken,
        withCredentials: false,
      };

      this.connection = new HubConnectionBuilder()
        .withUrl(hubUrl, options)
        .withAutomaticReconnect({
          nextRetryDelayInMilliseconds: (retryContext) => {
            if (retryContext.previousRetryCount >= this.maxReconnectAttempts) {
              signalRLogger.error('[SignalR] Max reconnection attempts reached');
              return null;
            }
            const delay = this.reconnectDelayMs * Math.pow(2, retryContext.previousRetryCount);
            signalRLogger.log(
              `[SignalR] Reconnecting in ${delay}ms (attempt ${retryContext.previousRetryCount + 1})`,
            );
            return Math.min(delay, 30000); // Cap at 30 seconds
          },
        })
        .configureLogging(isDev ? LogLevel.Information : LogLevel.Warning)
        .build();

      // Setup event handlers
      this.connection.onreconnecting(() => {
        signalRLogger.log('[SignalR] Reconnecting...');
        this.notifyListeners('connection:reconnecting');
      });

      this.connection.onreconnected(() => {
        signalRLogger.log('[SignalR] Reconnected');
        this.maxReconnectAttempts = 5;
        this.notifyListeners('connection:reconnected');
      });

      this.connection.onclose(() => {
        signalRLogger.log('[SignalR] Connection closed');
        this.notifyListeners('connection:closed');
      });

      // Register hub methods
      this.registerHubMethods();

      await this.connection.start();
      signalRLogger.log('[SignalR] Connected successfully');
      this.notifyListeners('connection:connected');
    } catch (error) {
      signalRLogger.error('[SignalR] Connection failed:', error);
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
        signalRLogger.log('[SignalR] Disconnected successfully');
        this.notifyListeners('connection:disconnected');
      } catch (error) {
        signalRLogger.error('[SignalR] Error disconnecting:', error);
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
      signalRLogger.log('[SignalR] Notification received:', notification);
      this.notifyListeners('notification:received', notification);
    });

    // Chat messages
    this.connection.on('ReceiveChatMessage', (message: SignalRChatMessage) => {
      signalRLogger.log('[SignalR] Chat message received:', message);
      this.notifyListeners('chat:message', message);
    });

    // Dashboard updates
    this.connection.on('DashboardUpdate', (update: SignalRDashboardUpdate) => {
      signalRLogger.log('[SignalR] Dashboard update received:', update);
      this.notifyListeners('dashboard:update', update);
    });

    // Session status changes
    this.connection.on('SessionStatusChanged', (status: SignalRSessionStatusChange) => {
      signalRLogger.log('[SignalR] Session status changed:', status);
      this.notifyListeners('session:statusChanged', status);
    });

    // Case assignments
    this.connection.on('CaseAssigned', (assignment: SignalRCaseAssignment) => {
      signalRLogger.log('[SignalR] Case assigned:', assignment);
      this.notifyListeners('case:assigned', assignment);
    });

    // Critical case alerts
    this.connection.on('CriticalCaseAlert', (alert: SignalRCriticalCaseAlert) => {
      signalRLogger.log('[SignalR] Critical case alert:', alert);
      this.notifyListeners('critical-case:alert', alert);
    });

    // TODO [PV-backlog]: Add SignalR 'SessionRevoked' event listener here once SignalR is deployed
    // to Azure. When triggered, call useAuthStore.getState().logout() and redirect to
    // /login?session=expired for real-time (<1s) concurrent session detection.
    // The 5-minute heartbeat (useSessionHeartbeat) covers this in the interim.
  }

  /**
   * Subscribe to a SignalR event
   */
  subscribe(event: string, callback: (data?: unknown) => void): () => void {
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
  unsubscribe(event: string, callback?: (data?: unknown) => void): void {
    if (callback) {
      this.listeners.get(event)?.delete(callback);
    } else {
      this.listeners.delete(event);
    }
  }

  /**
   * Notify all listeners for an event
   */
  private notifyListeners(event: string, data?: unknown): void {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          // nosemgrep: javascript.lang.security.audit.unsafe-formatstring.unsafe-formatstring -- event name is a developer-defined constant, not user input
          signalRLogger.error(`[SignalR] Error in listener for event "${event}":`, error);
        }
      });
    }
  }

  /**
   * Invoke a server method (client-to-server)
   */
  async invoke<T = unknown>(methodName: string, ...args: unknown[]): Promise<T> {
    if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
      throw new Error('[SignalR] Connection is not active');
    }

    try {
      const result = await this.connection.invoke<T>(methodName, ...args);
      return result;
    } catch (error) {
      // nosemgrep: javascript.lang.security.audit.unsafe-formatstring.unsafe-formatstring -- methodName is a developer-defined constant, not user input
      signalRLogger.error(`[SignalR] Error invoking method "${methodName}":`, error);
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
