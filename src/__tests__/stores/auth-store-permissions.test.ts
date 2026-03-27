/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
// Use real auth-store — this file tests its implementation directly.
// jest.setup.ts provides a global mock so page tests get a permissive user by
// default; we unmock here so Zustand's setState/getState methods are available.
jest.unmock('@/stores/auth-store');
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

const mockGetMyPermissions = jest.fn();
const mockGetPermissions = jest.fn(); // kept for admin-path tests
jest.mock('@/lib/services/roles', () => ({
  rolesService: {
    // loadPermissions now uses getMyPermissions (accessible to all users).
    // getPermissions is still available for admin-only paths.
    getMyPermissions: (...args: unknown[]) => mockGetMyPermissions(...args),
    getPermissions: (...args: unknown[]) => mockGetPermissions(...args),
  },
  buildPermissionMap: jest.fn(() => ({})),
  hasAtLeastLevel: jest.fn(() => false),
  canPerformAction: jest.fn(() => false),
}));

jest.mock('@/lib/services/settings', () => ({
  settingsService: {
    getSessionTimeout: jest.fn().mockResolvedValue({
      data: { data: { adminTimeoutMinutes: 15, defaultTimeoutMinutes: 30 } },
    }),
  },
}));

const mockTrackException = jest.fn();
const mockTrackEvent = jest.fn();
jest.mock('@/lib/services/appInsights', () => ({
  appInsightsService: {
    trackException: (...args: unknown[]) => mockTrackException(...args),
    trackEvent: (...args: unknown[]) => mockTrackEvent(...args),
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
    expect(mockGetMyPermissions).not.toHaveBeenCalled();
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

    expect(mockGetMyPermissions).not.toHaveBeenCalled();
  });

  it('calls loadPermissions when serverVersion is NEWER than stored version', async () => {
    const STORED = 1_700_000_000_000;
    const NEWER = STORED + 1;
    mockGetMyPermissions.mockResolvedValue({ data: { data: [] } });

    useAuthStore.setState({
      user: makeUser('role-abc'),
      isAuthenticated: true,
      permissionsVersion: STORED,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(NEWER);

    // Allow async loadPermissions to run
    await Promise.resolve();

    expect(mockGetMyPermissions).toHaveBeenCalledWith();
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

    expect(mockGetMyPermissions).not.toHaveBeenCalled();
  });

  it('does NOT call loadPermissions when user is null (unauthenticated)', () => {
    const NEWER = 1_700_000_000_999;

    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      permissionsVersion: 1_700_000_000_000,
    } as Parameters<typeof useAuthStore.setState>[0]);

    useAuthStore.getState().checkPermissionsVersion(NEWER);

    expect(mockGetMyPermissions).not.toHaveBeenCalled();
  });

  it('updates permissionsVersion in store to serverVersion regardless', () => {
    const NEW_VERSION = 1_800_000_000_000;

    useAuthStore.setState({
      user: makeUser(),
      isAuthenticated: true,
      permissionsVersion: 1_700_000_000_000,
    } as Parameters<typeof useAuthStore.setState>[0]);

    mockGetMyPermissions.mockResolvedValue({ data: { data: [] } });
    useAuthStore.getState().checkPermissionsVersion(NEW_VERSION);

    expect(useAuthStore.getState().permissionsVersion).toBe(NEW_VERSION);
  });
});

// ── loadPermissions direct tests ──────────────────────────────────────────────

