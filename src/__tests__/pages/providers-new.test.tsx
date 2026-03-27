/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import NewProviderPage from '@/app/(dashboard)/dashboard/providers/new/page';

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboard/providers/new',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

jest.mock('@/lib/services', () => ({
  providersService: { create: jest.fn() },
  usersService: {
    listProviderUsers: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getById: jest.fn().mockResolvedValue({ data: { data: {} } }),
  },
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn(), error: jest.fn() }),
}));

jest.mock('@/hooks/use-form-validation', () => ({
  useFormValidation: () => ({ formRef: { current: null }, onValidationError: jest.fn() }),
}));

jest.mock('@/hooks', () => ({
  useReferenceLabels: () => ({ resolve: (v: string) => v }),
  useModulePermissions: () => ({
    canCreate: true,
    canRead: true,
    canUpdate: true,
    canDelete: true,
  }),
}));

jest.mock('@/hooks/usePermission', () => ({
  useModulePermissions: () => ({
    canCreate: true,
    canRead: true,
    canUpdate: true,
    canDelete: true,
  }),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ user: { id: 'user-1', firstName: 'Test', lastName: 'User' } }),
}));

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('NewProviderPage', () => {
  it('renders page header with "Add Provider"', async () => {
    render(<NewProviderPage />);
    await waitFor(() => {
      expect(screen.getAllByText('Add Provider').length).toBeGreaterThan(0);
    });
  });

  it('renders breadcrumbs with Providers link', async () => {
    render(<NewProviderPage />);
    await waitFor(() => {
      const link = screen.getByRole('link', { name: 'Providers' });
      expect(link).toHaveAttribute('href', '/dashboard/providers');
    });
  });

  it('renders the ProviderForm in create mode', async () => {
    render(<NewProviderPage />);
    await waitFor(() => {
      // Create mode renders User Account card
      expect(screen.getByText('User Account')).toBeInTheDocument();
      // Create mode renders "Add Provider" submit button
      expect(screen.getByRole('button', { name: /add provider/i })).toBeInTheDocument();
    });
  });
});
