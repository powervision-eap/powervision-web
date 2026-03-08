/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import UtilizationReportPage from '@/app/(dashboard)/dashboard/reports/utilization/page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/reports/utilization',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  reportsService: {
    getUtilization: jest.fn().mockResolvedValue({ data: { data: [] } }),
    exportReport: jest.fn().mockResolvedValue({ data: { data: { jobId: 'job-1' } } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('UtilizationReportPage', () => {
  it('renders loading state initially', () => {
    render(<UtilizationReportPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<UtilizationReportPage />);
    await waitFor(() => {
      expect(screen.getByText('Utilization Report')).toBeInTheDocument();
    });
  });

  it('calls reportsService.getUtilization on mount', async () => {
    const { reportsService } = jest.requireMock('@/lib/services');

    render(<UtilizationReportPage />);

    await waitFor(() => {
      expect(reportsService.getUtilization).toHaveBeenCalled();
    });
  });
});
