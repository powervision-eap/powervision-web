/**
 * Unit tests for useProactiveRefresh hook.
 *
 * Validates that the hook sets up a 13-minute interval, calls POST /api/auth/refresh,
 * handles failures gracefully, and cleans up on unmount.
 */
import { renderHook } from '@testing-library/react';
import { useProactiveRefresh } from '@/hooks/use-proactive-refresh';

const THIRTEEN_MINUTES_MS = 13 * 60 * 1000;

describe('useProactiveRefresh', () => {
  const originalFetch = global.fetch;
  const originalLocation = window.location;

  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    // jsdom does not support navigation — mock window.location so redirect
    // assertions work without triggering "not implemented" errors.
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: '' },
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    global.fetch = originalFetch;
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
    jest.restoreAllMocks();
  });

  it('sets up 13-minute refresh interval on mount', async () => {
    renderHook(() => useProactiveRefresh());

    // No call yet — interval hasn't fired
    expect(global.fetch).not.toHaveBeenCalled();

    // Advance exactly 13 minutes — first tick fires
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS);

    // Allow the async refreshAccessToken to resolve
    await Promise.resolve();

    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    });
  });

  it('does not call refresh before 13 minutes', async () => {
    renderHook(() => useProactiveRefresh());

    // Advance 12 minutes and 59 seconds — should not fire yet
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS - 1);
    await Promise.resolve();

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('redirects to /login?session=expired on 401 refresh failure', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401 });

    renderHook(() => useProactiveRefresh());
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS);
    await Promise.resolve();

    // 401 means the refresh token is genuinely invalid (revoked / concurrent login).
    // Hook must redirect — not just warn — so the user is not left in a limbo state.
    expect(window.location.href).toBe('/login?session=expired');
  });

  it('logs warning on non-401 refresh failure (transient error)', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    renderHook(() => useProactiveRefresh());
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS);
    await Promise.resolve();

    // 503 is a transient backend hiccup — warn and retry next interval, do NOT redirect.
    expect(warnSpy).toHaveBeenCalledWith('[proactive-refresh] Token refresh failed:', 503);
    expect(window.location.href).toBe('');
  });

  it('handles network error gracefully without throwing', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    renderHook(() => useProactiveRefresh());
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS);
    // Allow the rejection to be caught inside the hook
    await Promise.resolve();
    await Promise.resolve();

    // Hook swallows the error — no console.warn for network errors (silent ignore)
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('clears interval on unmount', async () => {
    const { unmount } = renderHook(() => useProactiveRefresh());

    // Unmount before any interval fires
    unmount();

    // Advance past the interval — should NOT trigger fetch
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS * 2);
    await Promise.resolve();

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('fires multiple times at 13-minute intervals', async () => {
    renderHook(() => useProactiveRefresh());

    // Advance 3 intervals
    jest.advanceTimersByTime(THIRTEEN_MINUTES_MS * 3);
    // Flush all microtasks
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(global.fetch).toHaveBeenCalledTimes(3);
  });
});
