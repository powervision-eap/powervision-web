'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { employeesService, ImportJob } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function UploadResultsPage() {
  const searchParams = useSearchParams();
  const jobId = searchParams.get('jobId');

  const [job, setJob] = useState<ImportJob | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!jobId) {
      setError('No import job ID provided.');
      setIsLoading(false);
      return;
    }

    const fetchJob = async () => {
      try {
        setIsLoading(true);
        const response = await employeesService.getImportJob(jobId);
        if (!cancelled) {
          setJob(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchJob();
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  // Poll for updates if the job is still processing
  useEffect(() => {
    if (!jobId || !job || job.status === 'completed' || job.status === 'failed') return;

    const interval = setInterval(() => {
      void (async () => {
        try {
          const response = await employeesService.getImportJob(jobId);
          setJob(response.data.data);
          if (response.data.data.status === 'completed' || response.data.data.status === 'failed') {
            clearInterval(interval);
          }
        } catch {
          clearInterval(interval);
        }
      })();
    }, 3000);

    return () => clearInterval(interval);
  }, [jobId, job]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'Import job not found'}</p>
        <Button variant="outline" asChild>
          <Link href="/dashboard/employees/bulk-upload">Back to Upload</Link>
        </Button>
      </div>
    );
  }

  const successfulRows = job.successRows;
  const failedRows = job.errorRows;
  const errors = job.errors ?? [];

  const statusBadge = (() => {
    switch (job.status) {
      case 'completed':
        return <Badge variant="success">Completed</Badge>;
      case 'processing':
        return <Badge variant="warning">Processing</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'failed':
        return <Badge variant="danger">Failed</Badge>;
      default:
        return <Badge variant="secondary">{job.status}</Badge>;
    }
  })();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Results"
        description="Review the results of your bulk employee upload"
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: 'Bulk Upload', href: '/dashboard/employees/bulk-upload' },
          { label: 'Results' },
        ]}
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Rows</p>
          <p className="text-2xl font-bold text-secondary-900">{job.totalRows}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Successful</p>
          <p className="text-2xl font-bold text-success-600">{successfulRows}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Failed</p>
          <p className="text-2xl font-bold text-danger-600">{failedRows}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Processed</p>
          <p className="text-2xl font-bold text-warning-600">
            {job.processedRows}/{job.totalRows}
          </p>
        </Card>
      </div>

      {/* Upload Info */}
      <Card>
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-100">
              <svg
                className="h-6 w-6 text-secondary-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <p className="font-medium text-secondary-900">{job.fileName}</p>
              <p className="text-sm text-secondary-500">
                Uploaded: {new Date(job.createdAt).toLocaleString()}
                {job.completedAt && ` | Completed: ${new Date(job.completedAt).toLocaleString()}`}
              </p>
            </div>
          </div>
          {statusBadge}
        </CardContent>
      </Card>

      {/* Processing indicator */}
      {(job.status === 'pending' || job.status === 'processing') && (
        <Card>
          <CardContent className="py-8 text-center">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600" />
            <p className="font-medium text-secondary-900">Processing your upload...</p>
            <p className="mt-1 text-sm text-secondary-500">
              {job.processedRows} of {job.totalRows} rows processed. This page will update
              automatically.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Errors */}
      {errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-danger-600">
              <svg
                className="mr-2 inline h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Errors ({errors.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-secondary-100">
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                    Row
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                    Field
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase text-secondary-500">
                    Error
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {errors.map((errorItem, index) => (
                  <tr key={index} className="hover:bg-danger-50/50">
                    <td className="px-6 py-3 font-mono text-sm">{errorItem.row ?? index + 1}</td>
                    <td className="px-6 py-3">
                      <Badge variant="secondary">{errorItem.field ?? 'unknown'}</Badge>
                    </td>
                    <td className="px-6 py-3 text-danger-600">
                      {errorItem.message ?? errorItem.error ?? JSON.stringify(errorItem)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      {(job.status === 'completed' || job.status === 'failed') && (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div>
                {job.status === 'completed' ? (
                  <>
                    <p className="font-medium text-secondary-900">
                      Import completed: {successfulRows} employees added.
                    </p>
                    <p className="text-sm text-secondary-500">
                      {failedRows > 0
                        ? `${failedRows} rows were skipped due to errors.`
                        : 'All rows were processed successfully.'}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-medium text-danger-600">Import failed.</p>
                    <p className="text-sm text-secondary-500">
                      Please check the errors and try uploading again.
                    </p>
                  </>
                )}
              </div>
              <div className="flex gap-3">
                <Button variant="outline" asChild>
                  <Link href="/dashboard/employees/bulk-upload">Upload New File</Link>
                </Button>
                <Button asChild>
                  <Link href="/dashboard/employees">
                    <svg
                      className="mr-2 h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    View Employees
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
