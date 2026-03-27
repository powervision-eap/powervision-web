/**
 * @jest-environment node
 *
 * Tests for src/lib/server-auth.ts — assertPermission()
 *
 * Mirrors the assertAdminRole() test patterns from server-auth.test.ts.
 * assertPermission(module, action) enforces module-level access control:
 *   - Admin users (adminAccess=true) bypass all checks
 *   - Non-admin users must have modulePermissions[module][canAction]=true
 *   - When BFF doesn't return modulePermissions (current state), non-admins are denied (fail-closed)
 *   - Logs a warning on every deny for SOC 2 audit evidence
 */

jest.mock('next/headers', () => ({
  cookies: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  redirect: jest.fn(),
}));

jest.mock('next/dist/client/components/redirect-error', () => ({
  isRedirectError: (error: unknown): boolean =>
    typeof error === 'object' &&
    error !== null &&
    'digest' in error &&
    (error as { digest: unknown }).digest === 'NEXT_REDIRECT',
}));

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { assertPermission } from '@/lib/server-auth';

const mockCookies = cookies as unknown as jest.Mock;
const mockRedirect = redirect as unknown as jest.Mock;
const mockCookiesGet = jest.fn();

describe('assertPermission', () => {
  const originalFetch = global.fetch;
  const originalPort = process.env.PORT;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env.PORT = '3001';

    mockCookies.mockResolvedValue({ get: mockCookiesGet });

    // Default: valid auth-token cookie
    mockCookiesGet.mockImplementation((name: string) => {
      if (name === 'auth-token') return { value: 'valid-jwt-token' };
      return undefined;
    });

    // Default: admin user (bypass all checks)
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: { role: 'Super_Admin', adminAccess: true },
      }),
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

  // ── No token ──────────────────────────────────────────────────────────────

  it('redirects to /login when no auth-token cookie exists', async () => {
    mockCookiesGet.mockReturnValue(undefined);

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/login');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ── Admin bypass ──────────────────────────────────────────────────────────

  it('does not redirect when user has adminAccess=true (bypass)', async () => {
    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('bypasses for any module when user is admin', async () => {
    await assertPermission('assessments', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('reads adminAccess from nested roleEntity (current backend shape)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: { role: 'Super_Admin', roleEntity: { adminAccess: true } },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  // ── Non-admin without modulePermissions (fail-closed) ─────────────────────

  it('redirects to /dashboard when non-admin user has no modulePermissions (fail-closed)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: { role: 'EAPCounseling_Counselor', adminAccess: false },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  it('redirects to /dashboard when non-admin has empty modulePermissions', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'EAPCounseling_Counselor',
          adminAccess: false,
          modulePermissions: {},
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  // ── Non-admin with modulePermissions ──────────────────────────────────────

  it('does not redirect when non-admin has canNavigate=true for the requested module', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            settings_management: { canNavigate: true, canRead: true },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('redirects when non-admin has canNavigate=false for the requested module', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            settings_management: { canNavigate: false, canRead: true },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  it('does not redirect when non-admin has canRead=true and action is read', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            assessments: { canNavigate: true, canRead: true, canCreate: false },
          },
        },
      }),
    });

    await assertPermission('assessments', 'read');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('redirects when non-admin lacks the specific action flag', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            assessments: { canNavigate: true, canRead: true, canCreate: false },
          },
        },
      }),
    });

    await assertPermission('assessments', 'create');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  it('redirects when non-admin has permissions for a different module', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            account_management: { canNavigate: true, canRead: true },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  // ── Legacy accessLevel fallback ───────────────────────────────────────────

  it('allows navigate when legacy accessLevel is non-none and action is navigate', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            settings_management: { accessLevel: 'read' },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('denies navigate when legacy accessLevel is none', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            settings_management: { accessLevel: 'none' },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  it('legacy accessLevel fallback only applies for navigate action, not read', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            settings_management: { accessLevel: 'full' },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'read');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  // ── roleEntity.permissions fallback path ──────────────────────────────────

  it('reads permissions from roleEntity.permissions when modulePermissions is absent', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          roleEntity: {
            adminAccess: false,
            permissions: {
              settings_management: { canNavigate: true },
            },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  // ── Alternate response shapes ─────────────────────────────────────────────

  it('supports { user: { ... } } response shape', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        user: {
          role: 'AccountManagement_Manager',
          adminAccess: false,
          modulePermissions: {
            settings_management: { canNavigate: true },
          },
        },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).not.toHaveBeenCalled();
  });

  // ── BFF error codes ───────────────────────────────────────────────────────

  it('redirects to /login when BFF returns 401', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: jest.fn().mockResolvedValue({}),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/login');
  });

  it('redirects to /login when BFF returns 403', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: jest.fn().mockResolvedValue({}),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/login');
  });

  it('redirects to /dashboard when BFF returns 500 (transient)', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      json: jest.fn().mockResolvedValue({}),
    });

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  // ── Network errors ────────────────────────────────────────────────────────

  it('redirects to /dashboard when fetch throws a network error', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));

    await assertPermission('settings_management', 'navigate');

    expect(mockRedirect).toHaveBeenCalledWith('/dashboard');
  });

  // ── isRedirectError re-throw guard ────────────────────────────────────────

  it('re-throws NEXT_REDIRECT errors (isRedirectError guard)', async () => {
    const redirectError = Object.assign(new Error('NEXT_REDIRECT'), { digest: 'NEXT_REDIRECT' });
    mockRedirect.mockImplementation(() => {
      throw redirectError;
    });

    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 401, json: jest.fn() });

    await expect(assertPermission('settings_management', 'navigate')).rejects.toThrow(
      'NEXT_REDIRECT',
    );

    expect(mockRedirect).toHaveBeenCalledWith('/login');
    expect(mockRedirect).toHaveBeenCalledTimes(1);
  });

  // ── SOC 2 audit logging ───────────────────────────────────────────────────

  it('logs a warning on deny with module and action for SOC 2 audit', async () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue({
        data: { role: 'EAPCounseling_Counselor', adminAccess: false },
      }),
    });

    await assertPermission('settings_management', 'navigate');

    expect(warnSpy).toHaveBeenCalledWith(
      '[assertPermission] denied module=%s action=%s',
      'settings_management',
      'navigate',
    );

    warnSpy.mockRestore();
  });

  it('does not log a warning when access is granted (admin bypass)', async () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    await assertPermission('settings_management', 'navigate');

    expect(warnSpy).not.toHaveBeenCalled();

    warnSpy.mockRestore();
  });

  // ── Request construction ──────────────────────────────────────────────────

  it('calls /api/auth/me via loopback with correct port and cookie', async () => {
    mockCookiesGet.mockImplementation((name: string) => {
      if (name === 'auth-token') return { value: 'test-token' };
      return undefined;
    });

    await assertPermission('settings_management', 'navigate');

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:3001/api/auth/me',
      expect.objectContaining({
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        headers: expect.objectContaining({
          Cookie: `auth-token=${encodeURIComponent('test-token')}`,
        }),
      }),
    );
  });
});
