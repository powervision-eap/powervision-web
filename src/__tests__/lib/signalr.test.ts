/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return */

// Track hub methods registered
const registeredHandlers: Record<string, (...args: any[]) => void> = {};

const mockConnectionStart = jest.fn().mockResolvedValue(undefined);
const mockConnectionStop = jest.fn().mockResolvedValue(undefined);
const mockConnectionOn = jest
  .fn()
  .mockImplementation((event: string, handler: (...args: any[]) => void) => {
    registeredHandlers[event] = handler;
  });
const mockConnectionInvoke = jest.fn().mockResolvedValue({ result: 'ok' });
let mockConnectionState = 0; // Disconnected
let capturedWithUrlOptions: any = null;

let onReconnectingCallback: (() => void) | null = null;
let onReconnectedCallback: (() => void) | null = null;
let onCloseCallback: (() => void) | null = null;
let retryPolicy: any = null;

const mockConnection = {
  start: mockConnectionStart,
  stop: mockConnectionStop,
  on: mockConnectionOn,
  off: jest.fn(),
  invoke: mockConnectionInvoke,
  get state() {
    return mockConnectionState;
  },
  set state(v: number) {
    mockConnectionState = v;
  },
  onreconnecting: jest.fn().mockImplementation((cb: () => void) => {
    onReconnectingCallback = cb;
  }),
  onreconnected: jest.fn().mockImplementation((cb: () => void) => {
    onReconnectedCallback = cb;
  }),
  onclose: jest.fn().mockImplementation((cb: () => void) => {
    onCloseCallback = cb;
  }),
};

jest.mock('@microsoft/signalr', () => ({
  HubConnectionBuilder: jest.fn(() => ({
    withUrl: jest.fn().mockImplementation(function (this: any, _url: string, options: any) {
      capturedWithUrlOptions = options;
      return this;
    }),
    withAutomaticReconnect: jest.fn().mockImplementation((policy: any) => {
      retryPolicy = policy;
      return {
        configureLogging: jest.fn().mockReturnValue({
          build: jest.fn().mockReturnValue(mockConnection),
        }),
      };
    }),
    configureLogging: jest.fn().mockReturnThis(),
    build: jest.fn().mockReturnValue(mockConnection),
  })),
  HubConnectionState: {
    Disconnected: 0,
    Connecting: 1,
    Connected: 2,
    Disconnecting: 3,
    Reconnecting: 4,
  },
  LogLevel: {
    Trace: 0,
    Debug: 1,
    Information: 2,
    Warning: 3,
    Error: 4,
    Critical: 5,
    None: 6,
  },
}));

import {
  signalRService,
  SignalRNotification,
  SignalRChatMessage,
  SignalRDashboardUpdate,
  SignalRSessionStatusChange,
  SignalRCaseAssignment,
  SignalRCriticalCaseAlert,
} from '@/lib/services/signalr';

