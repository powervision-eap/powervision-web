/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import AccountDetailPage from '@/app/(dashboard)/dashboard/accounts/[id]/page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/dashboard/accounts/acc-1',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    getById: jest.fn().mockResolvedValue({
      data: {
        data: {
          id: 'acc-1',
          name: 'Acme Corp',
          industry: 'Technology',
          headcount: 500,
          isActive: true,
          companyCode: 'ACME001',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
          tin: null,
          vatStatus: null,
          logoUrl: null,
          secondaryLogoUrl: null,
          faviconUrl: null,
          brandColor: null,
          address: null,
          city: null,
          state: null,
          country: 'PH',
          zipCode: null,
          phone: null,
          email: null,
          website: null,
          inceptionDate: null,
          terminationDate: null,
          accountType: null,
          alias: null,
          primaryOffice: null,
          managerId: null,
          parentAccountId: null,
          billingAddress: null,
          billingCity: null,
          billingState: null,
          billingZipCode: null,
          billingCountry: null,
          billingSameAsMailing: true,
          infomercialsFormat: null,
          categorySetId: null,
        },
      },
    }),
    getContracts: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getPocs: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getHierarchy: jest
      .fn()
      .mockResolvedValue({ data: { data: { parentAccount: null, subAccounts: [] } } }),
  },
  casesService: {
    getByAccount: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

// Shared account fixture — matches the shape returned by the outer jest.mock getById default.
// Used in 'Sub-Accounts card' tests that need to spread-override individual fields.
const baseAccount = {
  id: 'acc-1',
  name: 'Acme Corp',
  industry: 'Technology',
  headcount: 500,
  isActive: true,
  companyCode: 'ACME001',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  tin: null,
  vatStatus: null,
  logoUrl: null,
  secondaryLogoUrl: null,
  faviconUrl: null,
  brandColor: null,
  address: null,
  city: null,
  state: null,
  country: 'PH',
  zipCode: null,
  phone: null,
  email: null,
  website: null,
  inceptionDate: null,
  terminationDate: null,
  accountType: null,
  alias: null,
  primaryOffice: null,
  managerId: null,
  parentAccountId: null,
  billingAddress: null,
  billingCity: null,
  billingState: null,
  billingZipCode: null,
  billingCountry: null,
  billingSameAsMailing: true,
  infomercialsFormat: null,
  categorySetId: null,
};

describe('AccountDetailPage', () => {
  it('renders loading state initially', () => {
    render(<AccountDetailPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders account name after loading', async () => {
    render(<AccountDetailPage />);
    await waitFor(() => {
      // Account name appears in both the h1 title and the breadcrumb span
      expect(screen.getAllByText('Acme Corp').length).toBeGreaterThan(0);
    });
  });

  it('renders stat cards after loading', async () => {
    render(<AccountDetailPage />);
    await waitFor(() => {
      expect(screen.getAllByText('Contracted Headcount').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Active Cases').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Contracts').length).toBeGreaterThan(0);
      expect(screen.getAllByText('POCs').length).toBeGreaterThan(0);
    });
  });

  it('renders tab navigation', async () => {
    render(<AccountDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Overview')).toBeInTheDocument();
      expect(screen.getByText('Employees')).toBeInTheDocument();
      expect(screen.getByText('Cases')).toBeInTheDocument();
      expect(screen.getByText('Billing')).toBeInTheDocument();
    });
  });

  it('calls services with account ID on mount', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');

    render(<AccountDetailPage />);

    await waitFor(() => {
      expect(accountsService.getById).toHaveBeenCalledWith('acc-1');
      expect(accountsService.getContracts).toHaveBeenCalledWith('acc-1');
      expect(accountsService.getPocs).toHaveBeenCalledWith('acc-1');
    });
  });

  it('renders error state when API fails', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');
    accountsService.getById.mockRejectedValueOnce(new Error('Not found'));

    render(<AccountDetailPage />);

    await waitFor(() => {
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
  });

  describe('Sub-Accounts card', () => {
    it('renders Sub-Accounts card when account has sub-accounts and no parent', async () => {
      const { accountsService } = jest.requireMock('@/lib/services');
      accountsService.getHierarchy.mockResolvedValueOnce({
        data: {
          data: {
            parentAccount: null,
            subAccounts: [{ id: 'sub-1', name: 'Sub Corp', isActive: true }],
          },
        },
      });

      render(<AccountDetailPage />);

      await waitFor(() => {
        expect(screen.getByText('Viewing:')).toBeInTheDocument();
      });
    });

    it('renders Sub-Accounts card when account is a sub-account (has parentAccountId)', async () => {
      const { accountsService } = jest.requireMock('@/lib/services');
      accountsService.getById.mockResolvedValueOnce({
        data: { data: { ...baseAccount, parentAccountId: 'parent-1' } },
      });
      accountsService.getHierarchy.mockResolvedValueOnce({
        data: {
          data: {
            parentAccount: { id: 'parent-1', name: 'Parent Corp', isActive: true },
            subAccounts: [],
          },
        },
      });

      render(<AccountDetailPage />);

      await waitFor(() => {
        expect(screen.getByText('Viewing:')).toBeInTheDocument();
      });
    });

    it('does not render Sub-Accounts card when account has no sub-accounts and no parent', async () => {
      const { accountsService } = jest.requireMock('@/lib/services');
      accountsService.getHierarchy.mockResolvedValueOnce({
        data: {
          data: {
            parentAccount: null,
            subAccounts: [],
          },
        },
      });

      render(<AccountDetailPage />);

      await waitFor(() => {
        // Verify page is loaded (account name is visible)
        expect(screen.getAllByText('Acme Corp').length).toBeGreaterThan(0);
      });

      expect(screen.queryByText('Viewing:')).not.toBeInTheDocument();
    });

    it('renders hierarchyError state with retry button when hierarchy fetch fails', async () => {
      // TC-2.7: hierarchy fetch failure must surface an error message and a
      // Retry button in the Sub-Accounts card so ops staff are not silently
      // shown "No sub-accounts yet." when the API is unavailable.
      const { accountsService } = jest.requireMock('@/lib/services');
      accountsService.getHierarchy.mockRejectedValueOnce(new Error('Network error'));

      render(<AccountDetailPage />);

      await waitFor(() => {
        expect(screen.getByText('Failed to load sub-accounts.')).toBeInTheDocument();
      });

      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });
  });
});
