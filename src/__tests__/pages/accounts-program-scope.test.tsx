/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ProgramScopePage from '@/app/(dashboard)/dashboard/accounts/[id]/program-scope/page';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  usePathname: () => '/dashboard/accounts/acc-1/program-scope',
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acc-1', name: 'Acme Corp' } },
    }),
    getContracts: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getScopes: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('ProgramScopePage', () => {
  it('renders loading state initially', () => {
    render(<ProgramScopePage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header after loading', async () => {
    render(<ProgramScopePage />);
    await waitFor(() => {
      // 'Program Scope' appears in both the h1 and breadcrumb
      expect(screen.getAllByText('Program Scope').length).toBeGreaterThan(0);
    });
  });

  it('calls accountsService.getById and getContracts on mount', async () => {
    const { accountsService } = jest.requireMock('@/lib/services');

    render(<ProgramScopePage />);

    await waitFor(() => {
      expect(accountsService.getById).toHaveBeenCalledWith('acc-1');
      expect(accountsService.getContracts).toHaveBeenCalledWith('acc-1');
    });
  });
});
