/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import SettingsPage from '@/app/(dashboard)/dashboard/settings/page';
import { useAuthStore } from '@/stores/auth-store';
import { isRouteEnabled } from '@/lib/sprint-config';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/stores/ui-store', () => ({}));

jest.mock('@/lib/sprint-config', () => ({
  isRouteEnabled: jest.fn(),
  getSprintLabel: jest.fn().mockReturnValue('Available in Sprint 2'), // used by SimpleTooltip/disabled items
}));

jest.mock('@/lib/cn', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedIsRouteEnabled = isRouteEnabled as unknown as jest.Mock;

const mockUser = {
  id: 'u1',
  email: 'admin@powervision.com',
  firstName: 'Admin',
  lastName: 'User',
  role: 'Super_Admin',
  createdAt: '2024-01-01T00:00:00.000Z',
  // roleEntity is required for the settings page adminOnly filter:
  // isAdminUser = user?.roleEntity?.adminAccess === true
  roleEntity: {
    name: 'Super_Admin',
    displayName: 'Administrator',
    adminAccess: true,
    cmsAccess: false,
    mobileAccess: false,
    permissionsVersion: 1,
  },
};

function setup({
  isRouteEnabledFn = (href: string) =>
    [
      '/dashboard/settings/profile',
      '/dashboard/settings/change-password',
      '/dashboard/settings/security/history',
      '/dashboard/settings/security/session-timeout',
      '/dashboard/users',
      '/dashboard/settings/roles',
      '/dashboard/settings/audit-logs',
      '/dashboard/settings/branding',
      '/dashboard/settings/email-templates',
    ].includes(href),
}: {
  isRouteEnabledFn?: (href: string) => boolean;
} = {}) {
  // Always provide `can` so future non-admin tests don't crash if admin bypass
  // is not active and the filter calls can(section.module, 'navigate').
  mockedUseAuthStore.mockReturnValue({ user: mockUser, can: jest.fn().mockReturnValue(true) });
  mockedIsRouteEnabled.mockImplementation(isRouteEnabledFn);
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('SettingsPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders Settings page heading and user profile card', () => {
    setup();
    render(<SettingsPage />);

    expect(screen.getByRole('heading', { name: /^settings$/i })).toBeInTheDocument();
    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.getByText('admin@powervision.com')).toBeInTheDocument();
  });

  it('renders all 5 settings sections', () => {
    setup();
    render(<SettingsPage />);

    expect(screen.getByText('Profile Settings')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('Preferences')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
    expect(screen.getByText('Administration')).toBeInTheDocument();
  });

  it('Sprint 1 enabled items render as clickable NavLinks', () => {
    setup();
    render(<SettingsPage />);

    const profileLink = screen.getByRole('link', { name: /personal information/i });
    expect(profileLink).toHaveAttribute('href', '/dashboard/settings/profile');

    const passwordLink = screen.getByRole('link', { name: /change password/i });
    expect(passwordLink).toHaveAttribute('href', '/dashboard/settings/change-password');

    const usersLink = screen.getByRole('link', { name: /user management/i });
    expect(usersLink).toHaveAttribute('href', '/dashboard/users');

    const rolesLink = screen.getByRole('link', { name: /role permissions/i });
    expect(rolesLink).toHaveAttribute('href', '/dashboard/settings/roles');

    const sessionTimeoutLink = screen.getByRole('link', { name: /session timeout/i });
    expect(sessionTimeoutLink).toHaveAttribute(
      'href',
      '/dashboard/settings/security/session-timeout',
    );
  });

  it('future-sprint items render as disabled divs (not links)', () => {
    setup();
    render(<SettingsPage />);

    // "Two-Factor Authentication" is sprint 2 — not enabled
    const twoFaText = screen.getByText('Two-Factor Authentication');
    expect(twoFaText.closest('a')).toBeNull();
    // Should be inside a div (cursor-not-allowed)
    expect(twoFaText.closest('div')).toBeTruthy();
  });

  it('does not render Danger Zone or Delete Account', () => {
    setup();
    render(<SettingsPage />);

    expect(screen.queryByText('Danger Zone')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete account/i })).not.toBeInTheDocument();
  });

  it('does not render Quick Settings section', () => {
    setup();
    render(<SettingsPage />);

    expect(screen.queryByText('Quick Settings')).not.toBeInTheDocument();
    expect(screen.queryByText('Dark Mode')).not.toBeInTheDocument();
    expect(screen.queryByText('Email Digest')).not.toBeInTheDocument();
    expect(screen.queryByText('Desktop Notifications')).not.toBeInTheDocument();
    expect(screen.queryByText('Auto-logout')).not.toBeInTheDocument();
  });

  it('renders View Profile and Edit Profile links', () => {
    setup();
    render(<SettingsPage />);

    const profileLinks = screen.getAllByRole('link', { name: /profile/i });
    const viewProfile = profileLinks.find((l) => l.textContent?.includes('View Profile'));
    const editProfile = profileLinks.find((l) => l.textContent?.includes('Edit Profile'));

    expect(viewProfile).toBeDefined();
    expect(editProfile).toBeDefined();
    expect(viewProfile!.getAttribute('href')).toBe('/dashboard/settings/profile');
  });

  it('hides the Administration section for non-admin users', () => {
    // EAP Counselor has no adminAccess — Administration section must be invisible.
    // Provide `can` because the filter calls can(section.module, 'navigate') for non-admin users.
    const counselorUser = {
      ...mockUser,
      role: 'EAPCounseling_Counselor',
      roleEntity: { ...mockUser.roleEntity, name: 'EAPCounseling_Counselor', adminAccess: false },
    };
    mockedUseAuthStore.mockReturnValue({
      user: counselorUser,
      can: jest.fn().mockReturnValue(false),
    });
    mockedIsRouteEnabled.mockReturnValue(true);

    render(<SettingsPage />);

    expect(screen.queryByText('Administration')).not.toBeInTheDocument();
    expect(screen.queryByText('User Management')).not.toBeInTheDocument();
    expect(screen.queryByText('Audit Logs')).not.toBeInTheDocument();

    // Personal sections must still be visible
    expect(screen.getByText('Profile Settings')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
  });

  it('shows the Administration section for admin users', () => {
    setup();
    render(<SettingsPage />);

    expect(screen.getByText('Administration')).toBeInTheDocument();
    expect(screen.getByText('User Management')).toBeInTheDocument();
  });

  // ── Item-level module gating (TC-6.9) ─────────────────────────────────

  describe('item-level module gating', () => {
    it('hides Session Timeout for non-admin without settings_management permission', () => {
      const counselorUser = {
        ...mockUser,
        role: 'EAPCounseling_Counselor',
        roleEntity: { ...mockUser.roleEntity, name: 'EAPCounseling_Counselor', adminAccess: false },
      };
      mockedUseAuthStore.mockReturnValue({
        user: counselorUser,
        can: jest.fn().mockReturnValue(false),
      });
      mockedIsRouteEnabled.mockReturnValue(true);

      render(<SettingsPage />);

      // Session Timeout has module: 'settings_management' — must be hidden
      expect(screen.queryByText('Session Timeout')).not.toBeInTheDocument();
      // Active Sessions and API Keys are adminOnly — must be hidden for non-admin
      expect(screen.queryByText('Active Sessions')).not.toBeInTheDocument();
      expect(screen.queryByText('API Keys')).not.toBeInTheDocument();
      // Login History has no gate — visible to all users
      expect(screen.getByText('Login History')).toBeInTheDocument();
    });

    it('shows Session Timeout for non-admin WITH settings_management permission', () => {
      const managerUser = {
        ...mockUser,
        role: 'AccountManagement_Manager',
        roleEntity: {
          ...mockUser.roleEntity,
          name: 'AccountManagement_Manager',
          adminAccess: false,
        },
      };
      mockedUseAuthStore.mockReturnValue({
        user: managerUser,
        can: jest.fn().mockImplementation((module: string) => module === 'settings_management'),
      });
      mockedIsRouteEnabled.mockReturnValue(true);

      render(<SettingsPage />);

      expect(screen.getByText('Session Timeout')).toBeInTheDocument();
    });

    it('shows Session Timeout for admin users (bypass)', () => {
      setup();
      render(<SettingsPage />);

      expect(screen.getByText('Session Timeout')).toBeInTheDocument();
    });

    it('hides Screenings for non-admin without assessments permission', () => {
      const counselorUser = {
        ...mockUser,
        role: 'EAPCounseling_Counselor',
        roleEntity: { ...mockUser.roleEntity, name: 'EAPCounseling_Counselor', adminAccess: false },
      };
      mockedUseAuthStore.mockReturnValue({
        user: counselorUser,
        // has settings_management (to show Administration section) but NOT assessments
        can: jest.fn().mockImplementation((module: string) => module === 'settings_management'),
      });
      mockedIsRouteEnabled.mockReturnValue(true);

      render(<SettingsPage />);

      // Administration section visible (has settings_management)
      expect(screen.getByText('Administration')).toBeInTheDocument();
      // Screenings has module: 'assessments' — must be hidden
      expect(screen.queryByText('Screenings')).not.toBeInTheDocument();
      // User Management has module: 'user_role_security' — hidden (user only has settings_management)
      expect(screen.queryByText('User Management')).not.toBeInTheDocument();
      // Branding is adminOnly — hidden for non-admin
      expect(screen.queryByText('Branding')).not.toBeInTheDocument();
      // Items with settings_management module should be visible
      expect(screen.getByText('Source/Trigger of Problems')).toBeInTheDocument();
      expect(screen.getByText('Reference Data')).toBeInTheDocument();
      expect(screen.getByText('Email Templates')).toBeInTheDocument();
    });

    it('shows Screenings for non-admin WITH assessments permission', () => {
      const managerUser = {
        ...mockUser,
        role: 'AccountManagement_Manager',
        roleEntity: {
          ...mockUser.roleEntity,
          name: 'AccountManagement_Manager',
          adminAccess: false,
        },
      };
      mockedUseAuthStore.mockReturnValue({
        user: managerUser,
        can: jest
          .fn()
          .mockImplementation(
            (module: string) => module === 'settings_management' || module === 'assessments',
          ),
      });
      mockedIsRouteEnabled.mockReturnValue(true);

      render(<SettingsPage />);

      expect(screen.getByText('Screenings')).toBeInTheDocument();
    });

    it('account-scoped users only see Profile Settings section', () => {
      const scopedUser = {
        ...mockUser,
        role: 'Employee',
        accountId: 'acc-123',
        roleEntity: { ...mockUser.roleEntity, name: 'Employee', adminAccess: false },
      };
      mockedUseAuthStore.mockReturnValue({
        user: scopedUser,
        can: jest.fn().mockReturnValue(false),
      });
      mockedIsRouteEnabled.mockReturnValue(true);

      render(<SettingsPage />);

      expect(screen.getByText('Profile Settings')).toBeInTheDocument();
      expect(screen.queryByText('Notifications')).not.toBeInTheDocument();
      expect(screen.queryByText('Preferences')).not.toBeInTheDocument();
      expect(screen.queryByText('Security')).not.toBeInTheDocument();
      expect(screen.queryByText('Administration')).not.toBeInTheDocument();
    });
  });
});
