import {
  initSessionManagement,
  cleanupSessionManagement,
  refreshSession,
  getSessionTimeRemaining,
  isSessionExpiringSoon,
  extendSessionIfNeeded,
} from '@/lib/session';

// Mock the auth module
jest.mock('@/lib/auth', () => ({
  getSession: jest.fn(),
  setSession: jest.fn(),
  clearSession: jest.fn(),
}));

import { getSession, setSession, clearSession } from '@/lib/auth';

const mockedGetSession = getSession as jest.MockedFunction<typeof getSession>;
const mockedSetSession = setSession as jest.MockedFunction<typeof setSession>;
const mockedClearSession = clearSession as jest.MockedFunction<typeof clearSession>;

const makeSession = (expiresAt: string) =>
  ({
    user: {
      id: '1',
      email: 'a@b.com',
      firstName: 'A',
      lastName: 'B',
      role: 'admin' as const,
      createdAt: '2025-01-01',
    },
    accessToken: 'tok',
    refreshToken: 'ref-tok',
    expiresAt,
  }) as ReturnType<typeof getSession>;

describe('session management', () => {
  let addEventListenerSpy: jest.SpyInstance;
  let removeEventListenerSpy: jest.SpyInstance;
  // Capture original reference for potential future restore
  void window.sessionStorage;

  beforeEach(() => {
    jest.useFakeTimers();
    addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');
    global.fetch = jest.fn();
    mockedGetSession.mockReset();
    mockedSetSession.mockReset();
    mockedClearSession.mockReset();
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanupSessionManagement();
    jest.useRealTimers();
    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
    jest.restoreAllMocks();
  });

  // ─── initSessionManagement ────────────────────────────
  describe('initSessionManagement', () => {
    it('adds event listeners for user activity', () => {
      initSessionManagement();

      const eventTypes = addEventListenerSpy.mock.calls.map(
        (call: [string, ...unknown[]]) => call[0],
      );
      expect(eventTypes).toContain('mousedown');
      expect(eventTypes).toContain('keydown');
      expect(eventTypes).toContain('touchstart');
      expect(eventTypes).toContain('scroll');
    });

    it('records user activity via event listeners', () => {
      initSessionManagement();

      // Simulate a mousedown event to trigger recordActivity
      window.dispatchEvent(new Event('mousedown'));

      // recordActivity writes to sessionStorage
      const lastActivity = sessionStorage.getItem('pv_last_activity');
      expect(lastActivity).toBeDefined();
      expect(Number(lastActivity)).toBeGreaterThan(0);
    });

    it('clears existing timer when called a second time', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');

      initSessionManagement();
      // Call again to trigger the `if (activityTimer)` branch
      initSessionManagement();

      expect(clearIntervalSpy).toHaveBeenCalled();
      clearIntervalSpy.mockRestore();
    });
  });

  // ─── cleanupSessionManagement ─────────────────────────
  describe('cleanupSessionManagement', () => {
    it('removes event listeners', () => {
      initSessionManagement();
      cleanupSessionManagement();

      const eventTypes = removeEventListenerSpy.mock.calls.map(
        (call: [string, ...unknown[]]) => call[0],
      );
      expect(eventTypes).toContain('mousedown');
      expect(eventTypes).toContain('keydown');
      expect(eventTypes).toContain('touchstart');
      expect(eventTypes).toContain('scroll');
    });

    it('clears the inactivity timer', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      initSessionManagement();
      cleanupSessionManagement();
      expect(clearIntervalSpy).toHaveBeenCalled();
      clearIntervalSpy.mockRestore();
    });
  });

  // ─── inactivity timeout ─────────────────────────────
  describe('inactivity timeout', () => {
    it('triggers session timeout after 15 minutes of inactivity', () => {
      initSessionManagement();

      // Record activity
      sessionStorage.setItem('pv_last_activity', (Date.now() - 16 * 60 * 1000).toString());

      // Advance timer by 1 minute to trigger checkInactivity
      jest.advanceTimersByTime(60 * 1000);

      // Should have cleared session due to timeout
      expect(mockedClearSession).toHaveBeenCalled();
    });

    it('does not timeout when activity is recent', () => {
      initSessionManagement();

      // Record recent activity
      sessionStorage.setItem('pv_last_activity', Date.now().toString());

      // Advance timer
      jest.advanceTimersByTime(60 * 1000);

      // Should NOT have cleared session
      expect(mockedClearSession).not.toHaveBeenCalled();
    });

    it('does nothing when no activity has been recorded', () => {
      initSessionManagement();

      // No activity recorded in sessionStorage
      jest.advanceTimersByTime(60 * 1000);

      expect(mockedClearSession).not.toHaveBeenCalled();
    });
  });

  // ─── refreshSession ───────────────────────────────────
  describe('refreshSession', () => {
    it('returns false when no session exists', async () => {
      mockedGetSession.mockReturnValue(null);
      const result = await refreshSession();
      expect(result).toBe(false);
    });

    it('returns true on successful refresh', async () => {
      jest.useRealTimers();
      const session = makeSession(new Date(Date.now() + 60000).toISOString());
      mockedGetSession.mockReturnValue(session);

      const newSessionData = {
        user: session!.user,
        accessToken: 'new-token',
        refreshToken: 'new-refresh',
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
      };
      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue(newSessionData),
      };
      (global.fetch as jest.Mock).mockResolvedValue(mockResponse);

      const result = await refreshSession();
      expect(result).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/auth/refresh',
        expect.objectContaining({
          method: 'POST',
        }),
      );
      expect(mockedSetSession).toHaveBeenCalledWith(newSessionData);
    });

    it('returns false and clears session on failed refresh', async () => {
      const session = makeSession(new Date(Date.now() + 60000).toISOString());
      mockedGetSession.mockReturnValue(session);

      (global.fetch as jest.Mock).mockResolvedValue({ ok: false });

      const result = await refreshSession();
      expect(result).toBe(false);
      expect(mockedClearSession).toHaveBeenCalled();
    });

    it('returns false on network error', async () => {
      const session = makeSession(new Date(Date.now() + 60000).toISOString());
      mockedGetSession.mockReturnValue(session);

      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      const result = await refreshSession();
      expect(result).toBe(false);
      expect(mockedClearSession).toHaveBeenCalled();
    });
  });

  // ─── getSessionTimeRemaining ──────────────────────────
  describe('getSessionTimeRemaining', () => {
    it('returns milliseconds remaining from session expiresAt', () => {
      jest.useRealTimers();
      const futureTime = Date.now() + 600000; // 10 minutes
      mockedGetSession.mockReturnValue(makeSession(new Date(futureTime).toISOString()));

      const remaining = getSessionTimeRemaining();
      expect(remaining).toBeGreaterThan(598000);
      expect(remaining).toBeLessThanOrEqual(600000);
    });

    it('returns 0 when session is expired', () => {
      jest.useRealTimers();
      const pastTime = Date.now() - 1000;
      mockedGetSession.mockReturnValue(makeSession(new Date(pastTime).toISOString()));

      const remaining = getSessionTimeRemaining();
      expect(remaining).toBe(0);
    });

    it('returns 0 when no session exists', () => {
      mockedGetSession.mockReturnValue(null);
      expect(getSessionTimeRemaining()).toBe(0);
    });
  });

  // ─── isSessionExpiringSoon ────────────────────────────
  describe('isSessionExpiringSoon', () => {
    it('returns true when session expires within 5 minutes', () => {
      jest.useRealTimers();
      const soonTime = Date.now() + 240000; // 4 minutes
      mockedGetSession.mockReturnValue(makeSession(new Date(soonTime).toISOString()));

      expect(isSessionExpiringSoon()).toBe(true);
    });

    it('returns false when session has more than 5 minutes remaining', () => {
      jest.useRealTimers();
      const laterTime = Date.now() + 600000; // 10 minutes
      mockedGetSession.mockReturnValue(makeSession(new Date(laterTime).toISOString()));

      expect(isSessionExpiringSoon()).toBe(false);
    });

    it('returns false when session is already expired (remaining = 0)', () => {
      jest.useRealTimers();
      const pastTime = Date.now() - 1000;
      mockedGetSession.mockReturnValue(makeSession(new Date(pastTime).toISOString()));

      expect(isSessionExpiringSoon()).toBe(false);
    });

    it('returns false when no session exists', () => {
      mockedGetSession.mockReturnValue(null);
      expect(isSessionExpiringSoon()).toBe(false);
    });
  });

  // ─── extendSessionIfNeeded ────────────────────────────
  describe('extendSessionIfNeeded', () => {
    it('calls refreshSession (fetch) when session is expiring soon', async () => {
      jest.useRealTimers();
      const soonTime = Date.now() + 180000; // 3 minutes
      const session = makeSession(new Date(soonTime).toISOString());
      mockedGetSession.mockReturnValue(session);

      const mockResponse = {
        ok: true,
        json: jest.fn().mockResolvedValue({
          user: session!.user,
          accessToken: 'new',
          refreshToken: 'new-ref',
          expiresAt: new Date(Date.now() + 3600000).toISOString(),
        }),
      };
      (global.fetch as jest.Mock).mockResolvedValue(mockResponse);

      await extendSessionIfNeeded();
      expect(global.fetch).toHaveBeenCalled();
    });

    it('does not call refreshSession when session has plenty of time', async () => {
      jest.useRealTimers();
      const laterTime = Date.now() + 1800000; // 30 minutes
      mockedGetSession.mockReturnValue(makeSession(new Date(laterTime).toISOString()));

      await extendSessionIfNeeded();
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });
});
