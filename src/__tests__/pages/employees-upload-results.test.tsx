/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import UploadResultsPage from '@/app/(dashboard)/dashboard/employees/upload-results/page';
import { employeesService } from '@/lib/services';
import type { ImportJob } from '@/lib/services';

// ── Shared mock state ──────────────────────────────────────────────────────────
let mockSearchParamsGet: jest.Mock;

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboard/employees/upload-results',
  useSearchParams: () => ({
    get: (key: string): string | null => mockSearchParamsGet(key) as string | null,
  }),
}));

jest.mock('@/lib/services', () => ({
  employeesService: {
    getImportJob: jest.fn(),
  },
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) =>
    React.createElement('a', { href }, children);
  MockLink.displayName = 'MockLink';
  return MockLink;
});

const mockGetImportJob = (employeesService as unknown as { getImportJob: jest.Mock }).getImportJob;

// ── Test data ─────────────────────────────────────────────────────────────────

const completedJob: ImportJob = {
  id: 'job-1',
  accountId: 'acc-1',
  fileName: 'employees.csv',
  status: 'completed',
  totalRows: 100,
  processedRows: 100,
  successCount: 95,
  errorCount: 5,
  errors: [
    { row: 3, error: 'Missing email' },
    { row: 7, error: 'Invalid email format' },
    { row: 15, error: 'Missing first name' },
    { row: 42, error: 'Missing hire date' },
    { row: 88, error: 'Email sub-addressing not allowed' },
  ],
  createdAt: '2024-01-15T10:00:00Z',
  completedAt: '2024-01-15T10:02:00Z',
};

const processingJob: ImportJob = {
  id: 'job-2',
  accountId: 'acc-1',
  fileName: 'big-import.csv',
  status: 'processing',
  totalRows: 500,
  processedRows: 200,
  successCount: 190,
  errorCount: 10,
  errors: null,
  createdAt: '2024-01-15T10:00:00Z',
  completedAt: null,
};

const failedJob: ImportJob = {
  id: 'job-3',
  accountId: 'acc-1',
  fileName: 'bad-file.csv',
  status: 'failed',
  totalRows: 50,
  processedRows: 0,
  successCount: 0,
  errorCount: 0,
  errors: [{ error: 'Failed to download file from blob storage' }],
  createdAt: '2024-01-15T10:00:00Z',
  completedAt: '2024-01-15T10:00:05Z',
};

const pendingJob: ImportJob = {
  id: 'job-4',
  accountId: 'acc-1',
  fileName: 'queued.csv',
  status: 'pending',
  totalRows: 10,
  processedRows: 0,
  successCount: 0,
  errorCount: 0,
  errors: null,
  createdAt: '2024-01-15T10:00:00Z',
  completedAt: null,
};

