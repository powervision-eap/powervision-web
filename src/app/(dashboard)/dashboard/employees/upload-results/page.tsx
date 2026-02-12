'use client';

import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';

const uploadResults = {
  filename: 'employees_jan_2024.csv',
  uploadedAt: 'Jan 29, 2024 10:30 AM',
  totalRows: 150,
  successful: 142,
  failed: 5,
  duplicates: 3,
  errors: [
    { row: 12, field: 'email', error: 'Invalid email format', value: 'john.doe@' },
    { row: 34, field: 'employee_id', error: 'Employee ID already exists', value: 'EMP-001234' },
    { row: 67, field: 'hire_date', error: 'Invalid date format', value: '2024/01/15' },
    { row: 89, field: 'email', error: 'Email already registered', value: 'jane@acme.com' },
    { row: 123, field: 'first_name', error: 'Required field is empty', value: '' },
  ],
  duplicateRows: [45, 78, 112],
};

export default function UploadResultsPage() {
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Rows</p>
          <p className="text-2xl font-bold text-secondary-900">{uploadResults.totalRows}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Successful</p>
          <p className="text-2xl font-bold text-success-600">{uploadResults.successful}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Failed</p>
          <p className="text-2xl font-bold text-danger-600">{uploadResults.failed}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Duplicates</p>
          <p className="text-2xl font-bold text-warning-600">{uploadResults.duplicates}</p>
        </Card>
      </div>

      {/* Upload Info */}
      <Card>
        <CardContent className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-secondary-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-secondary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-secondary-900">{uploadResults.filename}</p>
              <p className="text-sm text-secondary-500">Uploaded: {uploadResults.uploadedAt}</p>
            </div>
          </div>
          <Badge variant="warning">Review Required</Badge>
        </CardContent>
      </Card>

      {/* Errors */}
      {uploadResults.errors.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-danger-600">
              <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Errors ({uploadResults.errors.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-secondary-100">
                  <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Row</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Field</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Error</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {uploadResults.errors.map((error, index) => (
                  <tr key={index} className="hover:bg-danger-50/50">
                    <td className="px-6 py-3 font-mono text-sm">{error.row}</td>
                    <td className="px-6 py-3">
                      <Badge variant="secondary">{error.field}</Badge>
                    </td>
                    <td className="px-6 py-3 text-danger-600">{error.error}</td>
                    <td className="px-6 py-3 font-mono text-sm text-secondary-500">
                      {error.value || <span className="italic">(empty)</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      {/* Duplicates */}
      {uploadResults.duplicates > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-warning-600">
              <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Duplicate Rows ({uploadResults.duplicates})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-600 mb-3">
              The following rows were identified as duplicates and will be skipped:
            </p>
            <div className="flex flex-wrap gap-2">
              {uploadResults.duplicateRows.map(row => (
                <Badge key={row} variant="warning">Row {row}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="font-medium text-secondary-900">Ready to import {uploadResults.successful} employees?</p>
              <p className="text-sm text-secondary-500">
                {uploadResults.failed + uploadResults.duplicates} rows will be skipped due to errors or duplicates.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" asChild>
                <Link href="/dashboard/employees/bulk-upload">Upload New File</Link>
              </Button>
              <Button>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Confirm Import
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
