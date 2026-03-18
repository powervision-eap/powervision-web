import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import NewAccountPage from '@/app/(dashboard)/dashboard/accounts/new/page';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboard/accounts/new',
  // useSearchParams is required by NewAccountForm (wrapped in Suspense).
  // Return null for parentAccountId so tests exercise the default "Add Account" path.
  useSearchParams: () => ({ get: jest.fn().mockReturnValue(null) }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    create: jest.fn().mockResolvedValue({ data: { data: { id: 'new-1' } } }),
    list: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  referenceDataService: {
    getByCategory: jest
      .fn()
      .mockRejectedValue(new Error('reference data not needed in unit tests')),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('NewAccountPage', () => {
  it('renders page header with "Add Account"', async () => {
    render(<NewAccountPage />);
    // 'Add Account' appears in both the h1 and the breadcrumb
    await waitFor(() => {
      expect(screen.getAllByText('Add Account').length).toBeGreaterThan(0);
    });
  });

  it('renders company name input (required)', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
    });
  });

  it('renders submit button', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });
  });

  it('renders cancel link pointing to /dashboard/accounts', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      const cancelLink = screen.getByRole('link', { name: /cancel/i });
      expect(cancelLink).toHaveAttribute('href', '/dashboard/accounts');
    });
  });

  it('renders all form sections', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.getByText('Company Information')).toBeInTheDocument();
      expect(screen.getByText('Company Address')).toBeInTheDocument();
      expect(screen.queryByText('Primary Contact (HR POC)')).not.toBeInTheDocument();
      expect(screen.getByText('Billing Information')).toBeInTheDocument();
    });
  });

  it('does not render dead-code billing fields', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.queryByLabelText(/billing contact/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/billing email/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/payment terms/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/invoice frequency/i)).not.toBeInTheDocument();
    });
  });
});
