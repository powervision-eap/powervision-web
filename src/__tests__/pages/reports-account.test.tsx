/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import AccountReportPage from '@/app/(dashboard)/dashboard/reports/account/page';

jest.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/dashboard/reports/account',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  reportsService: {
    getAccountsListing: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('AccountReportPage', () => {
  it('renders loading state initially', () => {
    render(<AccountReportPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<AccountReportPage />);
    await waitFor(() => {
      // 'Account Report' appears in both the h1 and breadcrumb
      expect(screen.getAllByText('Account Report').length).toBeGreaterThan(0);
    });
  });

  it('calls reportsService.getAccountsListing on mount', async () => {
    const { reportsService } = jest.requireMock('@/lib/services');

    render(<AccountReportPage />);

    await waitFor(() => {
      expect(reportsService.getAccountsListing).toHaveBeenCalled();
    });
  });
});
