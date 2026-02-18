/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */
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

  it('uses default options when none provided', async () => {
    await act(async () => {
      renderHook(() => useSignalR());
    });
    // With defaults (enabled=true, autoConnect=true) and authenticated user, should connect
    expect(mockConnect).toHaveBeenCalled();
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

  it('handles non-Error connection error', async () => {
    mockConnect.mockRejectedValueOnce('string error');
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

  it('connection:connected callback sets isConnected and status', async () => {
    // Capture the callbacks passed to subscribe
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    // Invoke the connected callback
    await act(async () => {
      callbacks['connection:connected']?.();
    });

    expect(hookResult.current.isConnected).toBe(true);
    expect(hookResult.current.status).toBe('connected');
    expect(hookResult.current.error).toBeNull();
  });

  it('connection:disconnected callback sets isConnected=false and status=disconnected', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    await act(async () => {
      callbacks['connection:disconnected']?.();
    });

    expect(hookResult.current.isConnected).toBe(false);
    expect(hookResult.current.status).toBe('disconnected');
  });

  it('connection:reconnecting callback sets status=reconnecting', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    await act(async () => {
      callbacks['connection:reconnecting']?.();
    });

    expect(hookResult.current.status).toBe('reconnecting');
  });

  it('connection:reconnected callback sets status=connected and clears error', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    await act(async () => {
      callbacks['connection:reconnected']?.();
    });

    expect(hookResult.current.status).toBe('connected');
    expect(hookResult.current.error).toBeNull();
  });

  it('connection:error callback sets error and disconnects', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    const testError = new Error('Test connection error');
    await act(async () => {
      callbacks['connection:error']?.(testError);
    });

    expect(hookResult.current.error).toEqual(testError);
    expect(hookResult.current.isConnected).toBe(false);
  });

  it('connection:error callback handles non-Error object', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    await act(async () => {
      callbacks['connection:error']?.('string error');
    });

    expect(hookResult.current.error).toBeInstanceOf(Error);
    expect(hookResult.current.error?.message).toBe('SignalR connection error');
  });

  it('sendChatMessage calls service when connected', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    // Set connected state
    await act(async () => {
      callbacks['connection:connected']?.();
    });

    await act(async () => {
      await hookResult.current.sendChatMessage('conv1', 'hello');
    });

    expect(mockSendChatMessage).toHaveBeenCalledWith('conv1', 'hello');
  });

  it('markNotificationAsRead calls service when connected', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    await act(async () => {
      callbacks['connection:connected']?.();
    });

    await act(async () => {
      await hookResult.current.markNotificationAsRead('n1');
    });

    expect(mockMarkNotificationAsRead).toHaveBeenCalledWith('n1');
  });

  it('requestDashboardUpdate calls service when connected', async () => {
    const callbacks: Record<string, (data?: unknown) => void> = {};
    mockSubscribe.mockImplementation((event: string, cb: (data?: unknown) => void) => {
      callbacks[event] = cb;
      return jest.fn();
    });

    let hookResult: any;
    await act(async () => {
      const { result } = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      hookResult = result;
    });

    await act(async () => {
      callbacks['connection:connected']?.();
    });

    await act(async () => {
      await hookResult.current.requestDashboardUpdate();
    });

    expect(mockRequestDashboardUpdate).toHaveBeenCalled();
  });

  it('cleanup unsubscribes all event subscriptions', async () => {
    const unsubFns = Array.from({ length: 5 }, () => jest.fn());
    let callIndex = 0;
    mockSubscribe.mockImplementation(() => {
      return unsubFns[callIndex++] ?? jest.fn();
    });

    let unmount: () => void;
    await act(async () => {
      const result = renderHook(() => useSignalR({ enabled: true, autoConnect: true }));
      unmount = result.unmount;
    });

    act(() => {
      unmount();
    });

    // All 5 connection event unsubscribes should have been called
    unsubFns.forEach((fn) => {
      expect(fn).toHaveBeenCalled();
    });
  });
});
