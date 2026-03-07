/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ServiceCodesPage from '@/app/(dashboard)/dashboard/settings/service-codes/page';

jest.mock('@/lib/services', () => ({
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('ServiceCodesPage', () => {
  it('renders loading state initially', () => {
    render(<ServiceCodesPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      // h1 heading (may also appear in breadcrumb)
      const headings = screen.getAllByText('Service Codes');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  it('renders add button after loading', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      expect(screen.getByText(/add service code/i)).toBeInTheDocument();
    });
  });

  it('renders empty table after loading', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      expect(screen.getByText(/no service codes found/i)).toBeInTheDocument();
    });
  });
});
