// Use real usePermission hook — this file tests its implementation directly.
// jest.setup.ts provides a global mock so page tests get all-permissive flags
// by default; we unmock here so the real hook logic runs against the mocked store.
jest.unmock('@/hooks/usePermission');
import { renderHook } from '@testing-library/react';
import { usePermission, useIsRestricted, useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

function setupStore({
  canFn = jest.fn(() => false),
  isRestrictedFn = jest.fn(() => false),
  adminAccess = false,
}: {
  canFn?: jest.Mock;
  isRestrictedFn?: jest.Mock;
  adminAccess?: boolean;
} = {}) {
  mockedUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) =>
    selector({
      user: { roleEntity: { adminAccess } },
      can: canFn,
      isRestricted: isRestrictedFn,
    }),
  );
  return { canFn, isRestrictedFn };
}

// ── usePermission ─────────────────────────────────────────────────────────────

describe('usePermission', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns true when store.can returns true for the given module + action', () => {
    const { canFn } = setupStore({ canFn: jest.fn(() => true) });

    const { result } = renderHook(() => usePermission('scheduler_portal', 'read'));

    expect(result.current).toBe(true);
    expect(canFn).toHaveBeenCalledWith('scheduler_portal', 'read');
  });

  it('returns false when store.can returns false', () => {
    setupStore({ canFn: jest.fn(() => false) });

    const { result } = renderHook(() => usePermission('provider_portal', 'delete'));

    expect(result.current).toBe(false);
  });

  it('passes the correct module key to store.can', () => {
    const { canFn } = setupStore({ canFn: jest.fn(() => false) });

    renderHook(() => usePermission('hotline_portal', 'navigate'));

    expect(canFn).toHaveBeenCalledWith('hotline_portal', 'navigate');
  });

  it('passes the correct action to store.can', () => {
    const { canFn } = setupStore({ canFn: jest.fn(() => true) });

    renderHook(() => usePermission('dashboard', 'update'));

    expect(canFn).toHaveBeenCalledWith('dashboard', 'update');
  });

  it('works for all 5 permission actions', () => {
    const actions = ['navigate', 'read', 'create', 'update', 'delete'] as const;

    actions.forEach((action) => {
      const canFn = jest.fn(() => true);
      setupStore({ canFn });

      const { result } = renderHook(() => usePermission('user_profile', action));

      expect(result.current).toBe(true);
      expect(canFn).toHaveBeenCalledWith('user_profile', action);
    });
  });
});

// ── useIsRestricted ───────────────────────────────────────────────────────────

describe('useIsRestricted', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns true when store.isRestricted returns true', () => {
    const { isRestrictedFn } = setupStore({ isRestrictedFn: jest.fn(() => true) });

    const { result } = renderHook(() => useIsRestricted('provider_portal'));

    expect(result.current).toBe(true);
    expect(isRestrictedFn).toHaveBeenCalledWith('provider_portal');
  });

  it('returns false when store.isRestricted returns false', () => {
    setupStore({ isRestrictedFn: jest.fn(() => false) });

    const { result } = renderHook(() => useIsRestricted('session_log'));

    expect(result.current).toBe(false);
  });

  it('passes the correct module key to store.isRestricted', () => {
    const { isRestrictedFn } = setupStore({ isRestrictedFn: jest.fn(() => false) });

    renderHook(() => useIsRestricted('mobile_client_portal'));

    expect(isRestrictedFn).toHaveBeenCalledWith('mobile_client_portal');
  });
});

// ── useModulePermissions (TC-7.2) ─────────────────────────────────────────────

