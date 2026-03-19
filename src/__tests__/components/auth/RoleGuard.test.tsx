import React from 'react';
import { render, screen } from '@testing-library/react';
import { PermissionGuard, PlatformGuard } from '@/components/auth/PermissionGuard';
import { useAuthStore } from '@/stores/auth-store';
import { hasAtLeastLevel } from '@/lib/services/roles';

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

// ── PermissionGuard ───────────────────────────────────────────────────────────
describe('PermissionGuard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows children for admin role (adminAccess=true) regardless of module/level', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'Super_Admin', roleEntity: { adminAccess: true } },
      can: () => false, // would normally deny
    });
    render(
      <PermissionGuard module="user_role_security" level="full" fallback={<div>No Access</div>}>
        <div>Admin Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });

  it('shows children for InformationSystems_Admin (adminAccess=true)', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'InformationSystems_Admin', roleEntity: { adminAccess: true } },
      can: () => false,
    });
    render(
      <PermissionGuard module="audit_logs" level="full" fallback={<div>No Access</div>}>
        <div>IS Admin Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('IS Admin Content')).toBeInTheDocument();
  });

  it('shows children for SystemsMaintenance_Admin (adminAccess=true)', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'SystemsMaintenance_Admin', roleEntity: { adminAccess: true } },
      can: () => false,
    });
    render(
      <PermissionGuard module="audit_logs" level="read" fallback={<div>No Access</div>}>
        <div>SM Admin Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('SM Admin Content')).toBeInTheDocument();
  });

  it('uses can() to check module permission for regular roles', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Counselor', roleEntity: { adminAccess: false } },
      can: (module: string, level: string) => module === 'provider_portal' && level === 'read',
    });
    render(
      <PermissionGuard module="provider_portal" level="read" fallback={<div>No Access</div>}>
        <div>Portal Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('Portal Content')).toBeInTheDocument();
  });

  it('shows fallback when can() returns false', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'Regular_User', roleEntity: { adminAccess: false } },
      can: () => false,
    });
    render(
      <PermissionGuard module="provider_portal" level="write" fallback={<div>No Access</div>}>
        <div>Portal Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('shows fallback when not authenticated', () => {
    mockedUseAuthStore.mockReturnValue({ isAuthenticated: false, user: null, can: () => false });
    render(
      <PermissionGuard module="provider_portal" level="read" fallback={<div>No Access</div>}>
        <div>Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('renders empty when fallback not provided and access denied', () => {
    mockedUseAuthStore.mockReturnValue({ isAuthenticated: false, user: null, can: () => false });
    const { container } = render(
      <PermissionGuard module="cases" level="read">
        <div>Content</div>
      </PermissionGuard>,
    );
    expect(container.innerHTML).toBe('');
  });

  it('calls can() with the correct module and level', () => {
    const canFn = jest.fn(() => true);
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Counselor', roleEntity: { adminAccess: false } },
      can: canFn,
    });
    render(
      <PermissionGuard module="provider_portal" level="write">
        <div>Content</div>
      </PermissionGuard>,
    );
    expect(canFn).toHaveBeenCalledWith('provider_portal', 'write');
  });

  it('renders a custom React element as fallback', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Counselor', roleEntity: { adminAccess: false } },
      can: () => false,
    });
    render(
      <PermissionGuard
        module="reports"
        level="read"
        fallback={<span data-testid="custom-fallback">Upgrade required</span>}
      >
        <div>Reports</div>
      </PermissionGuard>,
    );
    expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
    expect(screen.getByText('Upgrade required')).toBeInTheDocument();
  });

  it.each(['none', 'restricted', 'navigate', 'read', 'create', 'write', 'full'] as const)(
    'renders children when can() allows level "%s"',
    (level) => {
      mockedUseAuthStore.mockReturnValue({
        isAuthenticated: true,
        user: { id: '1', role: 'EAPCounseling_Counselor', roleEntity: { adminAccess: false } },
        can: () => true,
      });
      render(
        <PermissionGuard module="dashboard" level={level}>
          <div>{`${level} allowed`}</div>
        </PermissionGuard>,
      );
      expect(screen.getByText(`${level} allowed`)).toBeInTheDocument();
    },
  );

  it.each([
    'user_profile',
    'scheduler_portal',
    'mobile_client_portal',
    'hotline_portal',
    'critical_case',
    'content_pages',
  ])('passes module "%s" to can()', (module) => {
    const canFn = jest.fn(() => true);
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Counselor', roleEntity: { adminAccess: false } },
      can: canFn,
    });
    render(
      <PermissionGuard module={module} level="read">
        <div>Content</div>
      </PermissionGuard>,
    );
    expect(canFn).toHaveBeenCalledWith(module, 'read');
  });

  it('shows fallback when user has no roleEntity (no admin access)', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Counselor', roleEntity: null },
      can: () => false,
    });
    render(
      <PermissionGuard module="provider_portal" level="read" fallback={<div>No Access</div>}>
        <div>Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('No Access')).toBeInTheDocument();
  });
});

