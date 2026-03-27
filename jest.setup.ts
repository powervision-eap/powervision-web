import '@testing-library/jest-dom';

// Force auth mode for all tests — middleware tests must verify real auth behaviour.
// NEXT_PUBLIC_DEV_MODE is set to 'true' in .env for local npm run dev convenience,
// but tests should always run against the production code path.
process.env.NEXT_PUBLIC_DEV_MODE = 'false';

// ---------------------------------------------------------------------------
// Global auth-store mock
//
// Returns a permissive admin user so components that guard rendering on
// `user` or `canCreate/canUpdate` (e.g. `if (!user || !canCreate) return null`)
// don't silently render empty in unit tests.
//
// Individual test files that call jest.mock('@/stores/auth-store', ...) in their
// own body override this global factory — existing auth/permission tests are unaffected.
// ---------------------------------------------------------------------------
jest.mock('@/stores/auth-store', () => {
  const mockUser = {
    id: 'test-user-1',
    email: 'admin@test.com',
    firstName: 'Test',
    lastName: 'Admin',
    roleEntity: { adminAccess: true, cmsAccess: true, mobileAccess: false },
  };
  const mockState = {
    user: mockUser,
    permissionMap: {},
    can: () => true,
    isRestricted: () => false,
    setUser: jest.fn(),
    logout: jest.fn(),
    refreshUser: jest.fn(),
  };
  return {
    useAuthStore: (selector?: (state: typeof mockState) => unknown) =>
      typeof selector === 'function' ? selector(mockState) : mockState,
  };
});

// ---------------------------------------------------------------------------
// Global usePermission mock
//
// Returns all-permissive flags so permission-gated buttons (Add, Edit, Delete)
// render in tests that don't specifically test RBAC behaviour.
//
// Individual test files that mock '@/hooks/usePermission' override this.
// ---------------------------------------------------------------------------
jest.mock('@/hooks/usePermission', () => ({
  usePermission: () => true,
  useIsRestricted: () => false,
  useModulePermissions: () => ({
    canNavigate: true,
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    isRestricted: false,
    isAdmin: true,
  }),
}));

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => '/dashboard',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

// Mock ResizeObserver (required by Radix UI primitives in jsdom)
// Mock Element.scrollIntoView (not implemented in jsdom)
if (typeof window !== 'undefined') {
  Element.prototype.scrollIntoView = jest.fn();
}

if (typeof window !== 'undefined' && !window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

// Mock window.matchMedia (only in jsdom environment)
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
}