describe('useModulePermissions', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns isAdmin=true and all flags=true for an admin user, ignoring store.can', () => {
    // Store can() deliberately returns false to confirm admin bypass overrides it
    setupStore({ canFn: jest.fn(() => false), adminAccess: true });

    const { result } = renderHook(() => useModulePermissions('account_management'));

    expect(result.current.isAdmin).toBe(true);
    expect(result.current.canNavigate).toBe(true);
    expect(result.current.canRead).toBe(true);
    expect(result.current.canCreate).toBe(true);
    expect(result.current.canUpdate).toBe(true);
    expect(result.current.canDelete).toBe(true);
    expect(result.current.isRestricted).toBe(false);
  });

  it('returns isAdmin=false and all flags=false when non-admin has no permissions (pre-hydration state)', () => {
    setupStore({ canFn: jest.fn(() => false), adminAccess: false });

    const { result } = renderHook(() => useModulePermissions('session_log'));

    expect(result.current.isAdmin).toBe(false);
    expect(result.current.canCreate).toBe(false);
    expect(result.current.canUpdate).toBe(false);
    expect(result.current.canDelete).toBe(false);
  });

  it('returns correct granular flags — create-only role', () => {
    setupStore({
      canFn: jest.fn((_mod: string, action: string) => action === 'create'),
      adminAccess: false,
    });

    const { result } = renderHook(() => useModulePermissions('session_log'));

    expect(result.current.canCreate).toBe(true);
    expect(result.current.canRead).toBe(false);
    expect(result.current.canUpdate).toBe(false);
    expect(result.current.canDelete).toBe(false);
  });

  it('returns correct granular flags — update-only role', () => {
    setupStore({
      canFn: jest.fn((_mod: string, action: string) => action === 'update'),
      adminAccess: false,
    });

    const { result } = renderHook(() => useModulePermissions('provider_portal'));

    expect(result.current.canUpdate).toBe(true);
    expect(result.current.canCreate).toBe(false);
    expect(result.current.canDelete).toBe(false);
  });

  it('returns correct granular flags — read-only role', () => {
    setupStore({
      canFn: jest.fn((_mod: string, action: string) => action === 'navigate' || action === 'read'),
      adminAccess: false,
    });

    const { result } = renderHook(() => useModulePermissions('hotline_portal'));

    expect(result.current.canNavigate).toBe(true);
    expect(result.current.canRead).toBe(true);
    expect(result.current.canCreate).toBe(false);
    expect(result.current.canUpdate).toBe(false);
    expect(result.current.canDelete).toBe(false);
  });

  it('passes the correct module key to store.can for each flag', () => {
    const canFn = jest.fn(() => false);
    setupStore({ canFn, adminAccess: false });

    renderHook(() => useModulePermissions('scheduler_portal'));

    expect(canFn).toHaveBeenCalledWith('scheduler_portal', 'navigate');
    expect(canFn).toHaveBeenCalledWith('scheduler_portal', 'read');
    expect(canFn).toHaveBeenCalledWith('scheduler_portal', 'create');
    expect(canFn).toHaveBeenCalledWith('scheduler_portal', 'update');
    expect(canFn).toHaveBeenCalledWith('scheduler_portal', 'delete');
  });

  it('reflects isRestricted from the store for non-admin users', () => {
    setupStore({
      isRestrictedFn: jest.fn(() => true),
      adminAccess: false,
    });

    const { result } = renderHook(() => useModulePermissions('provider_portal'));

    expect(result.current.isRestricted).toBe(true);
    expect(result.current.isAdmin).toBe(false);
  });

  it('isRestricted is always false for admin users even when store returns true', () => {
    setupStore({
      isRestrictedFn: jest.fn(() => true),
      adminAccess: true,
    });

    const { result } = renderHook(() => useModulePermissions('provider_portal'));

    // Admin bypass sets isRestricted=false regardless of store value
    expect(result.current.isRestricted).toBe(false);
  });
});

// ── C-1 hydration guard — route redirect safety ───────────────────────────────
//
// Route-guard pages use the pattern:
//   useEffect(() => { if (!user) return; if (!canX) router.replace(...); }, [user, canX])
//
// The hook must return canCreate=false before modulePermissions loads (user=null state).
// If canCreate were true when unhydrated, the guard would never redirect.
// If canCreate is false (correct), the !user guard prevents a false-deny redirect.
// This test verifies the hook returns false for all flags when user has no loaded permissions.

describe('C-1 hydration guard — pre-hydration state', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns canCreate=false when user=null (auth store not yet hydrated)', () => {
    // Simulate store state before fetchUser() completes: user=null, modulePermissions={}
    mockedUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) =>
      selector({
        user: null,
        can: jest.fn(() => false), // modulePermissions={} → can() always false
        isRestricted: jest.fn(() => false),
      }),
    );

    const { result } = renderHook(() => useModulePermissions('account_management'));

    // Hook returns false — route guard's `if (!user) return` prevents redirect
    expect(result.current.canCreate).toBe(false);
    expect(result.current.canUpdate).toBe(false);
    expect(result.current.canDelete).toBe(false);
    // isAdmin also false — null user is not an admin
    expect(result.current.isAdmin).toBe(false);
  });

  it('returns canCreate=true after permissions load (user defined, flags granted)', () => {
    mockedUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) =>
      selector({
        user: { id: 'u1', roleEntity: { adminAccess: false } },
        can: jest.fn((_mod: string, action: string) => action === 'create'),
        isRestricted: jest.fn(() => false),
      }),
    );

    const { result } = renderHook(() => useModulePermissions('account_management'));

    expect(result.current.canCreate).toBe(true);
    expect(result.current.canUpdate).toBe(false);
  });
});
