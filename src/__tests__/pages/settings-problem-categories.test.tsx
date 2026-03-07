/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ProblemCategoriesPage from '@/app/(dashboard)/dashboard/settings/problem-categories/page';

jest.mock('@/lib/services', () => ({
  problemCategoriesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
  categorySetsService: {
    list: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('ProblemCategoriesPage', () => {
  it('renders loading state initially', () => {
    render(<ProblemCategoriesPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      // h1 heading (may also appear in breadcrumb)
      const headings = screen.getAllByText('Problem Categories');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  it('renders add button after loading', async () => {
    render(<ProblemCategoriesPage />);
    await waitFor(() => {
      expect(screen.getByText(/add category/i)).toBeInTheDocument();
    });
  });
});
