/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ProviderAssignmentsPage from '@/app/(dashboard)/dashboard/providers/[id]/assignments/page';
import { providersService, accountsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'prov-uuid' }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/dashboard/providers/prov-uuid/assignments',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  providersService: {
    getById: jest.fn(),
    getServiceAssignments: jest.fn(),
    createServiceAssignment: jest.fn(),
    deleteServiceAssignment: jest.fn(),
  },
  accountsService: {
    list: jest.fn(),
  },
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn(), error: jest.fn(), success: jest.fn() }),
}));

const mockGetById = (providersService as unknown as { getById: jest.Mock }).getById;
const mockGetServiceAssignments = (
  providersService as unknown as { getServiceAssignments: jest.Mock }
).getServiceAssignments;
const mockCreateServiceAssignment = (
  providersService as unknown as { createServiceAssignment: jest.Mock }
).createServiceAssignment;
const mockDeleteServiceAssignment = (
  providersService as unknown as { deleteServiceAssignment: jest.Mock }
).deleteServiceAssignment;
const mockAccountsList = (accountsService as unknown as { list: jest.Mock }).list;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockProvider = {
  id: 'prov-uuid',
  firstName: 'Dr. Jane',
  lastName: 'Smith',
  email: 'jane.smith@example.com',
  isActive: true,
};

const mockAccounts = [
  { id: 'acc-1', name: 'Acme Corp' },
  { id: 'acc-2', name: 'Globex Inc' },
];

const mockAssignments = [
  {
    id: 'assign-1',
    providerId: 'prov-uuid',
    accountId: 'acc-1',
    serviceCodeId: null,
    isPrimary: true,
    startDate: '2026-01-01',
    endDate: null,
    isActive: true,
  },
  {
    id: 'assign-2',
    providerId: 'prov-uuid',
    accountId: 'acc-2',
    serviceCodeId: null,
    isPrimary: false,
    startDate: '2026-02-01',
    endDate: '2027-01-31',
    isActive: true,
  },
];

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ProviderAssignmentsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateServiceAssignment.mockResolvedValue({ data: { data: {} } });
    mockDeleteServiceAssignment.mockResolvedValue({ data: { data: {} } });
  });

  it('renders loading skeleton while data fetches', () => {
    mockGetById.mockReturnValue(new Promise(() => {}));
    mockGetServiceAssignments.mockReturnValue(new Promise(() => {}));
    mockAccountsList.mockReturnValue(new Promise(() => {}));

    render(<ProviderAssignmentsPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders provider name after fetch', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetServiceAssignments.mockResolvedValue({ data: { data: [] } });
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });

    render(<ProviderAssignmentsPage />);

    await waitFor(() => expect(screen.getByText('Service Assignments')).toBeInTheDocument());
    expect(screen.getAllByText(/Dr\. Jane Smith/).length).toBeGreaterThan(0);
  });

  it('renders assignments table rows after fetch', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetServiceAssignments.mockResolvedValue({ data: { data: mockAssignments } });
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });

    render(<ProviderAssignmentsPage />);

    await waitFor(() => expect(screen.getByText('Service Assignments')).toBeInTheDocument());

    // Account names from the accountMap lookup
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Globex Inc')).toBeInTheDocument();
  });

  it('shows checkbox quick-assign list for unassigned accounts', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetServiceAssignments.mockResolvedValue({ data: { data: [] } });
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });

    render(<ProviderAssignmentsPage />);

    await waitFor(() => expect(screen.getByText('Service Assignments')).toBeInTheDocument());

    // Both unassigned accounts appear as checkbox labels
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Globex Inc')).toBeInTheDocument();
    expect(screen.getByText(/Select All/i)).toBeInTheDocument();
  });

  it('selecting accounts enables the Assign button and calls createServiceAssignment', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetServiceAssignments.mockResolvedValue({ data: { data: [] } });
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });

    render(<ProviderAssignmentsPage />);

    await waitFor(() => expect(screen.getByText('Assign Accounts')).toBeInTheDocument());

    // No assign button initially (no selection)
    expect(screen.queryByRole('button', { name: /assign \d/i })).not.toBeInTheDocument();

    // Click checkbox for Acme Corp
    const checkboxes = screen.getAllByRole('checkbox');
    // First checkbox is Select All, next are accounts
    fireEvent.click(checkboxes[1]!);

    // Assign button should appear
    const assignBtn = await screen.findByRole('button', { name: /assign 1 account/i });
    fireEvent.click(assignBtn);

    await waitFor(() => expect(mockCreateServiceAssignment).toHaveBeenCalledTimes(1));
    expect(mockCreateServiceAssignment).toHaveBeenCalledWith(
      expect.objectContaining({ providerId: 'prov-uuid', accountId: 'acc-1' }),
    );
  });

  it('delete button calls deleteServiceAssignment', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetServiceAssignments.mockResolvedValue({ data: { data: mockAssignments } });
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });

    render(<ProviderAssignmentsPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp')).toBeInTheDocument());

    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    expect(removeButtons.length).toBeGreaterThan(0);
    fireEvent.click(removeButtons[0]!);

    await waitFor(() => expect(mockDeleteServiceAssignment).toHaveBeenCalledTimes(1));
    expect(mockDeleteServiceAssignment).toHaveBeenCalledWith('assign-1');
  });

  it('renders error state with Try Again button when fetch fails', async () => {
    mockGetById.mockRejectedValue(new Error('Network error'));
    mockGetServiceAssignments.mockRejectedValue(new Error('Network error'));
    mockAccountsList.mockRejectedValue(new Error('Network error'));
    (getErrorMessage as jest.Mock).mockReturnValue('Network error');

    render(<ProviderAssignmentsPage />);

    await waitFor(() => expect(screen.getByText('Network error')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
