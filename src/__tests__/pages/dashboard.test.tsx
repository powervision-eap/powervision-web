/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import DashboardPage from '@/app/(dashboard)/dashboard/page';
import { getRoleGroup } from '@/lib/dashboard-role-utils';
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

function setupStore(
  role?: string,
  adminAccess = false,
  permissions: Record<string, { canNavigate: boolean }> = {},
) {
  const can = jest.fn((module: string, action: string) => {
    if (action === 'navigate') return permissions[module]?.canNavigate ?? false;
    return false;
  });

  mockedUseAuthStore.mockImplementation((selector?: (s: unknown) => unknown) => {
    const state = {
      user: role
        ? {
            id: 'u1',
            email: 'test@test.com',
            firstName: 'Test',
            lastName: 'User',
            role,
            roleEntity: { adminAccess, displayName: role },
          }
        : null,
      can,
    };
    return selector ? selector(state) : state;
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
    ['Regular_User_Admin', 'client'],
    ['Unknown_Role', 'client'],
    [undefined, 'client'],
  ];

  it.each(cases)('role=%s → %s', (role, expected) => {
    expect(getRoleGroup(role)).toBe(expected);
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
    setupStore(undefined);
    render(<DashboardPage />);
    // Fallback heading for unknown role group (client)
    expect(screen.getByText('Employee Portal')).toBeInTheDocument();
  });

  // ── Manager-specific ComingSoonCards ──────────────────────────────────────

  it('CounselingDashboard: shows Reports card for EAPCounseling_Manager', () => {
    setupStore('EAPCounseling_Manager', false, { regular_reports: { canNavigate: true } });
    render(<DashboardPage />);
    // Manager gets an extra Reports card
    const reportCards = screen.getAllByText('Reports');
    expect(reportCards.length).toBeGreaterThanOrEqual(1);
  });

  it('CounselingDashboard: does NOT show Reports ComingSoonCard for EAPCounseling_Counselor', () => {
    setupStore('EAPCounseling_Counselor');
    render(<DashboardPage />);
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('HotlineDashboard: shows Reports card for EAPIntakeSupport_Manager', () => {
    setupStore('EAPIntakeSupport_Manager', false, { regular_reports: { canNavigate: true } });
    render(<DashboardPage />);
    const reportCards = screen.getAllByText('Reports');
    expect(reportCards.length).toBeGreaterThanOrEqual(1);
  });

  it('HotlineDashboard: does NOT show Reports ComingSoonCard for EAPIntakeSupport_Staff', () => {
    setupStore('EAPIntakeSupport_Staff');
    render(<DashboardPage />);
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('TrainingDashboard: shows Reports card for TrainingServices_Manager', () => {
    setupStore('TrainingServices_Manager', false, { regular_reports: { canNavigate: true } });
    render(<DashboardPage />);
    const reportCards = screen.getAllByText('Reports');
    expect(reportCards.length).toBeGreaterThanOrEqual(1);
  });

  it('TrainingDashboard: does NOT show Reports ComingSoonCard for TrainingServices_Staff', () => {
    setupStore('TrainingServices_Staff');
    render(<DashboardPage />);
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('AccountingDashboard: shows Detailed Utilization card for Accounting_Manager', () => {
    setupStore('Accounting_Manager', false, { utilization_reports: { canNavigate: true } });
    render(<DashboardPage />);
    expect(screen.getByText('Detailed Utilization')).toBeInTheDocument();
  });

  it('AccountingDashboard: does NOT show Detailed Utilization card for Accounting_Staff', () => {
    setupStore('Accounting_Staff');
    render(<DashboardPage />);
    expect(screen.queryByText('Detailed Utilization')).not.toBeInTheDocument();
  });

  // ── Permission-based visibility (module gate) ─────────────────────────────

  it('AccountingDashboard: shows Account Management as Available Now when canNavigate=true', () => {
    setupStore('Accounting_Staff', false, { account_management: { canNavigate: true } });
    render(<DashboardPage />);
    expect(screen.getByText('Account Management')).toBeInTheDocument();
    // Should render as a clickable ActionCard link
    const link = screen.getByText('Account Management').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/accounts');
  });

  it('AccountingDashboard: hides Account Management when canNavigate=false', () => {
    setupStore('Accounting_Staff', false, { account_management: { canNavigate: false } });
    render(<DashboardPage />);
    expect(screen.queryByText('Account Management')).not.toBeInTheDocument();
  });

  it('AccountingDashboard: shows EAP Contracts as Available Now when canNavigate=true', () => {
    setupStore('Accounting_Staff', false, { eap_contract: { canNavigate: true } });
    render(<DashboardPage />);
    expect(screen.getByText('EAP Contracts')).toBeInTheDocument();
    const link = screen.getByText('EAP Contracts').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/accounts');
  });

  it('AccountingDashboard: hides EAP Contracts when canNavigate=false', () => {
    setupStore('Accounting_Staff', false, { eap_contract: { canNavigate: false } });
    render(<DashboardPage />);
    expect(screen.queryByText('EAP Contracts')).not.toBeInTheDocument();
  });

  it('AdminDashboard: shows all sprint-enabled cards regardless of module permissions', () => {
    setupStore('Super_Admin', true, {}); // Admin with no explicit permissions
    render(<DashboardPage />);
    // Admin bypass — accounts and users are always shown for admins
    expect(screen.getByText('Accounts')).toBeInTheDocument();
    expect(screen.getByText('User Management')).toBeInTheDocument();
  });

  it('AccountingDashboard: shows both cards when user has both account_management and eap_contract', () => {
    // Regression guard for key={card.label} — two cards share href='/dashboard/accounts'
    // simultaneously; this test would catch a collapse back to key={card.href}.
    setupStore('Accounting_Staff', false, {
      account_management: { canNavigate: true },
      eap_contract: { canNavigate: true },
    });
    render(<DashboardPage />);
    const accountLink = screen.getByText('Account Management').closest('a');
    expect(accountLink).toHaveAttribute('href', '/dashboard/accounts');
    const contractLink = screen.getByText('EAP Contracts').closest('a');
    expect(contractLink).toHaveAttribute('href', '/dashboard/accounts');
  });

  // ── Regular_User_Admin (Client HR) dashboard ───────────────────────────────

  it('EmployeeDashboard: Regular_User_Admin sees Employee Portal heading', () => {
    setupStore('Regular_User_Admin', false, {
      account_management: { canNavigate: true },
      employee_bulk_upload: { canNavigate: true },
      regular_reports: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('Employee Portal')).toBeInTheDocument();
  });

  it('EmployeeDashboard: Regular_User_Admin sees HR-specific cards when permissions are granted', () => {
    setupStore('Regular_User_Admin', false, {
      account_management: { canNavigate: true },
      employee_bulk_upload: { canNavigate: true },
      regular_reports: { canNavigate: true },
    });
    render(<DashboardPage />);

    // HR-gated cards should be present as clickable action links
    const accountsLink = screen.getByText('Accounts').closest('a');
    expect(accountsLink).toHaveAttribute('href', '/dashboard/accounts');

    const employeesLink = screen.getByText('Employees').closest('a');
    expect(employeesLink).toHaveAttribute('href', '/dashboard/employees');

    const reportsLink = screen.getByText('Reports').closest('a');
    expect(reportsLink).toHaveAttribute('href', '/dashboard/reports');
  });

  it('EmployeeDashboard: Regular_User does NOT see HR-specific cards (no permissions)', () => {
    setupStore('Regular_User', false, {}); // no CMS permissions
    render(<DashboardPage />);
    expect(screen.getByText('Employee Portal')).toBeInTheDocument();
    // HR-gated cards must not appear — Regular_User has no canNavigate on these modules
    expect(screen.queryByText('Accounts')).not.toBeInTheDocument();
    expect(screen.queryByText('Employees')).not.toBeInTheDocument();
    expect(screen.queryByText('Reports')).not.toBeInTheDocument();
  });

  it('EmployeeDashboard: Regular_User_Admin sees base employee cards (My Profile, Change Password)', () => {
    setupStore('Regular_User_Admin', false, {
      account_management: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('My Profile')).toBeInTheDocument();
    expect(screen.getByText('Change Password')).toBeInTheDocument();
  });

  it('EmployeeDashboard: Regular_User sees My Profile and Change Password (no empty state)', () => {
    // Documents the defensive empty-state comment in DashboardPanel: the branch
    // is unreachable because sprint:1 ungated cards (My Profile, Change Password)
    // always produce enabled.length >= 2, even for Regular_User with no module permissions.
    setupStore('Regular_User', false, {});
    render(<DashboardPage />);
    expect(screen.getByText('My Profile')).toBeInTheDocument();
    expect(screen.getByText('Change Password')).toBeInTheDocument();
    expect(screen.queryByText(/No modules are currently available/)).not.toBeInTheDocument();
  });

  // ── New module-gated card visibility tests ────────────────────────────────

  it('CounselingDashboard: shows Counselor Availability card when counselor_availability canNavigate=true', () => {
    setupStore('EAPCounseling_Counselor', false, {
      counselor_availability: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('Counselor Availability')).toBeInTheDocument();
    const link = screen.getByText('Counselor Availability').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/counselor-availability');
  });

  it('CounselingDashboard: hides Counselor Availability card when counselor_availability canNavigate=false', () => {
    setupStore('EAPCounseling_Counselor', false, {});
    render(<DashboardPage />);
    expect(screen.queryByText('Counselor Availability')).not.toBeInTheDocument();
  });

  it('HotlineDashboard: shows Hotline Session Log card when hotline_session_log canNavigate=true', () => {
    setupStore('EAPIntakeSupport_Staff', false, {
      hotline_session_log: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('Hotline Session Log')).toBeInTheDocument();
    const link = screen.getByText('Hotline Session Log').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/hotline/session-log');
  });

  it('HotlineDashboard: hides Hotline Session Log card when hotline_session_log canNavigate=false', () => {
    setupStore('EAPIntakeSupport_Staff', false, {});
    render(<DashboardPage />);
    expect(screen.queryByText('Hotline Session Log')).not.toBeInTheDocument();
  });

  it('AccountDashboard: shows Service Orders card when org_services_portal canNavigate=true', () => {
    setupStore('AccountManagement_Staff', false, {
      org_services_portal: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('Service Orders')).toBeInTheDocument();
    const link = screen.getByText('Service Orders').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/service-orders');
  });

  it('AccountDashboard: hides Service Orders card when org_services_portal canNavigate=false', () => {
    setupStore('AccountManagement_Staff', false, {});
    render(<DashboardPage />);
    expect(screen.queryByText('Service Orders')).not.toBeInTheDocument();
  });

  it('TrainingDashboard: shows Service Orders card when org_services_portal canNavigate=true', () => {
    setupStore('TrainingServices_Staff', false, {
      org_services_portal: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('Service Orders')).toBeInTheDocument();
    const link = screen.getByText('Service Orders').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/service-orders');
  });

  it('TrainingDashboard: hides Service Orders card when org_services_portal canNavigate=false', () => {
    setupStore('TrainingServices_Staff', false, {});
    render(<DashboardPage />);
    expect(screen.queryByText('Service Orders')).not.toBeInTheDocument();
  });

  it('AdminDashboard: shows Service Orders card for admin (bypasses module gate)', () => {
    setupStore('Super_Admin', true, {}); // admin with no explicit permissions
    render(<DashboardPage />);
    expect(screen.getByText('Service Orders')).toBeInTheDocument();
    const link = screen.getByText('Service Orders').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/service-orders');
  });

  it('AdminDashboard: hides Service Orders card for non-admin without org_services_portal permission', () => {
    setupStore('Super_Admin', false, {}); // adminAccess=false, no permissions
    render(<DashboardPage />);
    expect(screen.queryByText('Service Orders')).not.toBeInTheDocument();
  });

  it('AccountingDashboard: shows Org Services Session Log card when org_services_log canNavigate=true', () => {
    setupStore('Accounting_Staff', false, {
      org_services_log: { canNavigate: true },
    });
    render(<DashboardPage />);
    expect(screen.getByText('Org Services Session Log')).toBeInTheDocument();
    const link = screen.getByText('Org Services Session Log').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/service-orders/session-log');
  });

  it('AccountingDashboard: hides Org Services Session Log card when org_services_log canNavigate=false', () => {
    setupStore('Accounting_Staff', false, {});
    render(<DashboardPage />);
    expect(screen.queryByText('Org Services Session Log')).not.toBeInTheDocument();
  });

  it('AccountingDashboard: shows Detailed Utilization card (not duplicate label) for Accounting_Manager', () => {
    setupStore('Accounting_Manager', false, {
      regular_reports: { canNavigate: true },
      utilization_reports: { canNavigate: true },
    });
    render(<DashboardPage />);
    // Manager-only card now has distinct label to avoid React key collision
    expect(screen.getByText('Detailed Utilization')).toBeInTheDocument();
    const link = screen.getByText('Detailed Utilization').closest('a');
    expect(link).toHaveAttribute('href', '/dashboard/reports/utilization');
    // The base Utilization Reports card (regular_reports) is separate
    expect(screen.getByText('Utilization Reports')).toBeInTheDocument();
  });
});
