/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import BulkUploadPage from '@/app/(dashboard)/dashboard/employees/bulk-upload/page';

// ── Shared mock state ──────────────────────────────────────────────────────────
const mockPush = jest.fn();
const mockAddToast = jest.fn();
let mockSearchParamsGet: jest.Mock;

// Stable references — prevents useEffect dependency loops in tests
const mockRouter = { push: mockPush };
const mockToastStore = { addToast: mockAddToast };

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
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
    getById: jest.fn(),
    list: jest.fn(),
  },
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { post: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => mockToastStore,
}));

jest.mock('@/hooks/usePermission', () => ({
  useModulePermissions: () => ({
    canCreate: true,
    canRead: true,
    canUpdate: true,
    canDelete: true,
  }),
}));

// next/link stub
jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement('a', { href }, children);
  MockLink.displayName = 'MockLink';
  return MockLink;
});

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
const mockServices: {
  accountsService: { getById: jest.Mock };
  employeesService: { importEmployees: jest.Mock };
} = jest.requireMock('@/lib/services');

const mockAccount = { id: 'acc-1', name: 'Acme Corp', companyCode: 'ACME01' };
const mockAccountNoCode = { id: 'acc-2', name: 'Globex Inc', companyCode: null };

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('BulkUploadPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: accountId=acc-1 present in query params
    mockSearchParamsGet = jest.fn((key: string) => (key === 'accountId' ? 'acc-1' : null));
    mockServices.accountsService.getById.mockResolvedValue({ data: { data: mockAccount } });
  });

  it('redirects to /dashboard/accounts when no accountId param', async () => {
    mockSearchParamsGet = jest.fn().mockReturnValue(null);

    render(<BulkUploadPage />);

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard/accounts'));
  });

  it('redirects with error toast when account not found', async () => {
    mockServices.accountsService.getById.mockRejectedValue(new Error('Not found'));

    render(<BulkUploadPage />);

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Account not found' }),
      ),
    );
    expect(mockPush).toHaveBeenCalledWith('/dashboard/accounts');
  });

  it('renders page title and instructions', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Bulk Upload Employees')).toBeInTheDocument());
    expect(screen.getByText('Upload Instructions')).toBeInTheDocument();
    expect(screen.getByText('CSV Columns')).toBeInTheDocument();
    expect(screen.getByText('Upload File')).toBeInTheDocument();
  });

  it('shows account name in breadcrumbs and description', async () => {
    render(<BulkUploadPage />);

    await waitFor(() =>
      expect(screen.getByText('Import employees for Acme Corp')).toBeInTheDocument(),
    );
    // Breadcrumb link back to the account
    const accountLink = screen.getByRole('link', { name: 'Acme Corp' });
    expect(accountLink).toHaveAttribute('href', '/dashboard/accounts/acc-1');
  });

  it('shows account info with company code', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());
    expect(screen.getByText(/will be auto-assigned/i)).toBeInTheDocument();
  });

  it('shows no-code message for account without company code', async () => {
    mockSearchParamsGet = jest.fn((key: string) => (key === 'accountId' ? 'acc-2' : null));
    mockServices.accountsService.getById.mockResolvedValue({ data: { data: mockAccountNoCode } });

    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText(/no company code/i)).toBeInTheDocument());
  });

  it('shows required badges on the 4 required fields', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const badges = screen.getAllByText('Required');
    expect(badges).toHaveLength(4);
  });

  it('shows all 15 CSV column fields in the columns card', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    // Count the code elements inside the CSV Columns card
    const columnsCard = screen.getByText('CSV Columns').closest('[class*="rounded"]')!;
    const codeElements = columnsCard.querySelectorAll('code');
    expect(codeElements).toHaveLength(15);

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
      'terminated_date',
    ]);
  });

  it('renders download template button', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Download CSV Template')).toBeInTheDocument());
  });

  it('upload button is disabled when no file selected', async () => {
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

  it('calls importEmployees and redirects on successful upload', async () => {
    mockServices.employeesService.importEmployees.mockResolvedValue({
      data: { data: { id: 'job-uuid' } },
    });

    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());

    // Select file
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(
      ['first_name,last_name,email,hire_date\nJohn,Doe,j@x.com,2024-01-01'],
      'test.csv',
      { type: 'text/csv' },
    );
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Click upload
    const uploadBtn = screen.getByRole('button', { name: /upload & import/i });
    fireEvent.click(uploadBtn);

    await waitFor(() =>
      expect(mockServices.employeesService.importEmployees).toHaveBeenCalledWith(file, 'acc-1'),
    );
    expect(mockAddToast).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'success', title: 'Upload started' }),
    );
    expect(mockPush).toHaveBeenCalledWith('/dashboard/employees/upload-results?jobId=job-uuid');
  });

  it('shows error toast on upload failure', async () => {
    mockServices.employeesService.importEmployees.mockRejectedValue(new Error('Server error'));

    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('Acme Corp (ACME01)')).toBeInTheDocument());

    // Select file
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['data'], 'test.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Click upload
    fireEvent.click(screen.getByRole('button', { name: /upload & import/i }));

    await waitFor(() =>
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error', title: 'Upload failed' }),
      ),
    );
  });

  it('has cancel link back to account detail page', async () => {
    render(<BulkUploadPage />);

    await waitFor(() => expect(screen.getByText('first_name')).toBeInTheDocument());

    const cancelLink = screen.getByRole('link', { name: /cancel/i });
    expect(cancelLink).toHaveAttribute('href', '/dashboard/accounts/acc-1');
  });
});
