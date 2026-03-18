/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import EditAccountPage from '@/app/(dashboard)/dashboard/accounts/[id]/edit/page';

// Shared mock for toast — must start with 'mock' to be accessible in jest.mock factory
const mockAddToast = jest.fn();

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  usePathname: () => '/dashboard/accounts/acc-1/edit',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    // No default configured here — beforeEach sets it via mockAccountData so the
    // fixture only lives in one place (jest.mock factories run before const init).
    getById: jest.fn(),
    update: jest.fn().mockResolvedValue({ data: { data: { id: 'acc-1' } } }),
    getSubAccounts: jest.fn(),
    list: jest.fn(),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockRejectedValue(new Error('not needed in unit tests')),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

// Single source of truth for the account fixture.
// Defined after jest.mock() calls (which are hoisted); referenced only at test
// run time (beforeEach / test bodies), so const TDZ is not an issue.
const mockAccountData = {
  id: 'acc-1',
  name: 'Acme Corp',
  companyCode: 'ACME001',
  industry: 'technology',
  isActive: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  tin: null,
  vatStatus: null,
  logoUrl: null,
  secondaryLogoUrl: null,
  faviconUrl: null,
  brandColor: null,
  address: '123 Shaw Blvd',
  city: 'Mandaluyong',
  state: null,
  country: 'PH',
  zipCode: null,
  phone: null,
  email: null,
  website: null,
  inceptionDate: '2026-01-01',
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

describe('EditAccountPage — deactivation dialog flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    // Configure getById and list after clearAllMocks restores bare jest.fn().
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    accountsService.getById.mockResolvedValue({ data: { data: mockAccountData } });
    accountsService.list.mockResolvedValue({ data: { data: [] } });
  });

  it('renders loading skeleton initially', () => {
    render(<EditAccountPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders Edit Account header after data loads', async () => {
    render(<EditAccountPage />);
    await waitFor(() => {
      expect(screen.getByText('Edit Account')).toBeInTheDocument();
    });
  });

  it('shows deactivation dialog when Active switch is toggled off and sub-account fetch succeeds', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    accountsService.getSubAccounts.mockResolvedValue({
      data: { data: [{ id: 'sub-1', name: 'Sub Corp' }] },
    });

    render(<EditAccountPage />);

    // Wait for the page to finish loading
    await waitFor(() => {
      expect(screen.getByText('Edit Account')).toBeInTheDocument();
    });

    // Click the Active switch to deactivate
    const activeSwitch = screen.getByRole('switch');
    act(() => {
      fireEvent.click(activeSwitch);
    });

    // Sub-account fetch should have been called
    await waitFor(() => {
      expect(accountsService.getSubAccounts).toHaveBeenCalledWith('acc-1');
    });

    // Deactivation dialog should appear
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      // Use getByRole to match accessible button name (button text is in a child <span>)
      expect(screen.getByRole('button', { name: /^deactivate$/i })).toBeInTheDocument();
    });

    // Sub-account name should appear in the dialog
    expect(screen.getByText('Sub Corp')).toBeInTheDocument();

    // Error toast should NOT have been called
    expect(mockAddToast).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'error' }));
  });

  it('shows error toast and does NOT open deactivation dialog when sub-account fetch fails', async () => {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { accountsService } = jest.requireMock('@/lib/services');
    accountsService.getSubAccounts.mockRejectedValue(new Error('Network error'));

    render(<EditAccountPage />);

    // Wait for the page to finish loading
    await waitFor(() => {
      expect(screen.getByText('Edit Account')).toBeInTheDocument();
    });

    // Click the Active switch
    const activeSwitch = screen.getByRole('switch');
    act(() => {
      fireEvent.click(activeSwitch);
    });

    // Sub-account fetch should have been called
    await waitFor(() => {
      expect(accountsService.getSubAccounts).toHaveBeenCalledWith('acc-1');
    });

    // Error toast should be shown
    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: 'Unable to verify sub-accounts',
        }),
      );
    });

    // Deactivation dialog should NOT be open
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
