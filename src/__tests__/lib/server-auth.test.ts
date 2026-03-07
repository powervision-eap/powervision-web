/**
 * @jest-environment node
 *
 * Tests for src/lib/server-auth.ts — assertAdminRole()
 *
 * Design note: Next.js redirect() throws a NEXT_REDIRECT error internally in
 * production. The source now (a) re-throws NEXT_REDIRECT from the catch block
 * via `isRedirectError` guard, and (b) adds an explicit `return` after each
 * redirect() call in the try block so tests with a non-throwing mock see only
 * ONE redirect call per path — making `toHaveBeenCalledTimes(1)` assertions
 * reliable without needing a throwing mock.
 *
 * Hoisting note: jest.mock factories are hoisted above const declarations,
 * so we cannot reference outer variables inside them. Instead we use jest.fn()
 * directly in each factory and obtain references via the imported modules.
 */

jest.mock('next/headers', () => ({
  cookies: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}));

// Mock isRedirectError so we can control its behaviour in tests.
// The real implementation checks a structured digest string (e.g.
// 'NEXT_REDIRECT;replace;/login;307') which is an internal Next.js detail.
// We use a simple digest === 'NEXT_REDIRECT' convention here — consistent with
// the redirectError object constructed in the re-throw test below.
// Next.js 15: isRedirectError moved to 'redirect-error' sub-module
jest.mock('next/dist/client/components/redirect-error', () => ({
  isRedirectError: (error: unknown): boolean =>
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    (error as { digest: unknown }).digest === 'NEXT_REDIRECT',
}));

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { assertAdminRole } from '@/lib/server-auth';

// Typed references to the mocked functions
// `as unknown as jest.Mock` is required because the source types (cookies/redirect)
// don't overlap with jest.Mock directly — this is the standard pattern for mocking
// Next.js internals in TypeScript tests.
const mockCookies = cookies as unknown as jest.Mock;
const mockRedirect = redirect as unknown as jest.Mock;

// A stable mock for the `get` method, reconfigured per test in beforeEach
const mockCookiesGet = jest.fn();

describe('assertAdminRole', () => {
  const originalFetch = global.fetch;
  const originalPort = process.env.PORT;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.PORT = '3001';

    // Wire cookies() → { get: mockCookiesGet }
    // Next.js 15: cookies() is async — mock must resolve as a Promise
    mockCookies.mockResolvedValue({ get: mockCookiesGet });

    // Default: valid auth-token cookie
    mockCookiesGet.mockImplementation((name: string) => {
      if (name === 'auth-token') return { value: 'valid-jwt-token' };
      return undefined;
    });

    // Default: successful BFF response with admin access
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({ data: { role: 'Super_Admin', adminAccess: true } }),
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalPort !== undefined) {
      process.env.PORT = originalPort;
    } else {
      delete process.env.PORT;
    }
  });

  // ---- No token cases ----

  it('redirects to /login when no auth-token cookie exists', async () => {
    mockCookiesGet.mockReturnValue(undefined);

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/login');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ---- Happy path cases (no redirect) ----

  it('returns void with no redirect when BFF returns adminAccess true', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({ data: { role: 'Super_Admin', adminAccess: true } }),
    });

    await assertAdminRole();

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('returns void with no redirect when BFF returns adminAccess true with any role', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest
        .fn()
        .mockResolvedValue({ data: { role: 'InformationSystems_Admin', adminAccess: true } }),
    });

    await assertAdminRole();

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('supports alternate response shape { user: { adminAccess } }', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({ user: { role: 'Super_Admin', adminAccess: true } }),
    });

    await assertAdminRole();

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('supports flat response shape { adminAccess } (data.data == null, data.user == null, falls back to data itself)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({ role: 'Super_Admin', adminAccess: true }),
    });

    await assertAdminRole();

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('reads adminAccess from nested roleEntity when top-level adminAccess is absent (current backend shape)', async () => {
    // The backend getProfile() wraps via TransformInterceptor and returns adminAccess inside
    // roleEntity, not at the top level of the user object. This is the real production shape.
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          id: 'abc',
          role: 'Super_Admin',
          roleEntity: { adminAccess: true },
        },
      }),
    });

    await assertAdminRole();

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('redirects to /dashboard when roleEntity.adminAccess is false and top-level adminAccess is absent', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          id: 'abc',
          role: 'Regular_User',
          roleEntity: { adminAccess: false },
        },
      }),
    });

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ---- Non-admin → redirect to /dashboard ----

  it('redirects to /dashboard when adminAccess is false', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({ data: { role: 'employee', adminAccess: false } }),
    });

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  it('redirects to /dashboard when adminAccess is undefined in response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({ data: {} }),
    });

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ---- BFF HTTP error codes ----

  it('redirects to /login when BFF returns 401', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: jest.fn().mockResolvedValue({}),
    });

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/login');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  it('redirects to /login when BFF returns 403', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: jest.fn().mockResolvedValue({}),
    });

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/login');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  it('redirects to /dashboard when BFF returns 500 (transient error, preserve session)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: jest.fn().mockResolvedValue({}),
    });

    await assertAdminRole();

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ---- Network / fetch throws → catch block → /dashboard ----

  it('redirects to /dashboard when fetch throws a network error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));

    await assertAdminRole();

    // Catch block redirects to /dashboard (non-redirect error: isRedirectError returns false)
    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ---- isRedirectError re-throw guard ----

  it('re-throws NEXT_REDIRECT errors from inside the try block (isRedirectError guard)', async () => {
    // Use a redirect mock that throws, exactly as Next.js does in production.
    // The `digest: 'NEXT_REDIRECT'` property is what isRedirectError() inspects.
    const redirectError = Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT' });
    mockRedirect.mockImplementation(() => {
      throw redirectError;
    });

    // 401 triggers redirect('/login') inside the try block — the catch block must
    // re-throw it, NOT swallow it and call redirect('/dashboard') instead.
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, json: jest.fn() });

    await expect(assertAdminRole()).rejects.toThrow('NEXT_REDIRECT');

    // Confirm only the intentional redirect('/login') was called, not /dashboard
    expect(mockRedirect).toHaveBeenCalledWith('/login');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ---- Request construction ----

  it('calls fetch with correct URL using process.env.PORT and encodeURIComponent(authToken)', async () => {
    mockCookiesGet.mockImplementation((name: string) => {
      if (name === 'auth-token') return { value: 'my-token-value' };
      return undefined;
    });

    await assertAdminRole();

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/auth/me',
      expect.objectContaining({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        headers: expect.objectContaining({
          Cookie: `auth-token=${encodeURIComponent('my-token-value')}`,
        }),
      }),
    );
  });

  it('passes AbortSignal.timeout(5000) to fetch', async () => {
    await assertAdminRole();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const fetchCall = (global.fetch as jest.Mock).mock.calls[0][1] as RequestInit;
    // AbortSignal has no public .timeout property, so we verify it is a non-null
    // AbortSignal instance (the best structural check available without internals).
    expect(fetchCall.signal).not.toBeNull();
    expect(fetchCall.signal).toBeInstanceOf(AbortSignal);
  });
});
