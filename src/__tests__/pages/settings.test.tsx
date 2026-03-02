/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SettingsPage from '@/app/(dashboard)/dashboard/settings/page';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { isRouteEnabled } from '@/lib/sprint-config';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/lib/sprint-config', () => ({
  isRouteEnabled: jest.fn(),
  getSprintLabel: jest.fn().mockReturnValue('Available in Sprint 2'), // used by SimpleTooltip/disabled items
}));

jest.mock('@/lib/cn', () => ({
  cn: (...classes: string[]) => classes.filter(Boolean).join(' '),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockedUseToast = useToast as unknown as jest.Mock;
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
  const addToast = jest.fn();
  mockedUseAuthStore.mockReturnValue({ user: mockUser });
  mockedUseToast.mockReturnValue({ addToast });
  mockedIsRouteEnabled.mockImplementation(isRouteEnabledFn);
  return { addToast };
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

  it('Quick Settings toggles fire toast when clicked', () => {
    const { addToast } = setup();
    render(<SettingsPage />);

    // Toggle "Dark Mode" (currently disabled → enable)
    const toggleButtons = screen.getAllByRole('button').filter((b) =>
      // The toggle buttons are the rounded-full pill-shaped switches
      b.className.includes('rounded-full'),
    );
    expect(toggleButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(toggleButtons[0]!);

    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'success', title: 'Setting updated' }),
    );
  });

  it('Delete Account button shows warning toast', () => {
    const { addToast } = setup();
    render(<SettingsPage />);

    fireEvent.click(screen.getByRole('button', { name: /delete account/i }));

    expect(addToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'warning', title: 'Confirm deletion' }),
    );
  });

  it('renders "Quick Settings" section with toggles for each setting', () => {
    setup();
    render(<SettingsPage />);

    expect(screen.getByText('Quick Settings')).toBeInTheDocument();
    expect(screen.getByText('Dark Mode')).toBeInTheDocument();
    expect(screen.getByText('Email Digest')).toBeInTheDocument();
    expect(screen.getByText('Desktop Notifications')).toBeInTheDocument();
    expect(screen.getByText('Auto-logout')).toBeInTheDocument();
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
});
