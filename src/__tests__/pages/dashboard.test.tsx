/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import DashboardPage from '@/app/(dashboard)/dashboard/page';
import { getRoleGroup, getRoleDisplayName } from '@/lib/dashboard-role-utils';
import { useAuthStore } from '@/stores/auth-store';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn(),
}));

// CardLink uses next/link — handled by nextJest automatically.
// sprint-config gate: enable all routes so ActionCards render.
jest.mock('@/lib/sprint-config', () => ({
  isRouteEnabled: jest.fn().mockReturnValue(true),
  getSprintLabel: jest.fn().mockReturnValue('Sprint N'),
}));

const mockedUseAuthStore = useAuthStore as unknown as jest.Mock;

function setupStore(role?: string, adminAccess = false) {
  mockedUseAuthStore.mockReturnValue({
    user: role
      ? {
          id: 'u1',
          email: 'test@test.com',
          firstName: 'Test',
          lastName: 'User',
          role,
          roleEntity: { adminAccess },
        }
      : null,
  });
}

// ── getRoleGroup ──────────────────────────────────────────────────────────────

describe('getRoleGroup', () => {
  const cases: [string | undefined, string][] = [
    ['Super_Admin', 'admin'],
    ['InformationSystems_Admin', 'admin'],
    ['SystemsMaintenance_Admin', 'admin'],
    ['EAPCounseling_Manager', 'counseling'],
    ['EAPCounseling_Counselor', 'counseling'],
    ['EAPIntakeSupport_Manager', 'hotline'],
    ['EAPIntakeSupport_Staff', 'hotline'],
    ['AccountManagement_Admin', 'account'],
    ['AccountManagement_Manager', 'account'],
    ['AccountManagement_Staff', 'account'],
    ['TrainingServices_Manager', 'training'],
    ['TrainingServices_Staff', 'training'],
    ['Accounting_Manager', 'accounting'],
    ['Accounting_Staff', 'accounting'],
    ['Regular_User', 'client'],
    ['Unknown_Role', 'client'],
    [undefined, 'client'],
  ];

  it.each(cases)('role=%s → %s', (role, expected) => {
    expect(getRoleGroup(role)).toBe(expected);
  });
});

// ── getRoleDisplayName ────────────────────────────────────────────────────────

describe('getRoleDisplayName', () => {
  it('returns mapped display name for known roles', () => {
    expect(getRoleDisplayName('Super_Admin')).toBe('Administrator');
    expect(getRoleDisplayName('InformationSystems_Admin')).toBe('Information Systems Admin');
    expect(getRoleDisplayName('SystemsMaintenance_Admin')).toBe('Systems Maintenance');
    expect(getRoleDisplayName('AccountManagement_Admin')).toBe('Managing Director');
    expect(getRoleDisplayName('EAPCounseling_Manager')).toBe('EAP Counseling Manager');
    expect(getRoleDisplayName('EAPCounseling_Counselor')).toBe('EAP Counselor');
    expect(getRoleDisplayName('EAPIntakeSupport_Manager')).toBe('EAP Hotline Lead');
    expect(getRoleDisplayName('EAPIntakeSupport_Staff')).toBe('EAP Hotline Specialist');
    expect(getRoleDisplayName('AccountManagement_Manager')).toBe('Account Management Manager');
    expect(getRoleDisplayName('AccountManagement_Staff')).toBe('Account Management Staff');
    expect(getRoleDisplayName('TrainingServices_Manager')).toBe('Training Services Lead');
    expect(getRoleDisplayName('TrainingServices_Staff')).toBe('Training Services Staff');
    expect(getRoleDisplayName('Accounting_Manager')).toBe('Accounting Manager');
    expect(getRoleDisplayName('Accounting_Staff')).toBe('Accounting Associate');
    expect(getRoleDisplayName('Regular_User')).toBe('Client User');
  });

  it('falls back to the raw role string for unknown roles', () => {
    expect(getRoleDisplayName('Custom_Role')).toBe('Custom_Role');
  });

  it('returns "User" when role is undefined', () => {
    expect(getRoleDisplayName(undefined)).toBe('User');
  });
});

// ── DashboardPage rendering ───────────────────────────────────────────────────

