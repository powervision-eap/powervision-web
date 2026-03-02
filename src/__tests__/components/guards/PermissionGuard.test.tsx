/**
 * PermissionGuard tests — uses the canonical export from @/components/auth.
 *
 * The canonical `PermissionGuard` lives in src/components/auth/RoleGuard.tsx
 * and uses a `level` prop (AccessLevel hierarchy) rather than an `action` prop.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { PermissionGuard } from '@/components/auth';
import { useAuthStore } from '@/stores/auth-store';

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

// ── Helpers ───────────────────────────────────────────────────────────────────

function setupAuth({
  isAuthenticated = true,
  role = 'EAPCounseling_Counselor',
  canResult = true,
}: {
  isAuthenticated?: boolean;
  role?: string;
  canResult?: boolean;
} = {}) {
  const canFn = jest.fn(() => canResult);
  const state = {
    user: isAuthenticated ? { id: 'user-1', role } : null,
    isAuthenticated,
    can: canFn,
  };
  // PermissionGuard in RoleGuard.tsx calls useAuthStore() with NO selector,
  // so the mock must return the full state object when called without args.
  mockedUseAuthStore.mockImplementation((selector?: (s: typeof state) => unknown) => {
    if (selector) return selector(state);
    return state;
  });
  return { canFn };
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('PermissionGuard (components/auth — level-based API)', () => {
  beforeEach(() => jest.clearAllMocks());

  // ── Unauthenticated ───────────────────────────────────────────────────────

  describe('when user is not authenticated', () => {
    it('renders fallback when unauthenticated', () => {
      setupAuth({ isAuthenticated: false });

      render(
        <PermissionGuard module="scheduler_portal" level="read" fallback={<div>No Access</div>}>
          <div>Protected Content</div>
        </PermissionGuard>,
      );

      expect(screen.getByText('No Access')).toBeInTheDocument();
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('renders nothing (null) when unauthenticated and no fallback', () => {
      setupAuth({ isAuthenticated: false });

      const { container } = render(
        <PermissionGuard module="scheduler_portal" level="read">
          <div>Protected Content</div>
        </PermissionGuard>,
      );

      expect(container.innerHTML).toBe('');
    });
  });

  // ── Admin bypass ──────────────────────────────────────────────────────────

  describe('admin bypass', () => {
    it('Super_Admin always sees children regardless of can() result', () => {
      setupAuth({ role: 'Super_Admin', canResult: false });

      render(
        <PermissionGuard module="user_role_security" level="full">
          <div>Admin Content</div>
        </PermissionGuard>,
      );

      expect(screen.getByText('Admin Content')).toBeInTheDocument();
    });

    it('InformationSystems_Admin always sees children regardless of can() result', () => {
      setupAuth({ role: 'InformationSystems_Admin', canResult: false });

      render(
        <PermissionGuard module="account_management" level="write">
          <div>IS Admin Content</div>
        </PermissionGuard>,
      );

      expect(screen.getByText('IS Admin Content')).toBeInTheDocument();
    });
  });

  // ── Access granted ────────────────────────────────────────────────────────

  describe('when can() returns true', () => {
    it('renders children', () => {
      setupAuth({ canResult: true });

      render(
        <PermissionGuard module="scheduler_portal" level="read" fallback={<div>No Access</div>}>
          <div>Allowed Content</div>
        </PermissionGuard>,
      );

      expect(screen.getByText('Allowed Content')).toBeInTheDocument();
      expect(screen.queryByText('No Access')).not.toBeInTheDocument();
    });

    it('calls can() with the correct module and level', () => {
      const { canFn } = setupAuth({ canResult: true });

      render(
        <PermissionGuard module="provider_portal" level="write">
          <div>Content</div>
        </PermissionGuard>,
      );

      expect(canFn).toHaveBeenCalledWith('provider_portal', 'write');
    });
  });

  // ── Access denied ─────────────────────────────────────────────────────────

  describe('when can() returns false', () => {
    it('renders the fallback instead of children', () => {
      setupAuth({ canResult: false });

      render(
        <PermissionGuard module="user_role_security" level="full" fallback={<div>No Access</div>}>
          <div>Protected Content</div>
        </PermissionGuard>,
      );

      expect(screen.getByText('No Access')).toBeInTheDocument();
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });

    it('renders null (empty) when no fallback is provided', () => {
      setupAuth({ canResult: false });

      const { container } = render(
        <PermissionGuard module="hotline_portal" level="create">
          <div>Hidden Content</div>
        </PermissionGuard>,
      );

      expect(screen.queryByText('Hidden Content')).not.toBeInTheDocument();
      expect(container.innerHTML).toBe('');
    });
  });

  // ── Level coverage ────────────────────────────────────────────────────────

  describe('all access levels', () => {
    it.each(['none', 'restricted', 'navigate', 'read', 'create', 'write', 'full'] as const)(
      'renders children when can() allows level "%s"',
      (level) => {
        setupAuth({ canResult: true });

        render(
          <PermissionGuard module="dashboard" level={level}>
            <div>{`${level} allowed`}</div>
          </PermissionGuard>,
        );

        expect(screen.getByText(`${level} allowed`)).toBeInTheDocument();
      },
    );
  });

  // ── Module coverage ───────────────────────────────────────────────────────

  describe('module key is forwarded correctly', () => {
    it.each([
      'user_profile',
      'scheduler_portal',
      'mobile_client_portal',
      'hotline_portal',
      'critical_case',
      'content_pages',
    ])('passes module "%s" to can()', (module) => {
      const { canFn } = setupAuth({ canResult: true });

      render(
        <PermissionGuard module={module} level="read">
          <div>Content</div>
        </PermissionGuard>,
      );

      expect(canFn).toHaveBeenCalledWith(module, 'read');
    });
  });

  // ── Fallback variations ───────────────────────────────────────────────────

  describe('fallback rendering', () => {
    it('renders a custom React element as fallback', () => {
      setupAuth({ canResult: false });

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

    it('default fallback is null — renders nothing when not provided', () => {
      setupAuth({ canResult: false });

      const { container } = render(
        <PermissionGuard module="assessments" level="write">
          <div>Assessments Content</div>
        </PermissionGuard>,
      );

      expect(container.firstChild).toBeNull();
    });
  });
});
