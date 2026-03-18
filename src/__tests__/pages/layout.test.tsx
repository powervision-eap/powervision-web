/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import DashboardLayout from '@/app/(dashboard)/layout';
import { useAuthStore } from '@/stores';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/stores', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/lib/sprint-config', () => ({
  isRouteEnabled: jest.fn().mockReturnValue(true),
  getSprintLabel: jest.fn().mockReturnValue('Sprint N'),
}));

// Override global jest.setup.ts mock to get controllable useRouter / usePathname
const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockPathname = '/dashboard';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(() => ({
    push: mockPush,
    replace: mockReplace,
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  })),
  usePathname: jest.fn(() => mockPathname),
  useSearchParams: jest.fn(() => new URLSearchParams()),
  useParams: jest.fn(() => ({})),
}));

// next/image is handled by nextJest; explicit fallback strips non-HTML props (e.g. priority)
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({
    priority: _priority,
    ...props
  }: React.ImgHTMLAttributes<HTMLImageElement> & { priority?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ''} />
  ),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

const mockFetchUser = jest.fn();
const mockLogout = jest.fn();
const mockUpdateLastActivity = jest.fn();
const mockCheckSessionTimeout = jest.fn().mockReturnValue(false);
const mockExtendSession = jest.fn();

function setupStore(user: unknown) {
  mockedUseAuthStore.mockReturnValue({
    user,
    logout: mockLogout,
    fetchUser: mockFetchUser,
    updateLastActivity: mockUpdateLastActivity,
    checkSessionTimeout: mockCheckSessionTimeout,
    extendSession: mockExtendSession,
    showSessionWarning: false,
    lastActivity: Date.now(),
    sessionTimeoutMinutes: 30,
    // Required by the module-permission nav filter
    can: jest.fn().mockReturnValue(false),
  });
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('DashboardLayout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchUser.mockResolvedValue(undefined);
    mockLogout.mockResolvedValue(undefined);
    mockPathname = '/dashboard';
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows "Users" nav link when user has roleEntity.adminAccess=true', () => {
    setupStore({
      id: 'u1',
      firstName: 'Admin',
      lastName: 'User',
      role: 'Super_Admin',
      roleEntity: { adminAccess: true },
    });

    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(screen.getByText('Users')).toBeInTheDocument();
  });

  it('hides "Users" nav link when roleEntity is null', () => {
    setupStore({
      id: 'u1',
      firstName: 'Regular',
      lastName: 'User',
      role: 'Regular_User',
      roleEntity: null,
    });

    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(screen.queryByText('Users')).not.toBeInTheDocument();
  });

  it('hides "Users" nav link when roleEntity.adminAccess is false', () => {
    setupStore({
      id: 'u1',
      firstName: 'Staff',
      lastName: 'User',
      role: 'EAPCounseling_Counselor',
      roleEntity: { adminAccess: false },
    });

    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(screen.queryByText('Users')).not.toBeInTheDocument();
  });

  it('calls fetchUser() on mount when user is null', () => {
    setupStore(null);

    // RTL render wraps in act() — useEffect fires synchronously in test environment
    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(mockFetchUser).toHaveBeenCalledTimes(1);
  });

  it('does NOT call fetchUser() when user is already set', () => {
    setupStore({
      id: 'u1',
      firstName: 'Test',
      lastName: 'User',
      role: 'Regular_User',
      roleEntity: null,
    });

    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(mockFetchUser).not.toHaveBeenCalled();
  });

  it('renders children', () => {
    setupStore({
      id: 'u1',
      firstName: 'Test',
      lastName: 'User',
      role: 'Regular_User',
      roleEntity: null,
    });

    render(
      <DashboardLayout>
        <div data-testid="child-content">Hello</div>
      </DashboardLayout>,
    );

    expect(screen.getByTestId('child-content')).toBeInTheDocument();
  });

  it('shows "Accounts" nav link when user has only eap_contract navigate permission (not account_management)', () => {
    // Regression guard: a user with eap_contract navigate — but not account_management —
    // must still see the Accounts sidebar entry because both the "Account Management"
    // and "EAP Contracts" dashboard cards route to /dashboard/accounts until a
    // dedicated /dashboard/contracts route is introduced in Sprint 3+.
    mockedUseAuthStore.mockReturnValue({
      user: {
        id: 'u2',
        firstName: 'Jco',
        lastName: 'Ortiz',
        role: 'Accounting_Manager',
        roleEntity: { adminAccess: false },
      },
      logout: mockLogout,
      fetchUser: mockFetchUser,
      updateLastActivity: mockUpdateLastActivity,
      checkSessionTimeout: mockCheckSessionTimeout,
      extendSession: mockExtendSession,
      showSessionWarning: false,
      lastActivity: Date.now(),
      sessionTimeoutMinutes: 30,
      can: jest.fn().mockImplementation((module: string) => module === 'eap_contract'),
    });

    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(screen.getByText('Accounts')).toBeInTheDocument();
  });

  it('hides "Accounts" nav link when user has neither account_management nor eap_contract navigate permission', () => {
    mockedUseAuthStore.mockReturnValue({
      user: {
        id: 'u3',
        firstName: 'No',
        lastName: 'Access',
        role: 'EAPCounseling_Counselor',
        roleEntity: { adminAccess: false },
      },
      logout: mockLogout,
      fetchUser: mockFetchUser,
      updateLastActivity: mockUpdateLastActivity,
      checkSessionTimeout: mockCheckSessionTimeout,
      extendSession: mockExtendSession,
      showSessionWarning: false,
      lastActivity: Date.now(),
      sessionTimeoutMinutes: 30,
      // can returns false for everything — counselor has no accounts access
      can: jest.fn().mockReturnValue(false),
    });

    render(
      <DashboardLayout>
        <div>content</div>
      </DashboardLayout>,
    );

    expect(screen.queryByText('Accounts')).not.toBeInTheDocument();
  });

  // ── Module-gate redirect (layout.tsx useEffect) ───────────────────────────

  describe('module-gate redirect', () => {
    it('redirects to /dashboard when user lacks canNavigate for current route', () => {
      mockPathname = '/dashboard/accounts';

      mockedUseAuthStore.mockReturnValue({
        user: {
          id: 'u1',
          firstName: 'Test',
          lastName: 'User',
          role: 'EAPCounseling_Counselor',
          roleEntity: { adminAccess: false, name: 'EAPCounseling_Counselor' },
        },
        can: jest.fn().mockReturnValue(false),
        logout: mockLogout,
        fetchUser: mockFetchUser,
        updateLastActivity: mockUpdateLastActivity,
        checkSessionTimeout: mockCheckSessionTimeout,
        extendSession: mockExtendSession,
        showSessionWarning: false,
        lastActivity: Date.now(),
        sessionTimeoutMinutes: 30,
      });

      render(
        <DashboardLayout>
          <div>test</div>
        </DashboardLayout>,
      );

      expect(mockReplace).toHaveBeenCalledWith('/dashboard');
    });

    it('does NOT redirect when user has canNavigate for required module', () => {
      mockPathname = '/dashboard/accounts';

      mockedUseAuthStore.mockReturnValue({
        user: {
          id: 'u2',
          firstName: 'Account',
          lastName: 'Manager',
          role: 'AccountManagement_Manager',
          roleEntity: { adminAccess: false, name: 'AccountManagement_Manager' },
        },
        can: jest
          .fn()
          .mockImplementation(
            (module: string) => module === 'account_management' || module === 'eap_contract',
          ),
        logout: mockLogout,
        fetchUser: mockFetchUser,
        updateLastActivity: mockUpdateLastActivity,
        checkSessionTimeout: mockCheckSessionTimeout,
        extendSession: mockExtendSession,
        showSessionWarning: false,
        lastActivity: Date.now(),
        sessionTimeoutMinutes: 30,
      });

      render(
        <DashboardLayout>
          <div>test</div>
        </DashboardLayout>,
      );

      expect(mockReplace).not.toHaveBeenCalledWith('/dashboard');
    });

    it('admin users bypass module gate entirely', () => {
      mockPathname = '/dashboard/accounts';

      mockedUseAuthStore.mockReturnValue({
        user: {
          id: 'u3',
          firstName: 'Super',
          lastName: 'Admin',
          role: 'Super_Admin',
          roleEntity: { adminAccess: true, name: 'Super_Admin' },
        },
        can: jest.fn().mockReturnValue(false),
        logout: mockLogout,
        fetchUser: mockFetchUser,
        updateLastActivity: mockUpdateLastActivity,
        checkSessionTimeout: mockCheckSessionTimeout,
        extendSession: mockExtendSession,
        showSessionWarning: false,
        lastActivity: Date.now(),
        sessionTimeoutMinutes: 30,
      });

      render(
        <DashboardLayout>
          <div>test</div>
        </DashboardLayout>,
      );

      expect(mockReplace).not.toHaveBeenCalledWith('/dashboard');
    });

    it('unprotected routes (not in ROUTE_MODULE_MAP) never redirect', () => {
      mockPathname = '/dashboard/settings/profile';

      mockedUseAuthStore.mockReturnValue({
        user: {
          id: 'u4',
          firstName: 'Regular',
          lastName: 'User',
          role: 'EAPCounseling_Counselor',
          roleEntity: { adminAccess: false, name: 'EAPCounseling_Counselor' },
        },
        can: jest.fn().mockReturnValue(false),
        logout: mockLogout,
        fetchUser: mockFetchUser,
        updateLastActivity: mockUpdateLastActivity,
        checkSessionTimeout: mockCheckSessionTimeout,
        extendSession: mockExtendSession,
        showSessionWarning: false,
        lastActivity: Date.now(),
        sessionTimeoutMinutes: 30,
      });

      render(
        <DashboardLayout>
          <div>test</div>
        </DashboardLayout>,
      );

      expect(mockReplace).not.toHaveBeenCalledWith('/dashboard');
    });
  });
});
