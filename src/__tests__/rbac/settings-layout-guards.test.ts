/**
 * @jest-environment node
 *
 * SSR Layout Guard Tests — Settings Admin Routes
 *
 * Verifies that each admin-only settings layout calls assertPermission()
 * with the correct module and action. These are co-located layout guards
 * that run server-side and redirect non-admin users before any client
 * code executes.
 *
 * TC-6.9: "Include Settings module to the RBAC setup"
 */

jest.mock('@/lib/server-auth', () => ({
  assertPermission: jest.fn(),
  assertAdminRole: jest.fn(),
}));

import { assertPermission, assertAdminRole } from '@/lib/server-auth';

const mockAssertPermission = assertPermission as jest.MockedFunction<typeof assertPermission>;
const mockAssertAdminRole = assertAdminRole as jest.MockedFunction<typeof assertAdminRole>;

/** Helper: import and call a layout's default export, return rendered children */
async function renderLayout(layoutPath: string): Promise<void> {
  // Clear module cache so each test gets a fresh import
  jest.resetModules();

  // Re-mock after resetModules (mocks are cleared by resetModules)
  jest.mock('@/lib/server-auth', () => ({
    assertPermission: mockAssertPermission,
    assertAdminRole: mockAssertAdminRole,
  }));

  // Dynamic import of the layout module
  const layoutModule = (await import(layoutPath)) as {
    default: (props: { children: React.ReactNode }) => Promise<React.ReactElement>;
  };

  await layoutModule.default({ children: null });
}

describe('Settings SSR Layout Guards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAssertPermission.mockResolvedValue(undefined);
    mockAssertAdminRole.mockResolvedValue(undefined);
  });

  // ── Session Timeout ─────────────────────────────────────────────────────

  it('session-timeout layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout(
      '@/app/(dashboard)/dashboard/settings/security/session-timeout/layout',
    );

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  // ── Assessments ─────────────────────────────────────────────────────────

  it('assessments layout calls assertPermission("assessments", "navigate")', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/assessments/layout');

    expect(mockAssertPermission).toHaveBeenCalledWith('assessments', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  // ── Integrations ────────────────────────────────────────────────────────

  it('integrations layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/integrations/layout');

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  // ── HR Dashboard ────────────────────────────────────────────────────────

  it('hr-dashboard layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/hr-dashboard/layout');

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  // ── Existing guards (regression) ────────────────────────────────────────

  it('service-codes layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/service-codes/layout');

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  it('problem-categories layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout(
      '@/app/(dashboard)/dashboard/settings/problem-categories/layout',
    );

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  it('reference-data layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/reference-data/layout');

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  it('source-triggers layout calls assertPermission("settings_management", "navigate")', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/source-triggers/layout');

    expect(mockAssertPermission).toHaveBeenCalledWith('settings_management', 'navigate');
    expect(mockAssertPermission).toHaveBeenCalledTimes(1);
  });

  // ── assertAdminRole guards (older pattern, regression) ──────────────────

  it('audit-logs layout calls assertAdminRole()', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/audit-logs/layout');

    expect(mockAssertAdminRole).toHaveBeenCalledTimes(1);
  });

  it('branding layout calls assertAdminRole()', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/branding/layout');

    expect(mockAssertAdminRole).toHaveBeenCalledTimes(1);
  });

  it('email-templates layout calls assertAdminRole()', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/email-templates/layout');

    expect(mockAssertAdminRole).toHaveBeenCalledTimes(1);
  });

  it('roles layout calls assertAdminRole()', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/settings/roles/layout');

    expect(mockAssertAdminRole).toHaveBeenCalledTimes(1);
  });

  it('users layout calls assertAdminRole()', async () => {
    await renderLayout('@/app/(dashboard)/dashboard/users/layout');

    expect(mockAssertAdminRole).toHaveBeenCalledTimes(1);
  });
});
