/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import EditEmployeePage from '@/app/(dashboard)/dashboard/employees/[id]/edit/page';
import { employeesService, accountsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'emp-uuid' }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/dashboard/employees/emp-uuid/edit',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  employeesService: {
    getById: jest.fn(),
    update: jest.fn(),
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

const mockGetById = (employeesService as unknown as { getById: jest.Mock }).getById;
const mockUpdate = (employeesService as unknown as { update: jest.Mock }).update;
const mockAccountsList = (accountsService as unknown as { list: jest.Mock }).list;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockEmployee = {
  id: 'emp-uuid',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: null,
  employeeNumber: 'EMP001',
  accountId: 'acc-uuid',
  department: 'Engineering',
  position: 'Software Engineer',
  gender: null,
  dateOfBirth: null,
  officeLocation: null,
};

const mockAccounts = [
  { id: 'acc-uuid', name: 'Acme Corp' },
  { id: 'acc-uuid-2', name: 'Globex Inc' },
];

const makeEmpSuccess = () => ({ data: { data: mockEmployee } });
const makeAccSuccess = () => ({ data: { data: mockAccounts } });

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('EditEmployeePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdate.mockResolvedValue({ data: { data: mockEmployee } });
  });

  it('renders loading skeleton while data fetches', () => {
    mockGetById.mockReturnValue(new Promise(() => {}));
    mockAccountsList.mockReturnValue(new Promise(() => {}));

    render(<EditEmployeePage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders form fields after data loads', async () => {
    mockGetById.mockResolvedValue(makeEmpSuccess());
    mockAccountsList.mockResolvedValue(makeAccSuccess());

    render(<EditEmployeePage />);

    await waitFor(() => expect(screen.getByText('Edit Employee')).toBeInTheDocument());
    expect(screen.getByText('Personal Information')).toBeInTheDocument();
    expect(screen.getByText('Employment Information')).toBeInTheDocument();
  });

  it('populates form with employee data after fetch', async () => {
    mockGetById.mockResolvedValue(makeEmpSuccess());
    mockAccountsList.mockResolvedValue(makeAccSuccess());

    render(<EditEmployeePage />);

    await waitFor(() => expect(screen.getByText('Edit Employee')).toBeInTheDocument());

    // First Name input should be filled
    const firstNameInput = screen.getByDisplayValue('John');
    expect(firstNameInput).toBeInTheDocument();

    // Last Name input should be filled
    const lastNameInput = screen.getByDisplayValue('Doe');
    expect(lastNameInput).toBeInTheDocument();

    // Email input should be filled
    const emailInput = screen.getByDisplayValue('john.doe@example.com');
    expect(emailInput).toBeInTheDocument();
  });

  it('renders accounts dropdown after list fetch', async () => {
    mockGetById.mockResolvedValue(makeEmpSuccess());
    mockAccountsList.mockResolvedValue(makeAccSuccess());

    render(<EditEmployeePage />);

    await waitFor(() => expect(screen.getByText('Edit Employee')).toBeInTheDocument());

    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Globex Inc')).toBeInTheDocument();
  });

  it('renders error state with message when fetch fails', async () => {
    mockGetById.mockRejectedValue(new Error('Network error'));
    mockAccountsList.mockResolvedValue(makeAccSuccess());
    (getErrorMessage as jest.Mock).mockReturnValue('Network error');

    render(<EditEmployeePage />);

    await waitFor(() => expect(screen.getByText('Network error')).toBeInTheDocument());
  });
});
