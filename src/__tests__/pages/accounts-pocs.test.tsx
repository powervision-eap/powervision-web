/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import PocsPage from '@/app/(dashboard)/dashboard/accounts/[id]/pocs/page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  usePathname: () => '/dashboard/accounts/acc-1/pocs',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acc-1', name: 'Acme Corp' } },
    }),
    getPocs: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('PocsPage', () => {
  it('renders loading state initially', () => {
    render(<PocsPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<PocsPage />);
    await waitFor(() => {
      expect(screen.getByText('Points of Contact')).toBeInTheDocument();
    });
  });

  it('calls accountsService.getPocs on mount', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');

    render(<PocsPage />);

    await waitFor(() => {
      expect(accountsService.getPocs).toHaveBeenCalledWith('acc-1');
    });
  });

  it('shows Add POC button when account is loaded', async () => {
    render(<PocsPage />);
    await waitFor(() => {
      expect(screen.getByText(/Add POC/i)).toBeInTheDocument();
    });
  });
});