describe('auth-store — loadPermissions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      modulePermissions: {},
      permissionsVersion: null,
    } as Parameters<typeof useAuthStore.setState>[0]);
  });

  it('sets modulePermissions to {} and tracks exception when API call fails', async () => {
    const networkError = new Error('Network error');
    mockGetMyPermissions.mockRejectedValue(networkError);

    useAuthStore.setState({
      user: makeUser('role-abc'),
      isAuthenticated: true,
    } as Parameters<typeof useAuthStore.setState>[0]);

    await useAuthStore.getState().loadPermissions('role-abc');

    expect(useAuthStore.getState().modulePermissions).toEqual({});
    expect(mockGetMyPermissions).toHaveBeenCalledWith();
    expect(mockTrackException).toHaveBeenCalledWith(networkError, {
      source: 'auth-store:loadPermissions',
      roleId: 'role-abc',
    });
  });

  it('wraps non-Error rejections in an Error before tracking exception', async () => {
    mockGetMyPermissions.mockRejectedValue('plain string error');

    await useAuthStore.getState().loadPermissions('role-xyz');

    expect(mockTrackException).toHaveBeenCalledWith(expect.any(Error), {
      source: 'auth-store:loadPermissions',
      roleId: 'role-xyz',
    });
    const trackedError: Error = (mockTrackException.mock.calls[0] as [Error])[0];
    expect(trackedError.message).toBe('plain string error');
  });

  it('populates modulePermissions on successful API call', async () => {
    const mockPerm = {
      id: 'p1',
      roleId: 'role-abc',
      module: 'account_management',
      canNavigate: true,
      canRead: true,
      canCreate: false,
      canUpdate: false,
      canDelete: false,

      accessLevel: 'read' as const,
    };
    mockGetMyPermissions.mockResolvedValue({ data: { data: [mockPerm] } });

    const { buildPermissionMap } = jest.requireMock('@/lib/services/roles');
    const expectedMap = { account_management: mockPerm };
    buildPermissionMap.mockReturnValue(expectedMap);

    await useAuthStore.getState().loadPermissions('role-abc');

    expect(buildPermissionMap).toHaveBeenCalledWith([mockPerm]);
    expect(useAuthStore.getState().modulePermissions).toEqual(expectedMap);
    expect(mockTrackException).not.toHaveBeenCalled();
  });

  it('sets modulePermissions to {} when API returns non-array data', async () => {
    // Simulates response envelope mismatch: res.data.data is an object, not array
    const originalEnv = process.env.NEXT_PUBLIC_APP_ENV;
    process.env.NEXT_PUBLIC_APP_ENV = 'development';
    mockGetMyPermissions.mockResolvedValue({ data: { data: { permissions: [] } } });

    const { buildPermissionMap } = jest.requireMock('@/lib/services/roles');
    buildPermissionMap.mockReturnValue({});

    await useAuthStore.getState().loadPermissions('role-abc');

    // Non-array falls back to [], buildPermissionMap called with []
    expect(buildPermissionMap).toHaveBeenCalledWith([]);
    expect(mockTrackException).not.toHaveBeenCalled();
    // development env: console.warn fires, no telemetry event
    expect(mockTrackEvent).not.toHaveBeenCalled();
    process.env.NEXT_PUBLIC_APP_ENV = originalEnv;
  });

  it('emits console.warn in development when API returns empty permissions array', async () => {
    const originalEnv = process.env.NEXT_PUBLIC_APP_ENV;
    process.env.NEXT_PUBLIC_APP_ENV = 'development';
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    mockGetMyPermissions.mockResolvedValue({ data: { data: [] } });

    await useAuthStore.getState().loadPermissions('role-empty');

    expect(warnSpy).toHaveBeenCalledWith(
      '[loadPermissions] API returned empty permissions array for roleId:',
      'role-empty',
    );
    expect(mockTrackEvent).not.toHaveBeenCalled(); // dev branch: warn only, no telemetry event

    warnSpy.mockRestore();
    process.env.NEXT_PUBLIC_APP_ENV = originalEnv;
  });

  it('tracks App Insights event (not console.warn) when empty array in production', async () => {
    const originalEnv = process.env.NEXT_PUBLIC_APP_ENV;
    process.env.NEXT_PUBLIC_APP_ENV = 'production';
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);

    mockGetMyPermissions.mockResolvedValue({ data: { data: [] } });

    await useAuthStore.getState().loadPermissions('role-empty-prod');

    expect(warnSpy).not.toHaveBeenCalled();
    expect(mockTrackEvent).toHaveBeenCalledWith('loadPermissions_empty_array', {
      roleId: 'role-empty-prod',
    });

    warnSpy.mockRestore();
    process.env.NEXT_PUBLIC_APP_ENV = originalEnv;
  });
});
