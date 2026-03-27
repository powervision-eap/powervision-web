// Use real usePermission hook — this file tests its implementation directly.
// jest.setup.ts provides a global mock so page tests get all-permissive flags
// by default; we unmock here so the real hook logic runs against the mocked store.
jest.unmock('@/hooks/usePermission');
import { renderHook } from '@testing-library/react';
import { usePermission, useIsRestricted } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

// ── Fixtures ──────────────────────────────────────────────────────────────────

function setupStore({
  canFn = jest.fn(() => false),
  isRestrictedFn = jest.fn(() => false),
}: {
  canFn?: jest.Mock;
  isRestrictedFn?: jest.Mock;
} = {}) {
  mockedUseAuthStore.mockImplementation((selector: (s: unknown) => unknown) =>
    selector({ can: canFn, isRestricted: isRestrictedFn }),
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
