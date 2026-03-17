/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ReportsPage from '@/app/(dashboard)/dashboard/reports/page';

jest.mock('@/lib/services', () => ({
  reportsService: {
    getDashboard: jest.fn().mockResolvedValue({
      data: {
        data: {
          totalAccounts: 15,
          totalEmployees: 5000,
          totalCases: 120,
          totalSessions: 300,
          openCases: 25,
          completedSessions: 200,
          activeCriticalCases: 2,
          utilizationRate: 68,
          casesByStatus: [],
          sessionsByMonth: [],
          topAccounts: [],
        },
      },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('ReportsPage', () => {
  it('renders loading state initially', () => {
    render(<ReportsPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders "Reports" heading after loading', async () => {
    render(<ReportsPage />);
    await waitFor(() => {
      expect(screen.getByText('Reports')).toBeInTheDocument();
    });
  });

  it('renders stat cards after loading', async () => {
    render(<ReportsPage />);
    await waitFor(() => {
      expect(screen.getByText('Total Cases')).toBeInTheDocument();
      expect(screen.getByText('Total Sessions')).toBeInTheDocument();
      expect(screen.getByText('Total Employees')).toBeInTheDocument();
      expect(screen.getByText('Utilization Rate')).toBeInTheDocument();
    });
  });

  it('renders report category cards', async () => {
    render(<ReportsPage />);
    await waitFor(() => {
      expect(screen.getByText('Utilization Reports')).toBeInTheDocument();
      expect(screen.getByText('Case Metrics')).toBeInTheDocument();
      expect(screen.getByText('Provider Performance')).toBeInTheDocument();
      expect(screen.getByText('Account Summaries')).toBeInTheDocument();
    });
  });

  it('renders action buttons', async () => {
    render(<ReportsPage />);
    await waitFor(() => {
      expect(screen.getByText('Schedule Report')).toBeInTheDocument();
      expect(screen.getByText('Generate Report')).toBeInTheDocument();
    });
  });

  it('calls reportsService.getDashboard on mount', async () => {
    const { reportsService } = jest.requireMock('@/lib/services');

    render(<ReportsPage />);

    await waitFor(() => {
      expect(reportsService.getDashboard).toHaveBeenCalled();
    });
  });
});
