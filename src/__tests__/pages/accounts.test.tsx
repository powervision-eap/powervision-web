/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, within, fireEvent, act } from '@testing-library/react';
import AccountsPage from '@/app/(dashboard)/dashboard/accounts/page';
import type { Account } from '@/lib/services';

jest.mock('@/lib/services', () => ({
  accountsService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

/** Complete fixture that satisfies every field of the Account type contract. */
const mockAccount: Account = {
  id: 'acc-1',
  name: 'Acme Corporation',
  companyCode: 'ACME001',
  industry: 'Technology',
  logoUrl: null,
  secondaryLogoUrl: null,
  faviconUrl: null,
  brandColor: null,
  vatStatus: null,
  tin: null,
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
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
  companyAliases: [],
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
  birExemptionCertRef: null,
};

/** Inactive companion — used to verify stat value accuracy. */
const mockAccountInactive: Account = {
  ...mockAccount,
  id: 'acc-2',
  name: 'Beta Corp',
  industry: 'Healthcare',
  isActive: false,
};

describe('AccountsPage', () => {
  it('renders loading state initially', () => {
    render(<AccountsPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header with "Accounts" title after loading', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      const headings = screen.getAllByText('Accounts');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  it('renders "Add Account" button after loading', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText(/add account/i)).toBeInTheDocument();
    });
  });

  it('renders Export button after loading', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText(/export/i)).toBeInTheDocument();
    });
  });

  it('renders stat cards after loading', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      expect(screen.getByText('Total Accounts')).toBeInTheDocument();
      expect(screen.getByText('Current Page')).toBeInTheDocument();
      expect(screen.getByText('Showing')).toBeInTheDocument();
      expect(screen.getByText('Results Per Page')).toBeInTheDocument();
    });
  });

  it('renders "Parent Accounts" table card header after loading (default filter)', async () => {
    render(<AccountsPage />);
    await waitFor(() => {
      // Default state: showSubAccounts=false → CardTitle shows "Parent Accounts"
      expect(screen.getByText('Parent Accounts')).toBeInTheDocument();
    });
  });

  it('calls accountsService.list on mount', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    accountsService.list.mockClear();

    render(<AccountsPage />);

    await waitFor(() => {
      expect(accountsService.list).toHaveBeenCalledWith(
        // Default mount: showSubAccounts=false → topLevelOnly: true (Gap 1 behaviour)
        expect.objectContaining({ page: 1, limit: 10, topLevelOnly: true }),
      );
    });
  });

  it('renders accounts data when list returns results', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    accountsService.list.mockResolvedValueOnce({
      data: {
        data: [mockAccount, mockAccountInactive],
        meta: { total: 2, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    render(<AccountsPage />);

    await waitFor(() => {
      expect(screen.getByText('Acme Corporation')).toBeInTheDocument();
    });
    expect(screen.getByText('Beta Corp')).toBeInTheDocument();
    expect(screen.getByText('Technology')).toBeInTheDocument();

    // Stat card: Total Accounts = meta.total (2), not page-local array.length
    const statCard = screen.getByText('Total Accounts').closest('div[class]')?.parentElement;
    expect(within(statCard!).getByText('2')).toBeInTheDocument();

    // Showing range for page 1 of 1 with 2 results.
    expect(screen.getByText('1–2')).toBeInTheDocument();
  });

  it('shows Total Accounts sourced from meta.total, not page-local array length', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    // Simulate page 1 of a 200-account dataset — only 10 records returned.
    accountsService.list.mockResolvedValueOnce({
      data: {
        data: Array.from({ length: 10 }, (_, i) => ({
          ...mockAccount,
          id: `acc-${i}`,
          name: `Company ${i}`,
        })),
        meta: { total: 200, page: 1, limit: 10, totalPages: 20, hasNext: true, hasPrev: false },
      },
    });

    render(<AccountsPage />);

    await waitFor(() => {
      // Must reflect server total (200), not the 10 page-local records.
      expect(screen.getByText('200')).toBeInTheDocument();
    });

    // Showing range: 1–10
    expect(screen.getByText('1–10')).toBeInTheDocument();

    // Page indicator: 1 / 20
    expect(screen.getByText('1 / 20')).toBeInTheDocument();
  });

  it('re-calls accountsService.list with topLevelOnly: false when Show Sub-Accounts toggle is clicked', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    accountsService.list.mockClear();
    // Default call returns empty data
    accountsService.list.mockResolvedValue({
      data: {
        data: [],
        meta: { total: 0, page: 1, limit: 10, totalPages: 1, hasNext: false, hasPrev: false },
      },
    });

    render(<AccountsPage />);

    // Wait for initial load to complete (topLevelOnly: true)
    await waitFor(() => {
      expect(accountsService.list).toHaveBeenCalledWith(
        expect.objectContaining({ topLevelOnly: true }),
      );
    });

    accountsService.list.mockClear();

    // Click the "Show Sub-Accounts" toggle switch — wrapped in act() to flush
    // the synchronous state update from the click before the async fetch lands.
    const toggle = screen.getByLabelText('Show Sub-Accounts');
    act(() => {
      fireEvent.click(toggle);
    });

    // After toggle, re-fetches with topLevelOnly: false
    await waitFor(() => {
      expect(accountsService.list).toHaveBeenCalledWith(
        expect.objectContaining({ topLevelOnly: false }),
      );
    });

    // Card title should update to "All Accounts"
    await waitFor(() => {
      expect(screen.getByText('All Accounts')).toBeInTheDocument();
    });
  });
});
