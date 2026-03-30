/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import UserSummaryReportPage from '@/app/(dashboard)/dashboard/reports/user-summary/page';

jest.mock('@/lib/services', () => ({
  reportsService: {
    getUserSummary: jest.fn().mockResolvedValue({
      data: { data: { totalEmployees: 10, activeEmployees: 8, inactiveEmployees: 2 } },
    }),
  },
}));

describe('UserSummaryReportPage', () => {
  it('renders loading state initially', () => {
    render(<UserSummaryReportPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<UserSummaryReportPage />);
    await waitFor(() => {
      expect(screen.getByText('User Summary Report')).toBeInTheDocument();
    });
  });

  it('renders stat cards after loading', async () => {
    render(<UserSummaryReportPage />);
    await waitFor(() => {
      expect(screen.getByText('Total Employees')).toBeInTheDocument();
      expect(screen.getByText('Active Employees')).toBeInTheDocument();
      expect(screen.getByText('Inactive Employees')).toBeInTheDocument();
    });
  });
});