// ── PlatformGuard ─────────────────────────────────────────────────────────────
describe('PlatformGuard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows children for admin role (adminAccess=true) bypassing platform checks', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: {
        id: '1',
        role: 'Super_Admin',
        roleEntity: { adminAccess: true, cmsAccess: false, mobileAccess: false },
      },
    });
    render(
      <PlatformGuard platform="mobile" fallback={<div>No Mobile</div>}>
        <div>Mobile Content</div>
      </PlatformGuard>,
    );
    // Admin bypasses platform check even if mobileAccess=false
    expect(screen.getByText('Mobile Content')).toBeInTheDocument();
  });

  it('shows children when cmsAccess=true', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: {
        id: '1',
        role: 'EAPCounseling_Manager',
        roleEntity: { adminAccess: false, cmsAccess: true, mobileAccess: false },
      },
    });
    render(
      <PlatformGuard platform="cms" fallback={<div>No CMS</div>}>
        <div>CMS Content</div>
      </PlatformGuard>,
    );
    expect(screen.getByText('CMS Content')).toBeInTheDocument();
  });

  it('shows fallback when mobileAccess=false for non-admin', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: {
        id: '1',
        role: 'EAPCounseling_Manager',
        roleEntity: { adminAccess: false, cmsAccess: true, mobileAccess: false },
      },
    });
    render(
      <PlatformGuard platform="mobile" fallback={<div>No Mobile</div>}>
        <div>Mobile Content</div>
      </PlatformGuard>,
    );
    expect(screen.getByText('No Mobile')).toBeInTheDocument();
  });

  it('shows fallback when not authenticated', () => {
    mockedUseAuthStore.mockReturnValue({ isAuthenticated: false, user: null });
    render(
      <PlatformGuard platform="cms" fallback={<div>No Access</div>}>
        <div>Content</div>
      </PlatformGuard>,
    );
    expect(screen.getByText('No Access')).toBeInTheDocument();
  });
});

// ── hasAtLeastLevel helper ────────────────────────────────────────────────────
describe('hasAtLeastLevel', () => {
  it('full satisfies all lower levels', () => {
    expect(hasAtLeastLevel('full', 'full')).toBe(true);
    expect(hasAtLeastLevel('full', 'write')).toBe(true);
    expect(hasAtLeastLevel('full', 'create')).toBe(true);
    expect(hasAtLeastLevel('full', 'read')).toBe(true);
    expect(hasAtLeastLevel('full', 'navigate')).toBe(true);
    expect(hasAtLeastLevel('full', 'restricted')).toBe(true);
    expect(hasAtLeastLevel('full', 'none')).toBe(true);
  });

  it('none does not satisfy any level above none', () => {
    expect(hasAtLeastLevel('none', 'navigate')).toBe(false);
    expect(hasAtLeastLevel('none', 'read')).toBe(false);
    expect(hasAtLeastLevel('none', 'full')).toBe(false);
  });

  it('read satisfies read and below but not create or higher', () => {
    expect(hasAtLeastLevel('read', 'navigate')).toBe(true);
    expect(hasAtLeastLevel('read', 'read')).toBe(true);
    expect(hasAtLeastLevel('read', 'create')).toBe(false);
    expect(hasAtLeastLevel('read', 'write')).toBe(false);
  });

  it('undefined current level defaults to none', () => {
    expect(hasAtLeastLevel(undefined, 'read')).toBe(false);
    expect(hasAtLeastLevel(undefined, 'none')).toBe(true);
  });
});
