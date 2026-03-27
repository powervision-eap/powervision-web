/**
 * TC-7.2 — Buttons hidden when permissions are denied
 *
 * Each test in this file verifies that action buttons (Add, Edit, Deactivate)
 * are NOT rendered when the user has read-only access to the module.
 *
 * Module-level mock sets ALL canCreate/canUpdate/canDelete = false.
 * The existing page tests (accounts.test.tsx, users.test.tsx, etc.) cover
 * the "buttons shown when canCreate/canUpdate = true" path via the global
 * all-permissive mock in jest.setup.ts.
 *
 * Together they give full branch coverage of the TC-7.2 gating logic.
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
// REASON: jest.mock() factory returns are untyped at the call site; the mock objects satisfy the
// real interface at runtime but TypeScript cannot infer the shape through the factory boundary.
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';

// ── Permission mock — ALL write flags denied ──────────────────────────────────
jest.mock('@/hooks/usePermission', () => ({
  useModulePermissions: () => ({
    canNavigate: true,
    canRead: true,
    canCreate: false,
    canUpdate: false,
    canDelete: false,
    isRestricted: false,
    isAdmin: false,
  }),
  usePermission: () => false,
  useIsRestricted: () => false,
}));

// Also cover pages that import from '@/hooks' barrel
jest.mock('@/hooks', () => ({
  useModulePermissions: () => ({
    canNavigate: true,
    canRead: true,
    canCreate: false,
    canUpdate: false,
    canDelete: false,
    isRestricted: false,
    isAdmin: false,
  }),
  usePermission: () => false,
  useIsRestricted: () => false,
  useReferenceLabels: () => ({ resolve: (v: string) => v, items: [] }),
  useDebounce: (v: unknown) => v,
  formatRefValue: (v: unknown) => v,
  useFormValidation: () => ({ formRef: { current: null }, onValidationError: jest.fn() }),
  useFormMode: () => 'view',
  useScrollToError: () => jest.fn(),
}));

// ── Shared infrastructure mocks ───────────────────────────────────────────────
jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    user: { id: 'u1', roleEntity: { adminAccess: false, cmsAccess: true } },
    can: jest.fn(() => false),
    isRestricted: jest.fn(() => false),
  }),
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() },
  getErrorMessage: jest.fn((e: unknown) => (e instanceof Error ? e.message : 'error')),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

jest.mock('@/hooks/use-form-validation', () => ({
  useFormValidation: () => ({ formRef: { current: null }, onValidationError: jest.fn() }),
}));

// ── Page-specific service mocks ───────────────────────────────────────────────
jest.mock('@/lib/services', () => ({
  accountsService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
  },
  casesService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
  },
  providersService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
    getSuggestions: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  hotlineService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
  },
  criticalCasesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getDashboard: jest.fn().mockResolvedValue({ data: { data: null } }),
  },
  employeesService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
  },
  usersService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 'u2',
            firstName: 'Jane',
            lastName: 'Doe',
            email: 'jane@example.com',
            status: 'active',
            isActive: true,
            roleId: 'r1',
            accountId: null,
            roleEntity: { name: 'EAPCounseling_Counselor', adminAccess: false },
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
            lastLoginAt: null,
          },
        ],
        meta: { total: 1, page: 1, limit: 20, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
    update: jest.fn(),
    unlock: jest.fn(),
  },
  referenceDataService: { getByCategory: jest.fn().mockResolvedValue({ data: { data: [] } }) },
  sessionsService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
}));

jest.mock('@/lib/services/roles', () => ({
  rolesService: { list: jest.fn().mockResolvedValue({ data: { data: [] } }) },
}));

// ── Imports (after all mocks) ─────────────────────────────────────────────────
import AccountsPage from '@/app/(dashboard)/dashboard/accounts/page';
import CasesPage from '@/app/(dashboard)/dashboard/cases/page';
import ProvidersPage from '@/app/(dashboard)/dashboard/providers/page';
import HotlinePage from '@/app/(dashboard)/dashboard/hotline/page';
import UsersPage from '@/app/(dashboard)/dashboard/users/page';
import CriticalCasesPage from '@/app/(dashboard)/dashboard/critical-cases/page';
import EmployeesPage from '@/app/(dashboard)/dashboard/employees/page';
import SessionHistoryPage from '@/app/(dashboard)/dashboard/providers/sessions/history/page';

// ─────────────────────────────────────────────────────────────────────────────
// Tests — read-only user sees NO write buttons
// ─────────────────────────────────────────────────────────────────────────────

describe('TC-7.2 — read-only user sees no write buttons', () => {
  it('AccountsPage: "Add Account" button is NOT rendered', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.queryByText(/add account/i)).not.toBeInTheDocument();
    });
  });

  it('CasesPage: "New Case" button is NOT rendered', async () => {
    render(<CasesPage />);
    await waitFor(() => {
      expect(screen.queryByText(/new case/i)).not.toBeInTheDocument();
    });
  });

  it('ProvidersPage: "Add Provider" button is NOT rendered', async () => {
    render(<ProvidersPage />);
    await waitFor(() => {
      expect(screen.queryByText(/add provider/i)).not.toBeInTheDocument();
    });
  });

  it('HotlinePage: "Log Call" button is NOT rendered', async () => {
    render(<HotlinePage />);
    await waitFor(() => {
      expect(screen.queryByText(/log call/i)).not.toBeInTheDocument();
    });
  });

  it('HotlinePage: "Take Next Call" button is NOT rendered', async () => {
    render(<HotlinePage />);
    await waitFor(() => {
      expect(screen.queryByText(/take next call/i)).not.toBeInTheDocument();
    });
  });

  it('HotlinePage: "Create Case" quick action card is NOT rendered', async () => {
    render(<HotlinePage />);
    // Quick Actions section renders — but the Create Case card should be hidden
    await waitFor(() => {
      expect(screen.queryByText(/^create case$/i)).not.toBeInTheDocument();
    });
  });

  it('UsersPage: "Invite User" button is NOT rendered', async () => {
    render(<UsersPage />);
    await waitFor(() => {
      expect(screen.queryByText(/invite user/i)).not.toBeInTheDocument();
    });
  });

  it('UsersPage: per-row "Edit" button is NOT rendered', async () => {
    render(<UsersPage />);
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /^edit$/i })).not.toBeInTheDocument();
    });
  });

  it('UsersPage: per-row "Deactivate" button is NOT rendered', async () => {
    render(<UsersPage />);
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /deactivate/i })).not.toBeInTheDocument();
    });
  });

  it('CriticalCasesPage: "Report Critical Case" button is NOT rendered', async () => {
    render(<CriticalCasesPage />);
    await waitFor(() => {
      expect(screen.queryByText(/report critical case/i)).not.toBeInTheDocument();
    });
  });

  it('EmployeesPage: "Add Employee" button is NOT rendered', async () => {
    render(<EmployeesPage />);
    await waitFor(() => {
      expect(screen.queryByText(/add employee/i)).not.toBeInTheDocument();
    });
  });

  it('SessionHistoryPage: "Log New Session" button is NOT rendered', async () => {
    render(<SessionHistoryPage />);
    await waitFor(() => {
      expect(screen.queryByText(/log new session/i)).not.toBeInTheDocument();
    });
  });
});
