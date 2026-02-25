import React from 'react';
import { render, screen } from '@testing-library/react';
import { RoleGuard, PermissionGuard } from '@/components/auth/RoleGuard';
import { useAuthStore } from '@/stores/auth-store';
import { hasAtLeastLevel } from '@/lib/services/roles';

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

// ── RoleGuard ─────────────────────────────────────────────────────────────────
describe('RoleGuard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows fallback when user is not authenticated', () => {
    mockedUseAuthStore.mockReturnValue({ isAuthenticated: false, user: null });
    render(
      <RoleGuard allowedRoles="EAPCounseling_Manager" fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('shows children when user has matching role (string)', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Manager' },
    });
    render(
      <RoleGuard allowedRoles="EAPCounseling_Manager" fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByText('Access Denied')).not.toBeInTheDocument();
  });

  it('shows fallback when user has non-matching role', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'Regular_User' },
    });
    render(
      <RoleGuard allowedRoles="EAPCounseling_Manager" fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });

  it('shows children when user role matches one in array', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'AccountManagement_Manager' },
    });
    render(
      <RoleGuard
        allowedRoles={['Super_Admin', 'AccountManagement_Manager']}
        fallback={<div>Access Denied</div>}
      >
        <div>Protected Content</div>
      </RoleGuard>,
    );
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('shows children for Super_Admin regardless of allowedRoles', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'Super_Admin' },
    });
    render(
      <RoleGuard allowedRoles="Regular_User" fallback={<div>Access Denied</div>}>
        <div>Admin Content</div>
      </RoleGuard>,
    );
    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });

  it('renders nothing when fallback not provided and access denied', () => {
    mockedUseAuthStore.mockReturnValue({ isAuthenticated: false, user: null });
    const { container } = render(
      <RoleGuard allowedRoles="EAPCounseling_Manager">
        <div>Protected Content</div>
      </RoleGuard>,
    );
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(container.innerHTML).toBe('');
  });
});

// ── PermissionGuard ───────────────────────────────────────────────────────────
describe('PermissionGuard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('shows children for Super_Admin regardless of module/level', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'Super_Admin' },
      can: () => false, // would normally deny
    });
    render(
      <PermissionGuard module="user_role_security" level="full" fallback={<div>No Access</div>}>
        <div>Admin Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });

  it('shows children for InformationSystems_Admin regardless of module/level', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'InformationSystems_Admin' },
      can: () => false,
    });
    render(
      <PermissionGuard module="audit_logs" level="full" fallback={<div>No Access</div>}>
        <div>IS Admin Content</div>
      </PermissionGuard>,
    );
    expect(screen.getByText('IS Admin Content')).toBeInTheDocument();
  });

  it('uses can() to check module permission for regular roles', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'EAPCounseling_Counselor' },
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
      user: { id: '1', role: 'Regular_User' },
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
