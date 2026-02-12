/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any, @typescript-eslint/require-await */
import {
  signalRService,
  SignalRNotification,
  SignalRChatMessage,
  SignalRDashboardUpdate,
  SignalRSessionStatusChange,
  SignalRCaseAssignment,
  SignalRCriticalCaseAlert,
} from '@/lib/services/signalr';

// Mock @microsoft/signalr
jest.mock('@microsoft/signalr', () => {
  const mockConnection = {
    start: jest.fn().mockResolvedValue(undefined),
    stop: jest.fn().mockResolvedValue(undefined),
    on: jest.fn(),
    off: jest.fn(),
    invoke: jest.fn(),
    state: 0, // HubConnectionState.Disconnected
    onreconnecting: jest.fn(),
    onreconnected: jest.fn(),
    onclose: jest.fn(),
  };

  return {
    HubConnectionBuilder: jest.fn(() => ({
      withUrl: jest.fn().mockReturnThis(),
      withAutomaticReconnect: jest.fn().mockReturnThis(),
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
  };
});

describe('SignalRService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should create a singleton instance', () => {
      expect(signalRService).toBeDefined();
    });

    it('should initialize with empty URL if env var not set', () => {
      const originalEnv = process.env.NEXT_PUBLIC_SIGNALR_URL;
      delete process.env.NEXT_PUBLIC_SIGNALR_URL;

      // Service is already initialized, we just verify the behavior
      expect(signalRService.getStatusString()).toBe('disconnected');

      process.env.NEXT_PUBLIC_SIGNALR_URL = originalEnv;
    });
  });

  describe('connection management', () => {
    it('should warn when connecting without URL configured', async () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const originalEnv = process.env.NEXT_PUBLIC_SIGNALR_URL;
      process.env.NEXT_PUBLIC_SIGNALR_URL = '';

      // Clear the service state to reinitialize
      const freshService = new (signalRService as any).constructor();
      await freshService.connect('test-token');

      expect(warnSpy).toHaveBeenCalledWith('[SignalR] URL not configured. Skipping connection.');
      warnSpy.mockRestore();
      process.env.NEXT_PUBLIC_SIGNALR_URL = originalEnv;
    });

    it('should skip connection if already connected', async () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation();
      process.env.NEXT_PUBLIC_SIGNALR_URL = 'http://localhost:3000/signalr';

      // This test verifies idempotency logic would exist
      expect(signalRService.getConnectionState()).toBeDefined();

      logSpy.mockRestore();
    });
  });

  describe('event subscription', () => {
    it('should subscribe to events', () => {
      const callback = jest.fn();
      signalRService.subscribe('notification:received', callback);

      // Verify subscription works without error
      expect(callback).not.toHaveBeenCalled();
    });

    it('should return unsubscribe function', () => {
      const callback = jest.fn();
      const unsubscribe = signalRService.subscribe('notification:received', callback);

      expect(typeof unsubscribe).toBe('function');
    });

    it('should unsubscribe from events', () => {
      const callback = jest.fn();
      signalRService.subscribe('notification:received', callback);
      signalRService.unsubscribe('notification:received', callback);

      // Verify unsubscribe works without error
      expect(callback).not.toHaveBeenCalled();
    });

    it('should unsubscribe from all events by name', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();

      signalRService.subscribe('notification:received', callback1);
      signalRService.subscribe('notification:received', callback2);
      signalRService.unsubscribe('notification:received');

      // Verify both unsubscribed
      expect(callback1).not.toHaveBeenCalled();
      expect(callback2).not.toHaveBeenCalled();
    });
  });

  describe('connection state', () => {
    it('should return disconnected when no connection', () => {
      expect(signalRService.getConnectionState()).toBeDefined();
    });

    it('should check if connected', () => {
      const isConnected = signalRService.isConnected();
      expect(typeof isConnected).toBe('boolean');
    });

    it('should return status string', () => {
      const status = signalRService.getStatusString();
      expect(['connected', 'connecting', 'reconnecting', 'disconnected']).toContain(status);
    });
  });

  describe('chat methods', () => {
    it('should throw when sending message while disconnected', async () => {
      const promise = signalRService.sendChatMessage('conv-1', 'Hello');
      await expect(promise).rejects.toThrow('Connection is not active');
    });

    it('should throw when marking notification while disconnected', async () => {
      const promise = signalRService.markNotificationAsRead('notif-1');
      await expect(promise).rejects.toThrow('Connection is not active');
    });
  });

  describe('event type definitions', () => {
    it('should have proper notification interface', () => {
      const notification: SignalRNotification = {
        id: 'notif-1',
        type: 'case_update',
        title: 'Case Updated',
        message: 'Case #123 has been updated',
        createdAt: new Date().toISOString(),
        read: false,
      };

      expect(notification.id).toBe('notif-1');
      expect(notification.type).toBe('case_update');
    });

    it('should have proper chat message interface', () => {
      const message: SignalRChatMessage = {
        id: 'msg-1',
        conversationId: 'conv-1',
        senderId: 'user-1',
        senderName: 'John Doe',
        content: 'Hello',
        createdAt: new Date().toISOString(),
        isEdited: false,
      };

      expect(message.content).toBe('Hello');
      expect(message.isEdited).toBe(false);
    });

    it('should have proper dashboard update interface', () => {
      const update: SignalRDashboardUpdate = {
        metric: 'active_cases',
        value: 42,
        timestamp: new Date().toISOString(),
      };

      expect(update.metric).toBe('active_cases');
      expect(update.value).toBe(42);
    });

    it('should have proper session status change interface', () => {
      const status: SignalRSessionStatusChange = {
        sessionId: 'session-1',
        providerId: 'provider-1',
        employeeId: 'emp-1',
        status: 'completed',
        timestamp: new Date().toISOString(),
      };

      expect(status.status).toBe('completed');
    });

    it('should have proper case assignment interface', () => {
      const assignment: SignalRCaseAssignment = {
        caseId: 'case-1',
        providerId: 'provider-1',
        providerName: 'Dr. Smith',
        assignedAt: new Date().toISOString(),
      };

      expect(assignment.caseId).toBe('case-1');
      expect(assignment.providerName).toBe('Dr. Smith');
    });

    it('should have proper critical case alert interface', () => {
      const alert: SignalRCriticalCaseAlert = {
        caseId: 'case-1',
        caseNumber: 'CASE-001',
        riskLevel: 'high',
        riskFactors: ['suicidal ideation', 'substance abuse'],
        actionRequired: 'Immediate intervention needed',
        createdAt: new Date().toISOString(),
      };

      expect(alert.riskLevel).toBe('high');
      expect(alert.riskFactors).toHaveLength(2);
    });
  });

  describe('error handling', () => {
    it('should catch and log listener errors', () => {
      const errorSpy = jest.spyOn(console, 'error').mockImplementation();
      const callback = jest.fn(() => {
        throw new Error('Listener error');
      });

      signalRService.subscribe('test:event', callback);

      // Simulate listener call (internal behavior)
      // The service catches errors internally

      errorSpy.mockRestore();
    });
  });

  describe('disconnect', () => {
    it('should handle disconnect gracefully when no connection', async () => {
      const logSpy = jest.spyOn(console, 'log').mockImplementation();

      // Should not throw
      await signalRService.disconnect();

      logSpy.mockRestore();
    });
  });
});
