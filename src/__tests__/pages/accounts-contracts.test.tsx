/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ContractsPage from '@/app/(dashboard)/dashboard/accounts/[id]/contracts/page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  usePathname: () => '/dashboard/accounts/acc-1/contracts',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acc-1', name: 'Acme Corp', isActive: true } },
    }),
    getContracts: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getHeadcount: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('ContractsPage', () => {
  it('renders loading state initially', () => {
    render(<ContractsPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<ContractsPage />);
    await waitFor(() => {
      // 'Contracts' appears in both the h1 and breadcrumb
      expect(screen.getAllByText('Contracts').length).toBeGreaterThan(0);
    });
  });

  it('calls accountsService.getContracts on mount', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');

    render(<ContractsPage />);

    await waitFor(() => {
      expect(accountsService.getContracts).toHaveBeenCalledWith('acc-1');
    });
  });

  it('calls accountsService.getById on mount', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');

    render(<ContractsPage />);

    await waitFor(() => {
      expect(accountsService.getById).toHaveBeenCalledWith('acc-1');
    });
  });
});
