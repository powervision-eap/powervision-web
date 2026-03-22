/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import EmployeeExportPage from '@/app/(dashboard)/dashboard/employees/export/page';
import { employeesService, accountsService } from '@/lib/services';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/services', () => ({
  employeesService: {
    exportEmployees: jest.fn(),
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

// next/link needs a mock since we're not in a full router context
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement('a', { href }, children);
  MockLink.displayName = 'MockLink';
  return MockLink;
});

const mockExportEmployees = (employeesService as unknown as { exportEmployees: jest.Mock })
  .exportEmployees;
const mockAccountsList = (accountsService as unknown as { list: jest.Mock }).list;

const mockAccounts = [
  { id: 'acc-1', name: 'Acme Corp' },
  { id: 'acc-2', name: 'Globex Inc' },
];

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('EmployeeExportPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders account dropdown after list fetch', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp')).toBeInTheDocument());
    expect(screen.getByText('Globex Inc')).toBeInTheDocument();
  });

  it('renders 12 field checkboxes', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: [] } });

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('First Name')).toBeInTheDocument());

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(12);
  });

  it('has 6 checkboxes selected by default (DEFAULT_FIELDS)', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: [] } });

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('First Name')).toBeInTheDocument());

    const checkedBoxes = screen
      .getAllByRole('checkbox')
      .filter((c) => (c as HTMLInputElement).checked);
    expect(checkedBoxes).toHaveLength(6);
  });

  it('renders CSV and XLSX format radio buttons', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: [] } });

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('CSV')).toBeInTheDocument());

    const radioButtons = screen.getAllByRole('radio');
    expect(radioButtons).toHaveLength(2);

    // CSV should be selected by default
    const csvRadio = radioButtons.find((r) => (r as HTMLInputElement).value === 'csv');
    expect(csvRadio).toBeDefined();
    expect((csvRadio as HTMLInputElement).checked).toBe(true);
  });

  it('clicking "Select All" selects all 12 fields', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: [] } });

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('First Name')).toBeInTheDocument());

    const selectAllBtn = screen.getByRole('button', { name: /select all/i });
    fireEvent.click(selectAllBtn);

    const checkboxes = screen.getAllByRole('checkbox');
    const checkedBoxes = checkboxes.filter((c) => (c as HTMLInputElement).checked);
    expect(checkedBoxes).toHaveLength(12);
  });

  it('export button is present', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: [] } });

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('First Name')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /export as csv/i })).toBeInTheDocument();
  });

  it('export button calls exportEmployees on click', async () => {
    mockAccountsList.mockResolvedValue({ data: { data: [] } });
    mockExportEmployees.mockResolvedValue({ data: 'csv-content' });

    // Mock URL.createObjectURL and URL.revokeObjectURL
    const mockCreateObjectURL = jest.fn().mockReturnValue('blob:url');
    const mockRevokeObjectURL = jest.fn();
    global.URL.createObjectURL = mockCreateObjectURL;
    global.URL.revokeObjectURL = mockRevokeObjectURL;

    render(<EmployeeExportPage />);

    await waitFor(() => expect(screen.getByText('First Name')).toBeInTheDocument());

    const exportBtn = screen.getByRole('button', { name: /export as csv/i });
    fireEvent.click(exportBtn);

    await waitFor(() => expect(mockExportEmployees).toHaveBeenCalledTimes(1));
    expect(mockExportEmployees).toHaveBeenCalledWith(expect.objectContaining({ format: 'csv' }));
  });
});
