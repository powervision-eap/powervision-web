/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-argument */
import { renderHook, act } from '@testing-library/react';

const mockConnect = jest.fn().mockResolvedValue(undefined);
const mockDisconnect = jest.fn().mockResolvedValue(undefined);
const mockSubscribe = jest.fn().mockReturnValue(jest.fn());
const mockSendChatMessage = jest.fn().mockResolvedValue(undefined);
const mockMarkNotificationAsRead = jest.fn().mockResolvedValue(undefined);
const mockRequestDashboardUpdate = jest.fn().mockResolvedValue(undefined);

jest.mock('@/lib/services/signalr', () => ({
  signalRService: {
    connect: (...args: any[]) => mockConnect(...args),
    disconnect: (...args: any[]) => mockDisconnect(...args),
    subscribe: (...args: any[]) => mockSubscribe(...args),
    sendChatMessage: (...args: any[]) => mockSendChatMessage(...args),
    markNotificationAsRead: (...args: any[]) => mockMarkNotificationAsRead(...args),
    requestDashboardUpdate: (...args: any[]) => mockRequestDashboardUpdate(...args),
  },
}));

let mockIsAuthenticated = true;
let mockUser: { id: string } | null = { id: 'user-1' };
jest.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    isAuthenticated: mockIsAuthenticated,
    user: mockUser,
  }),
}));

import { useSignalR } from '@/hooks/useSignalR';

describe('useSignalR', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsAuthenticated = true;
    mockUser = { id: 'user-1' };
  });

  it('returns initial state', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    expect(result.current.isConnected).toBe(false);
    expect(result.current.status).toBe('disconnected');
    expect(result.current.error).toBeNull();
  });

  it('connects when enabled and authenticated', async () => {
    await act(async () => {
      renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
    });
    expect(mockConnect).toHaveBeenCalled();
  });

  it('does not connect when not authenticated', async () => {
    mockIsAuthenticated = false;
    mockUser = null;
    await act(async () => {
      renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
    });
    expect(mockConnect).not.toHaveBeenCalled();
  });

  it('does not connect when disabled', async () => {
    await act(async () => {
      renderHook(() => useSignalR({ enabled: false }));
    });
    expect(mockConnect).not.toHaveBeenCalled();
  });

  it('subscribes to connection events', async () => {
    await act(async () => {
      renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
    });
    expect(mockSubscribe).toHaveBeenCalledWith('connection:connected', expect.any(Function));
    expect(mockSubscribe).toHaveBeenCalledWith('connection:disconnected', expect.any(Function));
    expect(mockSubscribe).toHaveBeenCalledWith('connection:reconnecting', expect.any(Function));
    expect(mockSubscribe).toHaveBeenCalledWith('connection:reconnected', expect.any(Function));
    expect(mockSubscribe).toHaveBeenCalledWith('connection:error', expect.any(Function));
  });

  it('provides onNotification subscription', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    const unsub = result.current.onNotification(() => {});
    expect(mockSubscribe).toHaveBeenCalledWith('notification:received', expect.any(Function));
    unsub();
  });

  it('provides onChatMessage subscription', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    result.current.onChatMessage(() => {});
    expect(mockSubscribe).toHaveBeenCalledWith('chat:message', expect.any(Function));
  });

  it('provides onDashboardUpdate subscription', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    result.current.onDashboardUpdate(() => {});
    expect(mockSubscribe).toHaveBeenCalledWith('dashboard:update', expect.any(Function));
  });

  it('provides onSessionStatusChange subscription', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    result.current.onSessionStatusChange(() => {});
    expect(mockSubscribe).toHaveBeenCalledWith('session:statusChanged', expect.any(Function));
  });

  it('provides onCaseAssignment subscription', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    result.current.onCaseAssignment(() => {});
    expect(mockSubscribe).toHaveBeenCalledWith('case:assigned', expect.any(Function));
  });

  it('provides onCriticalCaseAlert subscription', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    result.current.onCriticalCaseAlert(() => {});
    expect(mockSubscribe).toHaveBeenCalledWith('critical-case:alert', expect.any(Function));
  });

  it('provides generic subscribe', () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    result.current.subscribe('custom:event', () => {});
    expect(mockSubscribe).toHaveBeenCalledWith('custom:event', expect.any(Function));
  });

  it('sendChatMessage throws when not connected', async () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    await expect(result.current.sendChatMessage('conv1', 'hi')).rejects.toThrow(
      'SignalR is not connected',
    );
  });

  it('markNotificationAsRead throws when not connected', async () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    await expect(result.current.markNotificationAsRead('n1')).rejects.toThrow(
      'SignalR is not connected',
    );
  });

  it('requestDashboardUpdate throws when not connected', async () => {
    const { result } = renderHook(() => useSignalR({ enabled: false }));
    await expect(result.current.requestDashboardUpdate()).rejects.toThrow(
      'SignalR is not connected',
    );
  });

  it('handles connection error', async () => {
    mockConnect.mockRejectedValueOnce(new Error('Connection failed'));
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

    await act(async () => {
      renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
    });

    consoleSpy.mockRestore();
  });

  it('disconnects when user logs out', async () => {
    mockIsAuthenticated = false;
    await act(async () => {
      renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
    });
    expect(mockDisconnect).toHaveBeenCalled();
  });
});