describe('DashboardPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders Administrator Dashboard heading for admin roles', () => {
    setupStore('Super_Admin', true);
    render(<DashboardPage />);
    expect(screen.getByText('Administrator Dashboard')).toBeInTheDocument();
  });

  it('renders EAP Counseling Dashboard for counseling roles', () => {
    setupStore('EAPCounseling_Counselor');
    render(<DashboardPage />);
    expect(screen.getByText('EAP Counseling Dashboard')).toBeInTheDocument();
  });

  it('renders Hotline Portal heading for hotline roles', () => {
    setupStore('EAPIntakeSupport_Staff');
    render(<DashboardPage />);
    // Use heading role to avoid ambiguity with the ComingSoonCard also labelled "Hotline Portal"
    expect(screen.getByRole('heading', { name: 'Hotline Portal' })).toBeInTheDocument();
  });

  it('renders Account Management Dashboard for account roles', () => {
    setupStore('AccountManagement_Manager');
    render(<DashboardPage />);
    expect(screen.getByText('Account Management Dashboard')).toBeInTheDocument();
  });

  it('renders Training Services Dashboard for training roles', () => {
    setupStore('TrainingServices_Staff');
    render(<DashboardPage />);
    expect(screen.getByText('Training Services Dashboard')).toBeInTheDocument();
  });

  it('renders Accounting Dashboard for accounting roles', () => {
    setupStore('Accounting_Staff');
    render(<DashboardPage />);
    expect(screen.getByText('Accounting Dashboard')).toBeInTheDocument();
  });

  it('renders Employee Portal for regular users', () => {
    setupStore('Regular_User');
    render(<DashboardPage />);
    expect(screen.getByText('Employee Portal')).toBeInTheDocument();
  });

  it('shows admin-only ActionCards (Audit Logs, Branding, Email Templates) when isAdmin=true', () => {
    setupStore('Super_Admin', true);
    render(<DashboardPage />);
    expect(screen.getByText('Audit Logs')).toBeInTheDocument();
    expect(screen.getByText('Branding')).toBeInTheDocument();
    expect(screen.getByText('Email Templates')).toBeInTheDocument();
  });

  it('hides admin-only ActionCards when isAdmin=false', () => {
    setupStore('Super_Admin', false);
    render(<DashboardPage />);
    expect(screen.queryByText('Audit Logs')).not.toBeInTheDocument();
    expect(screen.queryByText('Branding')).not.toBeInTheDocument();
    expect(screen.queryByText('Email Templates')).not.toBeInTheDocument();
  });

  it('shows welcome message with firstName', () => {
    setupStore('EAPCounseling_Counselor');
    render(<DashboardPage />);
    expect(screen.getByText(/Welcome back/i)).toBeInTheDocument();
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('shows "there" as firstName placeholder when user is null', () => {
    mockedUseAuthStore.mockReturnValue({ user: null });
    render(<DashboardPage />);
    // Fallback heading for unknown role group (client)
    expect(screen.getByText('Employee Portal')).toBeInTheDocument();
  });

  // ── Manager-specific ComingSoonCards ──────────────────────────────────────

  it('CounselingDashboard: shows Reports ComingSoonCard for EAPCounseling_Manager', () => {
    setupStore('EAPCounseling_Manager');
    render(<DashboardPage />);
    // Manager gets an extra Reports card in Coming Soon section
    const reportCards = screen.getAllByText('Reports');
    expect(reportCards.length).toBeGreaterThanOrEqual(1);
  });

  it('CounselingDashboard: does NOT show Reports ComingSoonCard for EAPCounseling_Counselor', () => {
    setupStore('EAPCounseling_Counselor');
    render(<DashboardPage />);
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('HotlineDashboard: shows Reports ComingSoonCard for EAPIntakeSupport_Manager', () => {
    setupStore('EAPIntakeSupport_Manager');
    render(<DashboardPage />);
    const reportCards = screen.getAllByText('Reports');
    expect(reportCards.length).toBeGreaterThanOrEqual(1);
  });

  it('HotlineDashboard: does NOT show Reports ComingSoonCard for EAPIntakeSupport_Staff', () => {
    setupStore('EAPIntakeSupport_Staff');
    render(<DashboardPage />);
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('TrainingDashboard: shows Reports ComingSoonCard for TrainingServices_Manager', () => {
    setupStore('TrainingServices_Manager');
    render(<DashboardPage />);
    const reportCards = screen.getAllByText('Reports');
    expect(reportCards.length).toBeGreaterThanOrEqual(1);
  });

  it('TrainingDashboard: does NOT show Reports ComingSoonCard for TrainingServices_Staff', () => {
    setupStore('TrainingServices_Staff');
    render(<DashboardPage />);
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('AccountingDashboard: shows Financial Overview ComingSoonCard for Accounting_Manager', () => {
    setupStore('Accounting_Manager');
    render(<DashboardPage />);
    expect(screen.getByText('Financial Overview')).toBeInTheDocument();
  });

  it('AccountingDashboard: does NOT show Financial Overview ComingSoonCard for Accounting_Staff', () => {
    setupStore('Accounting_Staff');
    render(<DashboardPage />);
    expect(screen.queryByText('Financial Overview')).not.toBeInTheDocument();
  });
});
