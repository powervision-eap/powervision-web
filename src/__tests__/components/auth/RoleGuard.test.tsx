import React from 'react';
import { render, screen } from '@testing-library/react';
import { RoleGuard, PermissionGuard } from '@/components/auth/RoleGuard';
import { useAuthStore } from '@/stores/auth-store';

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

describe('RoleGuard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows fallback when user is not authenticated', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: false,
      user: null,
    });

    render(
      <RoleGuard allowedRoles="admin" fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('shows children when user has matching role (string)', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'admin' },
    });

    render(
      <RoleGuard allowedRoles="admin" fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(screen.queryByText('Access Denied')).not.toBeInTheDocument();
  });

  it('shows fallback when user has non-matching role', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'consultant' },
    });

    render(
      <RoleGuard allowedRoles="admin" fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('shows children when user role matches one in array', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'manager' },
    });

    render(
      <RoleGuard allowedRoles={['admin', 'manager']} fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('shows fallback when user role does not match any in array', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'hr_poc' },
    });

    render(
      <RoleGuard allowedRoles={['admin', 'manager']} fallback={<div>Access Denied</div>}>
        <div>Protected Content</div>
      </RoleGuard>,
    );

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });

  it('renders nothing when fallback is not provided and access denied', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: false,
      user: null,
    });

    render(
      <RoleGuard allowedRoles="admin">
        <div>Protected Content</div>
      </RoleGuard>,
    );

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});

describe('PermissionGuard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows children for admin user regardless of resource/action', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'admin' },
    });

    render(
      <PermissionGuard resource="cases" action="delete" fallback={<div>No Access</div>}>
        <div>Admin Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('Admin Content')).toBeInTheDocument();
  });

  it('shows fallback when user lacks permission', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'hr_poc' },
    });

    render(
      <PermissionGuard resource="settings" action="write" fallback={<div>No Access</div>}>
        <div>Settings Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('shows fallback when user is not authenticated', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: false,
      user: null,
    });

    render(
      <PermissionGuard resource="cases" action="read" fallback={<div>No Access</div>}>
        <div>Case Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('shows fallback for unknown role not in permission matrix', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'unknown_role' },
    });

    render(
      <PermissionGuard resource="cases" action="read" fallback={<div>No Access</div>}>
        <div>Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('shows fallback when resource is not in role permissions', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'hr_poc' },
    });

    render(
      <PermissionGuard resource="scheduling" action="read" fallback={<div>No Access</div>}>
        <div>Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('shows fallback when action is not allowed for resource', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'hr_poc' },
    });

    render(
      <PermissionGuard resource="employees" action="write" fallback={<div>No Access</div>}>
        <div>Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('No Access')).toBeInTheDocument();
  });

  it('shows children when user has matching permission', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: true,
      user: { id: '1', role: 'manager' },
    });

    render(
      <PermissionGuard resource="cases" action="write">
        <div>Manager Content</div>
      </PermissionGuard>,
    );

    expect(screen.getByText('Manager Content')).toBeInTheDocument();
  });

  it('renders null fallback by default when not authenticated', () => {
    mockedUseAuthStore.mockReturnValue({
      isAuthenticated: false,
      user: null,
    });

    const { container } = render(
      <PermissionGuard resource="cases" action="read">
        <div>Content</div>
      </PermissionGuard>,
    );

    expect(container.innerHTML).toBe('');
  });
});
