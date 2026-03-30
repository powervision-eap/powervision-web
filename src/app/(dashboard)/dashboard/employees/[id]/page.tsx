'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { employeesService, Employee } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'danger' | 'secondary' }
> = {
  active: { label: 'Active', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  inactive: { label: 'Inactive', variant: 'secondary' },
  separated: { label: 'Separated', variant: 'danger' },
};

export default function EmployeeDetailPage() {
  const params = useParams();
  const employeeId = params.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { canUpdate } = useModulePermissions('account_management');
  const { canCreate: canCreateCase } = useModulePermissions('session_log');
  const { user } = useAuthStore();
  const isHrPoc = user?.isHrPoc === true;

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const employeeRes = await employeesService.getById(employeeId);
        if (!cancelled) {
          setEmployee(employeeRes.data.data);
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
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [employeeId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'Employee not found'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const eligibility = statusConfig[employee.status] ?? statusConfig.inactive;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${employee.firstName} ${employee.lastName}`}
        description={
          isHrPoc
            ? 'Employee'
            : `${employee.position || 'Employee'} - ${employee.department || 'N/A'}`
        }
        breadcrumbs={[
          { label: 'Employees', href: '/dashboard/employees' },
          { label: `${employee.firstName} ${employee.lastName}` },
        ]}
        actions={
          <div className="flex gap-3">
            {canUpdate && (
              <Button variant="outline" size="sm">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  />
                </svg>
                Edit Employee
              </Button>
            )}
            {canCreateCase && !isHrPoc && (
              <Button size="sm" asChild>
                <Link href="/dashboard/cases/new">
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
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Create Case
                </Link>
              </Button>
            )}
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={eligibility?.variant}>Status: {eligibility?.label}</Badge>
        {!isHrPoc && (
          <>
            <span className="text-sm text-secondary-500">Code: {employee.employeeNumber}</span>
            <span className="text-sm text-secondary-500">
              Created: {new Date(employee.createdAt).toLocaleDateString()}
            </span>
          </>
        )}
      </div>

      {/* Employee Details */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Employee Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-secondary-500">First Name</p>
              <p className="font-medium text-secondary-900">{employee.firstName}</p>
            </div>
            <div>
              <p className="text-sm text-secondary-500">Last Name</p>
              <p className="font-medium text-secondary-900">{employee.lastName}</p>
            </div>
            <div>
              <p className="text-sm text-secondary-500">Email</p>
              <p className="text-secondary-900">{employee.email}</p>
            </div>
            <div>
              <p className="text-sm text-secondary-500">Hire Date</p>
              <p className="text-secondary-900">
                {employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-sm text-secondary-500">Terminated Date</p>
              <p className="text-secondary-900">
                {employee.terminatedDate
                  ? new Date(employee.terminatedDate).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
