/**
 * TC-7.2 — Buttons shown when permissions are granted
 *
 * Counterpart to tc72-buttons-hidden-when-denied.test.tsx.
 * Verifies that action buttons ARE rendered when the user has the correct
 * create/update permissions.
 *
 * Module-level mock grants canCreate=true, canUpdate=true, canDelete=true.
 */

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
// REASON: jest.mock() factory returns are untyped at the call site; the mock objects satisfy the
// real interface at runtime but TypeScript cannot infer the shape through the factory boundary.
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';

// ── Permission mock — write flags granted ─────────────────────────────────────
jest.mock('@/hooks/usePermission', () => ({
  useModulePermissions: () => ({
    canNavigate: true,
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    isRestricted: false,
    isAdmin: false,
  }),
  usePermission: () => true,
  useIsRestricted: () => false,
}));

jest.mock('@/hooks', () => ({
  useModulePermissions: () => ({
    canNavigate: true,
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    isRestricted: false,
    isAdmin: false,
  }),
  usePermission: () => true,
  useIsRestricted: () => false,
  useReferenceLabels: () => ({ resolve: (v: string) => v, items: [] }),
  useDebounce: (v: unknown) => v,
  formatRefValue: (v: unknown) => v,
  useFormValidation: () => ({ formRef: { current: null }, onValidationError: jest.fn() }),
  useFormMode: () => 'create',
  useScrollToError: () => jest.fn(),
}));

// ── Shared infrastructure mocks ───────────────────────────────────────────────
jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({
    user: { id: 'u1', roleEntity: { adminAccess: false, cmsAccess: true } },
    can: jest.fn(() => true),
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
  sessionsService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
}));

jest.mock('@/lib/services/roles', () => ({
  rolesService: { list: jest.fn().mockResolvedValue({ data: { data: [] } }) },
}));

// ── Imports ───────────────────────────────────────────────────────────────────
import AccountsPage from '@/app/(dashboard)/dashboard/accounts/page';
import CasesPage from '@/app/(dashboard)/dashboard/cases/page';
import ProvidersPage from '@/app/(dashboard)/dashboard/providers/page';
import HotlinePage from '@/app/(dashboard)/dashboard/hotline/page';
import UsersPage from '@/app/(dashboard)/dashboard/users/page';
import CriticalCasesPage from '@/app/(dashboard)/dashboard/critical-cases/page';
import EmployeesPage from '@/app/(dashboard)/dashboard/employees/page';
import SessionHistoryPage from '@/app/(dashboard)/dashboard/providers/sessions/history/page';

// ─────────────────────────────────────────────────────────────────────────────
// Tests — user with full access sees all write buttons
// ─────────────────────────────────────────────────────────────────────────────

describe('TC-7.2 — user with full access sees all write buttons', () => {
  it('AccountsPage: "Add Account" button IS rendered', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText(/add account/i)).toBeInTheDocument();
    });
  });

  it('CasesPage: "New Case" button IS rendered', async () => {
    render(<CasesPage />);
    await waitFor(() => {
      expect(screen.getByText(/new case/i)).toBeInTheDocument();
    });
  });

  it('ProvidersPage: "Add Provider" button IS rendered', async () => {
    render(<ProvidersPage />);
    await waitFor(() => {
      expect(screen.getByText(/add provider/i)).toBeInTheDocument();
    });
  });

  it('HotlinePage: "Log Call" button IS rendered', async () => {
    render(<HotlinePage />);
    await waitFor(() => {
      expect(screen.getByText(/log call/i)).toBeInTheDocument();
    });
  });

  it('HotlinePage: "Take Next Call" button IS rendered', async () => {
    render(<HotlinePage />);
    await waitFor(() => {
      expect(screen.getByText(/take next call/i)).toBeInTheDocument();
    });
  });

  it('UsersPage: "Invite User" button IS rendered', async () => {
    render(<UsersPage />);
    await waitFor(() => {
      expect(screen.getByText(/invite user/i)).toBeInTheDocument();
    });
  });

  it('UsersPage: per-row "Edit" button IS rendered', async () => {
    render(<UsersPage />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^edit$/i })).toBeInTheDocument();
    });
  });

  it('UsersPage: per-row "Deactivate" button IS rendered', async () => {
    render(<UsersPage />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /deactivate/i })).toBeInTheDocument();
    });
  });

  it('CriticalCasesPage: "Report Critical Case" button IS rendered', async () => {
    render(<CriticalCasesPage />);
    await waitFor(() => {
      expect(screen.getByText(/report critical case/i)).toBeInTheDocument();
    });
  });

  it('EmployeesPage: "Add Employee" button IS rendered', async () => {
    render(<EmployeesPage />);
    await waitFor(() => {
      expect(screen.getByText(/add employee/i)).toBeInTheDocument();
    });
  });

  it('SessionHistoryPage: "Log New Session" button IS rendered', async () => {
    render(<SessionHistoryPage />);
    await waitFor(() => {
      expect(screen.getByText(/log new session/i)).toBeInTheDocument();
    });
  });
});
