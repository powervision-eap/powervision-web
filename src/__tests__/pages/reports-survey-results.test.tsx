/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import SurveyResultsPage from '@/app/(dashboard)/dashboard/reports/survey-results/page';

jest.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/reports/survey-results',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  surveysService: {
    getResults: jest.fn().mockResolvedValue({
      data: {
        data: {
          totalSurveys: 10,
          completedSurveys: 8,
          averageRating: 4.2,
          ratingDistribution: [],
          byProvider: [],
        },
      },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('SurveyResultsPage', () => {
  it('renders loading state initially', () => {
    render(<SurveyResultsPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<SurveyResultsPage />);
    await waitFor(() => {
      expect(screen.getByText('Survey Results')).toBeInTheDocument();
    });
  });

  it('calls surveysService.getResults on mount', async () => {
    const { surveysService } = jest.requireMock('@/lib/services');

    render(<SurveyResultsPage />);

    await waitFor(() => {
      expect(surveysService.getResults).toHaveBeenCalled();
    });
  });
});