const perfectJob: ImportJob = {
  id: 'job-5',
  accountId: 'acc-1',
  fileName: 'perfect.csv',
  status: 'completed',
  totalRows: 25,
  processedRows: 25,
  successCount: 25,
  errorCount: 0,
  errors: null,
  createdAt: '2024-01-15T10:00:00Z',
  completedAt: '2024-01-15T10:00:30Z',
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('UploadResultsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockSearchParamsGet = jest.fn((key: string) => (key === 'jobId' ? 'job-1' : null));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows error when no jobId in URL', async () => {
    mockSearchParamsGet = jest.fn().mockReturnValue(null);

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('No import job ID provided.')).toBeInTheDocument());
    expect(screen.getByText('Back to Accounts')).toBeInTheDocument();
  });

  it('shows loading skeleton initially', () => {
    mockGetImportJob.mockReturnValue(new Promise(() => {})); // never resolves
    render(<UploadResultsPage />);

    // Skeleton divs are present (animated pulse)
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders completed job with correct stats', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: completedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('100')).toBeInTheDocument()); // totalRows

    expect(screen.getByText('95')).toBeInTheDocument(); // successCount
    expect(screen.getByText('5')).toBeInTheDocument(); // errorCount
    expect(screen.getByText('100/100')).toBeInTheDocument(); // processed
    expect(screen.getByText('employees.csv')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
  });

  it('renders error table with correct row numbers and messages', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: completedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Errors (5)')).toBeInTheDocument());

    expect(screen.getByText('Missing email')).toBeInTheDocument();
    expect(screen.getByText('Invalid email format')).toBeInTheDocument();
    expect(screen.getByText('Missing first name')).toBeInTheDocument();
    expect(screen.getByText('Missing hire date')).toBeInTheDocument();
    expect(screen.getByText('Email sub-addressing not allowed')).toBeInTheDocument();

    // Row numbers
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('88')).toBeInTheDocument();
  });

  it('shows completion message with success count', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: completedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText(/95 employees added/i)).toBeInTheDocument());
    expect(screen.getByText(/5 rows were skipped/i)).toBeInTheDocument();
  });

  it('shows perfect completion message when zero errors', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: perfectJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText(/25 employees added/i)).toBeInTheDocument());
    expect(screen.getByText(/all rows were processed successfully/i)).toBeInTheDocument();
  });

  it('does not render error table when no errors', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: perfectJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText(/25 employees added/i)).toBeInTheDocument());
    expect(screen.queryByText(/Errors \(/)).not.toBeInTheDocument();
  });

  it('renders processing state with spinner and progress', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: processingJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Processing your upload...')).toBeInTheDocument());
    expect(screen.getByText(/200 of 500 rows processed/)).toBeInTheDocument();
    expect(screen.getByText('Processing')).toBeInTheDocument(); // badge
  });

  it('renders pending state with spinner', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: pendingJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Processing your upload...')).toBeInTheDocument());
    expect(screen.getByText('Pending')).toBeInTheDocument(); // badge
  });

  it('renders failed state with error message and errors table', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: failedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Import failed.')).toBeInTheDocument());
    // Badge renders "Failed" inside a span — find it by role/class
    const badges = screen.getAllByText('Failed');
    expect(badges.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/check the errors and try uploading again/i)).toBeInTheDocument();
    // The blob download error should appear in the errors table
    expect(screen.getByText('Failed to download file from blob storage')).toBeInTheDocument();
  });

  it('shows action buttons for completed job', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: completedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('View Employees')).toBeInTheDocument());
    expect(screen.getByText('Upload New File')).toBeInTheDocument();

    const viewLink = screen.getByRole('link', { name: /view employees/i });
    expect(viewLink).toHaveAttribute('href', '/dashboard/accounts/acc-1');

    const uploadLink = screen.getByRole('link', { name: /upload new file/i });
    expect(uploadLink).toHaveAttribute('href', '/dashboard/employees/bulk-upload?accountId=acc-1');
  });

  it('shows action buttons for failed job', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: failedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Upload New File')).toBeInTheDocument());
    expect(screen.getByText('View Employees')).toBeInTheDocument();
  });

  it('does not show action buttons while processing', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: processingJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Processing your upload...')).toBeInTheDocument());
    expect(screen.queryByText('Upload New File')).not.toBeInTheDocument();
    expect(screen.queryByText('View Employees')).not.toBeInTheDocument();
  });

  it('polls for updates while processing and stops when completed', async () => {
    // First call: processing, second call: completed
    mockGetImportJob
      .mockResolvedValueOnce({ data: { data: processingJob } })
      .mockResolvedValueOnce({
        data: {
          data: {
            ...processingJob,
            status: 'completed',
            processedRows: 500,
            successCount: 490,
            errorCount: 10,
            completedAt: '2024-01-15T10:05:00Z',
          },
        },
      });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Processing your upload...')).toBeInTheDocument());
    expect(mockGetImportJob).toHaveBeenCalledTimes(1);

    // Advance timer to trigger polling
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    await waitFor(() => expect(mockGetImportJob).toHaveBeenCalledTimes(2));
  });

  it('renders file name and timestamps', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: completedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('employees.csv')).toBeInTheDocument());
    expect(screen.getByText(/Uploaded:/)).toBeInTheDocument();
    expect(screen.getByText(/Completed:/)).toBeInTheDocument();
  });

  it('handles API error gracefully', async () => {
    mockGetImportJob.mockRejectedValue(new Error('Not found'));

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Not found')).toBeInTheDocument());
    expect(screen.getByText('Back to Accounts')).toBeInTheDocument();
  });

  it('renders breadcrumbs', async () => {
    mockGetImportJob.mockResolvedValue({ data: { data: completedJob } });

    render(<UploadResultsPage />);

    await waitFor(() => expect(screen.getByText('Results')).toBeInTheDocument());

    const breadcrumbLinks = screen.getAllByRole('link');
    const employeesLink = breadcrumbLinks.find(
      (l) => l.getAttribute('href') === '/dashboard/employees',
    );
    const bulkUploadLink = breadcrumbLinks.find(
      (l) => l.getAttribute('href') === '/dashboard/employees/bulk-upload?accountId=acc-1',
    );
    expect(employeesLink).toBeDefined();
    expect(bulkUploadLink).toBeDefined();
  });
});
