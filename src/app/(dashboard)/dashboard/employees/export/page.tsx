'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { employeesService, accountsService } from '@/lib/services';
import type { Account } from '@/lib/services/accounts';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

const ALL_FIELDS = [
  { key: 'firstName', label: 'First Name' },
  { key: 'lastName', label: 'Last Name' },
  { key: 'email', label: 'Email' },
  { key: 'employeeCode', label: 'Employee ID' },
  { key: 'department', label: 'Department' },
  { key: 'designation', label: 'Job Title' },
  { key: 'status', label: 'Status' },
  { key: 'phone', label: 'Phone' },
  { key: 'gender', label: 'Gender' },
  { key: 'dateOfBirth', label: 'Date of Birth' },
  { key: 'location', label: 'Work Location' },
  { key: 'hireDate', label: 'Hire Date' },
  { key: 'division', label: 'Division' },
  { key: 'businessUnit', label: 'Business Unit' },
  { key: 'entity', label: 'Entity' },
  { key: 'separationDate', label: 'Separation Date' },
  { key: 'terminatedDate', label: 'Terminated Date' },
];

/** HR POC users can only export non-personal fields */
const HR_POC_ALLOWED_FIELDS = new Set([
  'firstName',
  'lastName',
  'email',
  'status',
  'hireDate',
  'terminatedDate',
]);

const DEFAULT_FIELDS = ['firstName', 'lastName', 'email', 'employeeCode', 'department', 'status'];

export default function EmployeeExportPage() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const isHrPoc = user?.isHrPoc === true;
  const availableFields = isHrPoc
    ? ALL_FIELDS.filter((f) => HR_POC_ALLOWED_FIELDS.has(f.key))
    : ALL_FIELDS;
  const pocDefaultFields = isHrPoc
    ? ['firstName', 'lastName', 'email', 'status', 'hireDate']
    : DEFAULT_FIELDS;
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [format, setFormat] = useState<'csv' | 'xlsx'>('csv');
  const [selectedFields, setSelectedFields] = useState<Set<string>>(new Set(pocDefaultFields));
  const { canRead } = useModulePermissions('account_management');

  useEffect(() => {
    let cancelled = false;
    const fetchAccounts = async () => {
      try {
        const res = await accountsService.list({ limit: 100 });
        if (!cancelled) setAccounts(res.data.data);
      } catch {
        // silently fail
      } finally {
        if (!cancelled) setIsLoadingAccounts(false);
      }
    };
    void fetchAccounts();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleField = (key: string) => {
    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await employeesService.exportEmployees({
        accountId: selectedAccountId || undefined,
        status: selectedStatus || undefined,
        format,
      });

      const blob = new Blob([res.data as unknown as BlobPart], {
        type:
          format === 'csv'
            ? 'text/csv'
            : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `employees-export.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      addToast({
        type: 'success',
        title: 'Export complete',
        message: `Employee data exported as ${format.toUpperCase()}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Export failed',
        message: getErrorMessage(err),
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Export Employees"
        description="Download employee data in CSV or Excel format"
        breadcrumbs={[{ label: 'Employees', href: '/dashboard/employees' }, { label: 'Export' }]}
      />

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Export Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <NativeSelectField
              label="Account"
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              disabled={isLoadingAccounts}
            >
              <option value="">All accounts</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </NativeSelectField>
            <NativeSelectField
              label="Status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="inactive">Inactive</option>
              <option value="separated">Separated</option>
            </NativeSelectField>
          </div>
        </CardContent>
      </Card>

      {/* Fields */}
      <Card>
        <CardHeader>
          <CardTitle>Export Fields</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedFields(new Set(availableFields.map((f) => f.key)))}
            >
              Select All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedFields(new Set(pocDefaultFields))}
            >
              Reset to Default
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {availableFields.map((field) => (
              <label
                key={field.key}
                className="flex cursor-pointer items-center gap-2 text-sm text-secondary-700"
              >
                <input
                  type="checkbox"
                  checked={selectedFields.has(field.key)}
                  onChange={() => toggleField(field.key)}
                  className="h-4 w-4 rounded accent-primary-600"
                />
                {field.label}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Format */}
      <Card>
        <CardHeader>
          <CardTitle>Export Format</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-6">
            {(['csv', 'xlsx'] as const).map((f) => (
              <label key={f} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="format"
                  value={f}
                  checked={format === f}
                  onChange={() => setFormat(f)}
                  className="accent-primary-600"
                />
                <span className="font-medium text-secondary-700">{f.toUpperCase()}</span>
                <span className="text-secondary-400">
                  {f === 'csv' ? '(Comma-separated values)' : '(Excel spreadsheet)'}
                </span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" asChild>
          <Link href="/dashboard/employees">Cancel</Link>
        </Button>
        {canRead && (
          <Button onClick={handleExport} disabled={isExporting || selectedFields.size === 0}>
            {isExporting ? 'Exporting...' : `Export as ${format.toUpperCase()}`}
          </Button>
        )}
      </div>
    </div>
  );
}
