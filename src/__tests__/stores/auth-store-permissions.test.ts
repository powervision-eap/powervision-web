/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
/**
 * Tests for the permissions versioning pipeline in auth-store.
 *
 * Covers:
 *   - checkPermissionsVersion: triggers loadPermissions only when server version > stored
 *   - loadPermissions: not called when version is unchanged
 *   - loadPermissions: not called when user has no roleId
 */
import { useAuthStore } from '@/stores/auth-store';
import type { User } from '@/lib/api';

// ── Mock dependencies ─────────────────────────────────────────────────────────

jest.mock('@/lib/api', () => ({
  authApi: {
    login: jest.fn(),
    verifyOtp: jest.fn(),
    resendOtp: jest.fn(),
    logout: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    changePassword: jest.fn(),
    setInitialPassword: jest.fn(),
    getMe: jest.fn(),
  },
  getErrorMessage: jest.fn((e: unknown) => (e instanceof Error ? e.message : 'error')),
}));

const mockGetPermissions = jest.fn();
jest.mock('@/lib/services/roles', () => ({
  rolesService: { getPermissions: (...args: unknown[]) => mockGetPermissions(...args) },
  buildPermissionMap: jest.fn(() => ({})),
  hasAtLeastLevel: jest.fn(() => false),
  canPerformAction: jest.fn(() => false),
  isRestricted: jest.fn(() => false),
}));

jest.mock('@/lib/services/settings', () => ({
  settingsService: {
    getSessionTimeout: jest.fn().mockResolvedValue({
      data: { data: { adminTimeoutMinutes: 15, defaultTimeoutMinutes: 30 } },
    }),
  },
}));

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeUser(roleId: string | null = 'role-123'): User {
  return {
    id: 'user-1',
    email: 'admin@test.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'Super_Admin',
    roleId: roleId ?? undefined,
    createdAt: '2026-01-01T00:00:00Z',
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('auth-store — checkPermissionsVersion', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      modulePermissions: {},
      permissionsVersion: null,
    } as Parameters<typeof useAuthStore.setState>[0]);
  });

  it('does NOT call loadPermissions when serverVersion equals stored version', () => {
    const VERSION = 1_700_000_000_000;
    useAuthStore.setState({
      user: makeUser(),
      isAuthenticated: true,
      permissionsVersion: VERSION,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(VERSION);

    // Same version — no reload needed
    expect(mockGetPermissions).not.toHaveBeenCalled();
    // Version is still updated in store
    expect(useAuthStore.getState().permissionsVersion).toBe(VERSION);
  });

  it('does NOT call loadPermissions when serverVersion is older than stored', () => {
    const STORED = 1_700_000_000_000;
    const OLDER = STORED - 1;
    useAuthStore.setState({
      user: makeUser(),
      isAuthenticated: true,
      permissionsVersion: STORED,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(OLDER);

    expect(mockGetPermissions).not.toHaveBeenCalled();
  });

  it('calls loadPermissions when serverVersion is NEWER than stored version', async () => {
    const STORED = 1_700_000_000_000;
    const NEWER = STORED + 1;
    mockGetPermissions.mockResolvedValue({ data: { data: [] } });

    useAuthStore.setState({
      user: makeUser('role-abc'),
      isAuthenticated: true,
      permissionsVersion: STORED,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(NEWER);

    // Allow async loadPermissions to run
    await Promise.resolve();

    expect(mockGetPermissions).toHaveBeenCalledWith('role-abc');
    // Store version is updated to the server version
    expect(useAuthStore.getState().permissionsVersion).toBe(NEWER);
  });

  it('does NOT call loadPermissions when user has no roleId', () => {
    const STORED = 1_700_000_000_000;
    const NEWER = STORED + 9999;

    useAuthStore.setState({
      user: makeUser(null), // no roleId
      isAuthenticated: true,
      permissionsVersion: STORED,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(NEWER);

    expect(mockGetPermissions).not.toHaveBeenCalled();
  });

  it('does NOT call loadPermissions when user is null (unauthenticated)', () => {
    const NEWER = 1_700_000_000_999;

    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      permissionsVersion: 1_700_000_000_000,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(NEWER);

    expect(mockGetPermissions).not.toHaveBeenCalled();
  });

  it('updates permissionsVersion in store to serverVersion regardless', () => {
    const NEW_VERSION = 1_800_000_000_000;

    useAuthStore.setState({
      user: makeUser(),
      isAuthenticated: true,
      permissionsVersion: 1_700_000_000_000,
    } as Parameters<typeof useAuthStore.setState>[0]);

    mockGetPermissions.mockResolvedValue({ data: { data: [] } });
    useAuthStore.getState().checkPermissionsVersion(NEW_VERSION);

    expect(useAuthStore.getState().permissionsVersion).toBe(NEW_VERSION);
  });
});
