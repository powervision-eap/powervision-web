'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { employeesService } from '@/lib/services';
import { accountsService, Account } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useModulePermissions } from '@/hooks/usePermission';
import { bulkUploadSchema } from '@/lib/validators';

const REQUIRED_FIELDS = [
  { field: 'first_name', required: true },
  { field: 'last_name', required: true },
  { field: 'email', required: true },
  { field: 'hire_date', required: true },
];

const OPTIONAL_FIELDS = [
  { field: 'employee_id', required: false },
  { field: 'phone', required: false },
  { field: 'department', required: false },
  { field: 'job_title', required: false },
  { field: 'work_location', required: false },
  { field: 'division', required: false },
  { field: 'business_unit', required: false },
  { field: 'entity', required: false },
  { field: 'status', required: false },
  { field: 'separation_date', required: false },
];

const ALL_FIELDS = [...REQUIRED_FIELDS, ...OPTIONAL_FIELDS];

export default function BulkUploadPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToast } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const { canCreate } = useModulePermissions('employee_bulk_upload');

  // Pre-select account if navigated from an account page
  const preselectedAccountId = searchParams.get('accountId') ?? '';

  useEffect(() => {
    let cancelled = false;
    const fetchAccounts = async () => {
      try {
        setIsLoadingAccounts(true);
        const response = await accountsService.list({ limit: 100 });
        if (!cancelled) {
          setAccounts(response.data.data);
          // Auto-select if preselected
          if (preselectedAccountId) {
            setSelectedAccountId(preselectedAccountId);
          }
        }
      } catch {
        // Silently fail — accounts dropdown will be empty
      } finally {
        if (!cancelled) {
          setIsLoadingAccounts(false);
        }
      }
    };
    void fetchAccounts();
    return () => {
      cancelled = true;
    };
  }, [preselectedAccountId]);

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.csv'))) {
      setFile(droppedFile);
    }
  };

  const handleUpload = async () => {
    if (!file || !selectedAccountId) return;

    // Zod guard — validates file and accountId before upload
    const parseResult = bulkUploadSchema.safeParse({ file, accountId: selectedAccountId });
    if (!parseResult.success) {
      addToast({
        type: 'error',
        title: 'Validation error',
        message: parseResult.error.errors[0]?.message ?? 'Please check your inputs.',
      });
      return;
    }

    setIsUploading(true);
    try {
      const response = await employeesService.importEmployees(file, selectedAccountId);
      const jobId = response.data.data.id;
      addToast({
        type: 'success',
        title: 'Upload started',
        message: 'Your file is being processed. Redirecting to results...',
      });
      router.push(`/dashboard/employees/upload-results?jobId=${jobId}`);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Upload failed',
        message: getErrorMessage(err),
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Bulk Upload Employees"
        description="Upload multiple employees via CSV file"
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: 'Bulk Upload' },
        ]}
      />

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-inside list-decimal space-y-2 text-secondary-700">
            <li>Download the CSV template below</li>
            <li>
              Fill in employee data — only <strong>first name</strong>, <strong>last name</strong>,{' '}
              <strong>email</strong>, and <strong>hire date</strong> are required
            </li>
            <li>Save the file as CSV (UTF-8)</li>
            <li>Select the target account — company code is auto-assigned from the account</li>
            <li>Upload the completed file — import runs automatically</li>
          </ol>
          <div className="mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const headers = ALL_FIELDS.map((f) => f.field).join(',');
                const blob = new Blob([headers + '\n'], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'employee-import-template.csv';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Download CSV Template
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Required Fields */}
      <Card>
        <CardHeader>
          <CardTitle>CSV Columns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {ALL_FIELDS.map((item) => (
              <div
                key={item.field}
                className="flex items-center gap-2 rounded-xl bg-secondary-50 p-2"
              >
                <code className="text-sm text-secondary-700">{item.field}</code>
                {item.required && (
                  <Badge variant="danger" size="sm">
                    Required
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-200',
              isDragging
                ? 'border-primary-500 bg-primary-50'
                : 'border-secondary-200 hover:border-secondary-300',
              file && 'border-success-500 bg-success-50',
            )}
          >
            {file ? (
              <div>
                <svg
                  className="mx-auto mb-4 h-12 w-12 text-success-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p className="font-medium text-secondary-900">{file.name}</p>
                <p className="mt-1 text-sm text-secondary-500">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
                <Button variant="ghost" size="sm" className="mt-4" onClick={() => setFile(null)}>
                  Remove File
                </Button>
              </div>
            ) : (
              <div>
                <svg
                  className="mx-auto mb-4 h-12 w-12 text-secondary-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <p className="font-medium text-secondary-900">Drag and drop your CSV file here</p>
                <p className="mt-1 text-sm text-secondary-500">or click to browse</p>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  id="file-upload"
                  onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
                />
                <Button variant="outline" size="sm" className="mt-4" asChild>
                  <label htmlFor="file-upload" className="cursor-pointer">
                    Browse Files
                  </label>
                </Button>
              </div>
            )}
          </div>

          {/* Account Selection */}
          <div className="mt-6">
            <NativeSelectField
              name="accountId"
              label="Target Account"
              required
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
            >
              <option value="">Select account for these employees</option>
              {isLoadingAccounts ? (
                <option disabled>Loading accounts...</option>
              ) : (
                accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                    {account.companyCode ? ` (${account.companyCode})` : ''}
                  </option>
                ))
              )}
            </NativeSelectField>
            {selectedAccount && (
              <p className="mt-2 text-sm text-secondary-500">
                {selectedAccount.companyCode ? (
                  <>
                    Company code <strong>{selectedAccount.companyCode}</strong> will be
                    auto-assigned to all imported employees.
                  </>
                ) : (
                  <>This account has no company code — employees will be imported without one.</>
                )}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-6 flex justify-end gap-3">
            <Button variant="outline" asChild>
              <Link href="/dashboard/employees">Cancel</Link>
            </Button>
            {canCreate && (
              <Button onClick={handleUpload} disabled={!file || !selectedAccountId || isUploading}>
                {isUploading ? 'Uploading...' : 'Upload & Import'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