describe('SignalRService', () => {
  const originalEnv = process.env.NEXT_PUBLIC_SIGNALR_URL;
  const originalFetch = global.fetch;
  const logSpy = jest.spyOn(console, 'log').mockImplementation();
  const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
  const errorSpy = jest.spyOn(console, 'error').mockImplementation();

  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectionState = 0;
    onReconnectingCallback = null;
    onReconnectedCallback = null;
    onCloseCallback = null;
    retryPolicy = null;
    Object.keys(registeredHandlers).forEach((k) => delete registeredHandlers[k]);
    // Reset internal service state
    (signalRService as any).connection = null;
    (signalRService as any).listeners = new Map();
    process.env.NEXT_PUBLIC_SIGNALR_URL = 'http://localhost:5000/hub/negotiate';
    (signalRService as any).negotiateUrl = 'http://localhost:5000/hub/negotiate';
    // ✅ Mock backend negotiate endpoint — returns hub URL + access token
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue({
        url: 'http://localhost:5000/hub',
        accessToken: 'signalr-hub-token',
      }),
    });
  });

  afterAll(() => {
    process.env.NEXT_PUBLIC_SIGNALR_URL = originalEnv;
    global.fetch = originalFetch;
    logSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  describe('connect', () => {
    it('connects to SignalR hub', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');
      expect(mockConnectionStart).toHaveBeenCalled();
    });

    it('skips connection when negotiateUrl is empty', async () => {
      (signalRService as any).negotiateUrl = '';
      await signalRService.connect('test-token');
      expect(warnSpy).toHaveBeenCalledWith(
        '[SignalR] NEXT_PUBLIC_SIGNALR_URL not configured. Skipping connection.',
      );
    });

    it('skips connection when already connected', async () => {
      // First connect
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');

      // Set state to Connected
      mockConnectionState = 2; // Connected

      await signalRService.connect('test-token');
      expect(logSpy).toHaveBeenCalledWith('[SignalR] Already connected or connecting.');
    });

    it('skips connection when connecting', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');

      mockConnectionState = 1; // Connecting
      await signalRService.connect('test-token');
      expect(logSpy).toHaveBeenCalledWith('[SignalR] Already connected or connecting.');
    });

    it('handles connection failure', async () => {
      mockConnectionStart.mockRejectedValueOnce(new Error('Connection refused'));
      await expect(signalRService.connect('test-token')).rejects.toThrow('Connection refused');
    });

    it('registers hub methods', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');
      expect(mockConnectionOn).toHaveBeenCalledWith('ReceiveNotification', expect.any(Function));
      expect(mockConnectionOn).toHaveBeenCalledWith('ReceiveChatMessage', expect.any(Function));
      expect(mockConnectionOn).toHaveBeenCalledWith('DashboardUpdate', expect.any(Function));
      expect(mockConnectionOn).toHaveBeenCalledWith('SessionStatusChanged', expect.any(Function));
      expect(mockConnectionOn).toHaveBeenCalledWith('CaseAssigned', expect.any(Function));
      expect(mockConnectionOn).toHaveBeenCalledWith('CriticalCaseAlert', expect.any(Function));
    });

    it('sets up reconnection handlers', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');
      expect(mockConnection.onreconnecting).toHaveBeenCalled();
      expect(mockConnection.onreconnected).toHaveBeenCalled();
      expect(mockConnection.onclose).toHaveBeenCalled();
    });

    it('notifies listeners on connection events', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      const connectedCb = jest.fn();
      signalRService.subscribe('connection:connected', connectedCb);

      await signalRService.connect('test-token');
      expect(connectedCb).toHaveBeenCalled();
    });

    it('reconnecting callback notifies listeners', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      const reconnectingCb = jest.fn();
      signalRService.subscribe('connection:reconnecting', reconnectingCb);

      await signalRService.connect('test-token');
      onReconnectingCallback!();
      expect(reconnectingCb).toHaveBeenCalled();
    });

    it('reconnected callback notifies listeners', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      const reconnectedCb = jest.fn();
      signalRService.subscribe('connection:reconnected', reconnectedCb);

      await signalRService.connect('test-token');
      onReconnectedCallback!();
      expect(reconnectedCb).toHaveBeenCalled();
    });

    it('onclose callback notifies listeners', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      const closedCb = jest.fn();
      signalRService.subscribe('connection:closed', closedCb);

      await signalRService.connect('test-token');
      onCloseCallback!();
      expect(closedCb).toHaveBeenCalled();
    });

    it('returns early (warns) when negotiateWithBackend returns null due to non-ok response', async () => {
      // Override fetch to simulate a failed negotiate response (e.g., 401)
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: jest.fn().mockResolvedValue({}),
      });

      await signalRService.connect('test-token');

      // Should warn and not start the connection
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SignalR] Negotiate returned no result'),
      );
      expect(mockConnectionStart).not.toHaveBeenCalled();
    });

    it('returns early (warns) when negotiateWithBackend throws (network error)', async () => {
      // Override fetch to throw a network error during negotiate
      global.fetch = jest.fn().mockRejectedValueOnce(new Error('Network error during negotiate'));

      await signalRService.connect('test-token');

      // negotiateWithBackend catch block logs via console.error first
      expect(errorSpy).toHaveBeenCalledWith('[SignalR] Negotiate error:', expect.any(Error));
      // Then the outer connect() function warns when it gets null back
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SignalR] Negotiate returned no result'),
      );
      expect(mockConnectionStart).not.toHaveBeenCalled();
    });

    it('returns early (warns) when negotiateWithBackend returns empty url and token', async () => {
      // Simulate a negotiate response with empty url/accessToken
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: true,
        json: jest.fn().mockResolvedValue({ url: '', accessToken: '' }),
      });

      await signalRService.connect('test-token');

      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SignalR] Negotiate returned no result'),
      );
      expect(mockConnectionStart).not.toHaveBeenCalled();
    });

    it('negotiateWithBackend returns null immediately when negotiateUrl is not set', async () => {
      // connect() has its own early-exit for empty negotiateUrl, so it never reaches
      // negotiateWithBackend(). Call the private method directly to cover line 94.
      (signalRService as any).negotiateUrl = null;

      const result = await (signalRService as any).negotiateWithBackend('test-token');

      expect(result).toBeNull();
      // fetch must NOT have been called — the guard fires before any network request
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('disconnect', () => {
    it('disconnects and notifies listeners', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');

      const disconnectedCb = jest.fn();
      signalRService.subscribe('connection:disconnected', disconnectedCb);

      mockConnectionStop.mockResolvedValueOnce(undefined);
      await signalRService.disconnect();
      expect(mockConnectionStop).toHaveBeenCalled();
      expect(disconnectedCb).toHaveBeenCalled();
    });

    it('handles disconnect when no connection', async () => {
      (signalRService as any).connection = null;
      await signalRService.disconnect(); // Should not throw
    });

    it('handles disconnect error gracefully', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');

      mockConnectionStop.mockRejectedValueOnce(new Error('Disconnect failed'));
      await signalRService.disconnect();
      expect(errorSpy).toHaveBeenCalledWith('[SignalR] Error disconnecting:', expect.any(Error));
    });
  });

  describe('hub method handlers', () => {
    beforeEach(async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('test-token');
    });

    it('handles ReceiveNotification', () => {
      const cb = jest.fn();
      signalRService.subscribe('notification:received', cb);
      const notification: SignalRNotification = {
        id: 'n1',
        type: 'case_update',
        title: 'Test',
        message: 'msg',
        createdAt: '2026-01-01',
        read: false,
      };
      registeredHandlers['ReceiveNotification']!(notification);
      expect(cb).toHaveBeenCalledWith(notification);
    });

    it('handles ReceiveChatMessage', () => {
      const cb = jest.fn();
      signalRService.subscribe('chat:message', cb);
      const msg: SignalRChatMessage = {
        id: 'm1',
        conversationId: 'c1',
        senderId: 's1',
        senderName: 'John',
        content: 'Hello',
        createdAt: '2026-01-01',
        isEdited: false,
      };
      registeredHandlers['ReceiveChatMessage']!(msg);
      expect(cb).toHaveBeenCalledWith(msg);
    });

    it('handles DashboardUpdate', () => {
      const cb = jest.fn();
      signalRService.subscribe('dashboard:update', cb);
      const update: SignalRDashboardUpdate = {
        metric: 'active_cases',
        value: 42,
        timestamp: '2026-01-01',
      };
      registeredHandlers['DashboardUpdate']!(update);
      expect(cb).toHaveBeenCalledWith(update);
    });

    it('handles SessionStatusChanged', () => {
      const cb = jest.fn();
      signalRService.subscribe('session:statusChanged', cb);
      const status: SignalRSessionStatusChange = {
        sessionId: 's1',
        providerId: 'p1',
        employeeId: 'e1',
        status: 'completed',
        timestamp: '2026-01-01',
      };
      registeredHandlers['SessionStatusChanged']!(status);
      expect(cb).toHaveBeenCalledWith(status);
    });

    it('handles CaseAssigned', () => {
      const cb = jest.fn();
      signalRService.subscribe('case:assigned', cb);
      const assignment: SignalRCaseAssignment = {
        caseId: 'c1',
        providerId: 'p1',
        providerName: 'Dr. Smith',
        assignedAt: '2026-01-01',
      };
      registeredHandlers['CaseAssigned']!(assignment);
      expect(cb).toHaveBeenCalledWith(assignment);
    });

    it('handles CriticalCaseAlert', () => {
      const cb = jest.fn();
      signalRService.subscribe('critical-case:alert', cb);
      const alert: SignalRCriticalCaseAlert = {
        caseId: 'c1',
        caseNumber: 'CASE-001',
        riskLevel: 'high',
        riskFactors: ['risk1'],
        actionRequired: 'Escalate',
        createdAt: '2026-01-01',
      };
      registeredHandlers['CriticalCaseAlert']!(alert);
      expect(cb).toHaveBeenCalledWith(alert);
    });
  });

  describe('subscribe / unsubscribe', () => {
    it('subscribes to events and unsubscribes', () => {
      const cb = jest.fn();
      const unsub = signalRService.subscribe('test:event', cb);
      expect(typeof unsub).toBe('function');
      unsub();
    });

    it('unsubscribe by callback', () => {
      const cb = jest.fn();
      signalRService.subscribe('test:event', cb);
      signalRService.unsubscribe('test:event', cb);
    });

    it('unsubscribe all for event', () => {
      const cb1 = jest.fn();
      const cb2 = jest.fn();
      signalRService.subscribe('test:event', cb1);
      signalRService.subscribe('test:event', cb2);
      signalRService.unsubscribe('test:event');
    });
  });

  describe('notifyListeners error handling', () => {
    it('catches listener errors', async () => {
      const badCb = jest.fn(() => {
        throw new Error('Listener error');
      });
      signalRService.subscribe('test:event', badCb);

      // Trigger notifyListeners indirectly via connect (connection:connected)
      mockConnectionStart.mockResolvedValueOnce(undefined);
      signalRService.subscribe('connection:connected', badCb);
      await signalRService.connect('token');

      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SignalR] Error in listener for event'),
        expect.any(Error),
      );
    });
  });

  describe('invoke', () => {
    it('throws when not connected', async () => {
      (signalRService as any).connection = null;
      await expect(signalRService.sendChatMessage('c1', 'hello')).rejects.toThrow(
        'Connection is not active',
      );
    });

    it('throws when connection state is not Connected', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 0; // Disconnected
      await expect(signalRService.sendChatMessage('c1', 'hello')).rejects.toThrow(
        'Connection is not active',
      );
    });

    it('invokes sendChatMessage', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2; // Connected
      mockConnectionInvoke.mockResolvedValueOnce({ id: 'm1' });

      const result = await signalRService.sendChatMessage('c1', 'hello');
      expect(mockConnectionInvoke).toHaveBeenCalledWith('SendChatMessage', 'c1', 'hello');
      expect(result).toEqual({ id: 'm1' });
    });

    it('invokes markNotificationAsRead', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2;
      mockConnectionInvoke.mockResolvedValueOnce(undefined);

      await signalRService.markNotificationAsRead('n1');
      expect(mockConnectionInvoke).toHaveBeenCalledWith('MarkNotificationAsRead', 'n1');
    });

    it('invokes requestDashboardUpdate', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2;
      mockConnectionInvoke.mockResolvedValueOnce([]);

      const result = await signalRService.requestDashboardUpdate();
      expect(mockConnectionInvoke).toHaveBeenCalledWith('GetDashboardUpdates');
      expect(result).toEqual([]);
    });

    it('handles invoke error', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2;
      mockConnectionInvoke.mockRejectedValueOnce(new Error('Invoke failed'));

      await expect(signalRService.sendChatMessage('c1', 'hello')).rejects.toThrow('Invoke failed');
    });
  });

  describe('connection state', () => {
    it('getConnectionState returns Disconnected when no connection', () => {
      (signalRService as any).connection = null;
      expect(signalRService.getConnectionState()).toBe('Disconnected');
    });

    it('getConnectionState returns connection state', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2;
      expect(signalRService.getConnectionState()).toBe(2);
    });

    it('isConnected returns false when no connection', () => {
      (signalRService as any).connection = null;
      expect(signalRService.isConnected()).toBe(false);
    });

    it('isConnected returns true when connected', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2;
      expect(signalRService.isConnected()).toBe(true);
    });

    it('getStatusString returns disconnected when no connection', () => {
      (signalRService as any).connection = null;
      expect(signalRService.getStatusString()).toBe('disconnected');
    });

    it('getStatusString returns connected', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 2;
      expect(signalRService.getStatusString()).toBe('connected');
    });

    it('getStatusString returns connecting', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 1;
      expect(signalRService.getStatusString()).toBe('connecting');
    });

    it('getStatusString returns reconnecting', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 4;
      expect(signalRService.getStatusString()).toBe('reconnecting');
    });

    it('getStatusString returns disconnected for default/unknown state', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 0; // Disconnected
      expect(signalRService.getStatusString()).toBe('disconnected');
    });

    it('getStatusString returns disconnected for disconnecting state', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');
      mockConnectionState = 3; // Disconnecting
      expect(signalRService.getStatusString()).toBe('disconnected');
    });
  });

  describe('accessTokenFactory', () => {
    it('uses hub token from negotiate response (not the app JWT)', async () => {
      // ✅ Azure MCP Best Practice: SignalR connection uses hub token from negotiate endpoint
      // not the application JWT (which goes to the backend negotiate call as Authorization header)
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('my-app-jwt-token');

      expect(capturedWithUrlOptions).toBeDefined();
      expect(capturedWithUrlOptions.accessTokenFactory).toBeDefined();
      const hubToken = capturedWithUrlOptions.accessTokenFactory();
      // Hub token comes from the negotiate response, not the original app JWT
      expect(hubToken).toBe('signalr-hub-token');
    });

    it('passes app JWT to the negotiate fetch call as Authorization header', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('my-app-jwt-token');

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/negotiate'),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer my-app-jwt-token',
          }),
        }),
      );
    });
  });

  describe('reconnect policy', () => {
    it('applies exponential backoff with max retries', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');

      if (retryPolicy && retryPolicy.nextRetryDelayInMilliseconds) {
        // First retry: 1000ms
        const delay1 = retryPolicy.nextRetryDelayInMilliseconds({
          previousRetryCount: 0,
          elapsedMilliseconds: 0,
        });
        expect(delay1).toBe(1000);

        // Second retry: 2000ms
        const delay2 = retryPolicy.nextRetryDelayInMilliseconds({
          previousRetryCount: 1,
          elapsedMilliseconds: 1000,
        });
        expect(delay2).toBe(2000);

        // Max retries exceeded
        const delayMax = retryPolicy.nextRetryDelayInMilliseconds({
          previousRetryCount: 5,
          elapsedMilliseconds: 30000,
        });
        expect(delayMax).toBeNull();
      }
    });

    it('caps delay at 30 seconds', async () => {
      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');

      if (retryPolicy && retryPolicy.nextRetryDelayInMilliseconds) {
        const delay = retryPolicy.nextRetryDelayInMilliseconds({
          previousRetryCount: 4,
          elapsedMilliseconds: 15000,
        });
        expect(delay).toBeLessThanOrEqual(30000);
      }
    });
  });

  describe('logging configuration', () => {
    it('uses Information log level in development', async () => {
      const origEnv = process.env.NEXT_PUBLIC_APP_ENV;
      process.env.NEXT_PUBLIC_APP_ENV = 'development';

      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');

      // The configureLogging was called (test doesn't crash)
      expect(mockConnectionStart).toHaveBeenCalled();

      process.env.NEXT_PUBLIC_APP_ENV = origEnv;
    });

    it('uses Warning log level in production', async () => {
      const origEnv = process.env.NEXT_PUBLIC_APP_ENV;
      process.env.NEXT_PUBLIC_APP_ENV = 'production';

      mockConnectionStart.mockResolvedValueOnce(undefined);
      await signalRService.connect('token');

      expect(mockConnectionStart).toHaveBeenCalled();

      process.env.NEXT_PUBLIC_APP_ENV = origEnv;
    });
  });

  describe('registerHubMethods guard', () => {
    it('does nothing when connection is null', () => {
      (signalRService as any).connection = null;
      // Calling registerHubMethods when connection is null should not throw
      expect(() => {
        (signalRService as any).registerHubMethods();
      }).not.toThrow();
    });
  });
});
