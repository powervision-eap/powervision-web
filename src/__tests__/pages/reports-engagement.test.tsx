/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import EngagementReportPage from '@/app/(dashboard)/dashboard/reports/engagement/page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/reports/engagement',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  reportsService: {
    getEngagement: jest.fn().mockResolvedValue({
      data: {
        data: {
          totalCalls: 100,
          totalSessions: 250,
          avgSessionsPerCase: 2.5,
          satisfactionScore: 4.2,
          byMonth: [],
        },
      },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('EngagementReportPage', () => {
  it('renders loading state initially', () => {
    render(<EngagementReportPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<EngagementReportPage />);
    await waitFor(() => {
      expect(screen.getByText('Engagement Report')).toBeInTheDocument();
    });
  });

  it('calls reportsService.getEngagement on mount', async () => {
    const { reportsService } = jest.requireMock('@/lib/services');

    render(<EngagementReportPage />);

    await waitFor(() => {
      expect(reportsService.getEngagement).toHaveBeenCalled();
    });
  });
});
