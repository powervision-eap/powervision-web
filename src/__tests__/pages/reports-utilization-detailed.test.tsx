/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import UtilizationDetailedPage from '@/app/(dashboard)/dashboard/reports/utilization-detailed/page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/reports/utilization-detailed',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  reportsService: {
    getUtilizationDetailed: jest.fn().mockResolvedValue({
      data: {
        data: {
          accountId: 'acc-1',
          accountName: 'Acme Corp',
          byProgramType: [],
          byMonth: [],
          byProvider: [],
        },
      },
    }),
    exportReport: jest.fn().mockResolvedValue({ data: { data: { jobId: 'job-1' } } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('UtilizationDetailedPage', () => {
  it('renders loading state initially', () => {
    render(<UtilizationDetailedPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<UtilizationDetailedPage />);
    await waitFor(() => {
      expect(screen.getByText('Detailed Utilization Report')).toBeInTheDocument();
    });
  });

  it('calls reportsService.getUtilizationDetailed on mount', async () => {
    const { reportsService } = jest.requireMock('@/lib/services');

    render(<UtilizationDetailedPage />);

    await waitFor(() => {
      expect(reportsService.getUtilizationDetailed).toHaveBeenCalled();
    });
  });
});
