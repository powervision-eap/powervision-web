/**
 * Unit tests for useSessionHeartbeat hook.
 *
 * Validates:
 * - 5-minute interval setup and cleanup on unmount
 * - Redirect to /login?session=expired ONLY on confirmed 401
 * - No redirect on transient server errors (500) or network failures
 */
import { renderHook } from '@testing-library/react';
import { useSessionHeartbeat, SESSION_HEARTBEAT_MS } from '@/hooks/use-session-heartbeat';

// ─── authApi mock ─────────────────────────────────────────────────────────────
// jest.mock factories are hoisted — use jest.fn() inline, retrieve via requireMock.

jest.mock('@/lib', () => ({
  authApi: { getMe: jest.fn() },
}));

function getMockGetMe(): jest.Mock {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- REASON: jest.requireMock always returns any; type is verified from the jest.mock factory above
  const mod: { authApi: { getMe: jest.Mock } } = jest.requireMock('@/lib');
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-member-access -- REASON: mod is explicitly annotated as { authApi: { getMe: jest.Mock } } above
  return mod.authApi.getMe;
}

// ─── window.location mock ─────────────────────────────────────────────────────

const originalLocation = window.location;

beforeAll(() => {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: { href: '' },
  });
});

afterAll(() => {
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: originalLocation,
  });
});

// ─── Test helpers ─────────────────────────────────────────────────────────────

/** Build a minimal AxiosError-shaped object for the given HTTP status. */
function makeAxiosError(status: number): Error {
  return Object.assign(new Error(`HTTP ${String(status)}`), {
    isAxiosError: true,
    response: { status },
  });
}

// ─── Suite ────────────────────────────────────────────────────────────────────

describe('useSessionHeartbeat', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    getMockGetMe().mockClear();
    getMockGetMe().mockResolvedValue({ data: { data: {} } });
    window.location.href = '';
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('sets up 5-minute interval on mount', async () => {
    renderHook(() => useSessionHeartbeat());

    // No call yet — interval has not fired
    expect(getMockGetMe()).not.toHaveBeenCalled();

    // Advance exactly 5 minutes — first tick fires
    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS);
    await Promise.resolve();

    expect(getMockGetMe()).toHaveBeenCalledTimes(1);
  });

  it('does not call authApi.getMe before 5 minutes', async () => {
    renderHook(() => useSessionHeartbeat());

    // Advance 4 minutes and 59 seconds — should not fire yet
    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS - 1);
    await Promise.resolve();

    expect(getMockGetMe()).not.toHaveBeenCalled();
  });

  it('redirects to /login?session=expired when API returns 401', async () => {
    getMockGetMe().mockRejectedValueOnce(makeAxiosError(401));

    renderHook(() => useSessionHeartbeat());

    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS);
    await Promise.resolve();
    await Promise.resolve();

    expect(window.location.href).toBe('/login?session=expired');
  });

  it('does NOT redirect when getMe succeeds (valid session)', async () => {
    renderHook(() => useSessionHeartbeat());

    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS);
    await Promise.resolve();
    await Promise.resolve();

    expect(window.location.href).toBe('');
  });

  it('does NOT redirect on transient network error (no HTTP response)', async () => {
    // Plain Error — isAxiosError is absent, so axios.isAxiosError returns false
    getMockGetMe().mockRejectedValueOnce(new Error('Network Error'));

    renderHook(() => useSessionHeartbeat());

    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS);
    await Promise.resolve();
    await Promise.resolve();

    expect(window.location.href).toBe('');
  });

  it('does NOT redirect on transient 500 server error', async () => {
    // Axios error with status 500 — isAxiosError true but status !== 401
    getMockGetMe().mockRejectedValueOnce(makeAxiosError(500));

    renderHook(() => useSessionHeartbeat());

    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS);
    await Promise.resolve();
    await Promise.resolve();

    expect(window.location.href).toBe('');
  });

  it('clears interval on unmount', async () => {
    const { unmount } = renderHook(() => useSessionHeartbeat());

    // Unmount before any interval fires
    unmount();

    // Advance well past the interval — should NOT trigger getMe
    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS * 2);
    await Promise.resolve();

    expect(getMockGetMe()).not.toHaveBeenCalled();
  });

  it('fires multiple times at 5-minute intervals', async () => {
    renderHook(() => useSessionHeartbeat());

    jest.advanceTimersByTime(SESSION_HEARTBEAT_MS * 3);
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(getMockGetMe()).toHaveBeenCalledTimes(3);
  });
});
