/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import HeadcountPage from '@/app/(dashboard)/dashboard/accounts/[id]/headcount/page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  usePathname: () => '/dashboard/accounts/acc-1/headcount',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acc-1', name: 'Acme Corp' } },
    }),
    getContracts: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getHeadcount: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getContractHeadcount: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  employeesService: {
    getCountsByAccount: jest.fn().mockResolvedValue({
      data: { data: { active: 0, inactive: 0, separated: 0 } },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('HeadcountPage', () => {
  it('renders loading state initially', () => {
    render(<HeadcountPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<HeadcountPage />);
    await waitFor(() => {
      expect(screen.getByText('Headcount History')).toBeInTheDocument();
    });
  });

  it('calls accountsService.getHeadcount on mount', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');

    render(<HeadcountPage />);

    await waitFor(() => {
      expect(accountsService.getHeadcount).toHaveBeenCalledWith('acc-1');
    });
  });
});
