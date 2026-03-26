/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import BulkUploadPage from '@/app/(dashboard)/dashboard/employees/bulk-upload/page';
import { employeesService, accountsService } from '@/lib/services';

// ── Shared mock state ──────────────────────────────────────────────────────────
const mockPush = jest.fn();
const mockAddToast = jest.fn();
let mockSearchParamsGet: jest.Mock;

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => '/dashboard/employees/bulk-upload',
  useSearchParams: () => ({
    get: (key: string): string | null => mockSearchParamsGet(key) as string | null,
  }),
}));

jest.mock('@/lib/services', () => ({
  employeesService: {
    importEmployees: jest.fn(),
  },
  accountsService: {
    list: jest.fn(),
  },
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { post: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

// next/link stub
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement('a', { href }, children);
  MockLink.displayName = 'MockLink';
  return MockLink;
});

const mockAccountsList = (accountsService as unknown as { list: jest.Mock }).list;
const mockImportEmployees = (employeesService as unknown as { importEmployees: jest.Mock })
  .importEmployees;

const mockAccounts = [
  { id: 'acc-1', name: 'Acme Corp', companyCode: 'ACME01' },
  { id: 'acc-2', name: 'Globex Inc', companyCode: null },
];

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('BulkUploadPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParamsGet = jest.fn().mockReturnValue(null);
    mockAccountsList.mockResolvedValue({ data: { data: mockAccounts } });
  });

  it('renders page title and instructions', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Bulk Upload Employees')).toBeInTheDocument());
    expect(screen.getByText('Upload Instructions')).toBeInTheDocument();
    expect(screen.getByText('CSV Columns')).toBeInTheDocument();
    expect(screen.getByText('Upload File')).toBeInTheDocument();
  });

  it('renders account dropdown with company codes', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());
    expect(screen.getByText('Globex Inc')).toBeInTheDocument();
  });

  it('shows required badges on the 4 required fields', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const badges = screen.getAllByText('Required');
    expect(badges).toHaveLength(4);
  });

  it('shows all 14 CSV column fields in the columns card', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    // Count the code elements inside the CSV Columns card
    const columnsCard = screen.getByText('CSV Columns').closest('[class*="rounded"]')!;
    const codeElements = columnsCard.querySelectorAll('code');
    expect(codeElements).toHaveLength(14);

    const fieldNames = Array.from(codeElements).map((el) => el.textContent);
    expect(fieldNames).toEqual([
      'first_name',
      'last_name',
      'email',
      'hire_date',
      'employee_id',
      'phone',
      'department',
      'job_title',
      'work_location',
      'division',
      'business_unit',
      'entity',
      'status',
      'separation_date',
    ]);
  });

  it('renders download template button', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Download CSV Template')).toBeInTheDocument());
  });

  it('upload button is disabled when no file or account selected', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Upload & Import')).toBeInTheDocument());

    const uploadBtn = screen.getByRole('button', { name: /upload & import/i });
    expect(uploadBtn).toBeDisabled();
  });

  it('shows file name after selecting a CSV file', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['first_name,last_name\nJohn,Doe'], 'employees.csv', {
      type: 'text/csv',
    });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('employees.csv')).toBeInTheDocument());
  });

  it('shows remove file button after file selection', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['data'], 'test.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /remove file/i })).toBeInTheDocument(),
    );
  });

  it('clicking remove file clears selection', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['data'], 'test.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByText('test.csv')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /remove file/i }));
    expect(screen.queryByText('test.csv')).not.toBeInTheDocument();
  });

  it('shows company code auto-assign message when account with code is selected', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());

    // Select account with company code — use the labeled select
    const select = screen.getByLabelText(/target account/i);
    fireEvent.change(select, { target: { value: 'acc-1' } });

    await waitFor(() => expect(screen.getByText(/will be auto-assigned/i)).toBeInTheDocument());
  });

  it('shows no-code message when account without code is selected', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Globex Inc')).toBeInTheDocument());

    const select = screen.getByLabelText(/target account/i);
    fireEvent.change(select, { target: { value: 'acc-2' } });

    await waitFor(() => expect(screen.getByText(/no company code/i)).toBeInTheDocument());
  });

  it('pre-selects account from ?accountId query param', async () => {
    mockSearchParamsGet = jest.fn((key: string) => (key === 'accountId' ? 'acc-1' : null));

    render(<BulkUploadPage />);

    await waitFor(() => {
      const select = screen.getByLabelText(/target account/i) as HTMLSelectElement;
      expect(select.value).toBe('acc-1');
    });
  });

  it('calls importEmployees and redirects on successful upload', async () => {
    mockImportEmployees.mockResolvedValue({
      data: { data: { id: 'job-uuid' } },
    });

    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());

    // Select file
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(
      ['first_name,last_name,email,hire_date\nJohn,Doe,j@x.com,2024-01-01'],
      'test.csv',
      {
        type: 'text/csv',
      },
    );
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Select account
    const select = screen.getByLabelText(/target account/i);
    fireEvent.change(select, { target: { value: 'acc-1' } });

    // Click upload
    const uploadBtn = screen.getByRole('button', { name: /upload & import/i });
    fireEvent.click(uploadBtn);

    await waitFor(() => expect(mockImportEmployees).toHaveBeenCalledWith(file, 'acc-1'));
    expect(mockAddToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'success', title: 'Upload started' }),
    );
    expect(mockPush).toHaveBeenCalledWith('/dashboard/employees/upload-results?jobId=job-uuid');
  });

  it('shows error toast on upload failure', async () => {
    mockImportEmployees.mockRejectedValue(new Error('Server error'));

    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());

    // Select file
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['data'], 'test.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Select account
    const select = screen.getByLabelText(/target account/i);
    fireEvent.change(select, { target: { value: 'acc-1' } });

    // Click upload
    fireEvent.click(screen.getByRole('button', { name: /upload & import/i }));

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Upload failed' }),
      ),
    );
  });

  it('has cancel link back to employees', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const cancelLink = screen.getByRole('link', { name: /cancel/i });
    expect(cancelLink).toHaveAttribute('href', '/dashboard/employees');
  });
});
