/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import SurveysPage from '@/app/(dashboard)/dashboard/reports/surveys/page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/reports/surveys',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  surveysService: {
    getPending: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('SurveysPage', () => {
  it('renders loading state initially', () => {
    render(<SurveysPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<SurveysPage />);
    await waitFor(() => {
      // 'Surveys' appears in both the h1 and the breadcrumb span
      expect(screen.getAllByText('Surveys').length).toBeGreaterThan(0);
    });
  });

  it('calls surveysService.getPending on mount', async () => {
    const { surveysService } = jest.requireMock('@/lib/services');

    render(<SurveysPage />);

    await waitFor(() => {
      expect(surveysService.getPending).toHaveBeenCalled();
    });
  });
});
