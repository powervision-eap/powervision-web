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
  TextLink,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { employeesService, Employee } from '@/lib/services';
import { casesService, Case } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'danger' | 'secondary' }
> = {
  active: { label: 'Active', variant: 'success' },
  pending: { label: 'Pending', variant: 'warning' },
  inactive: { label: 'Inactive', variant: 'secondary' },
  separated: { label: 'Separated', variant: 'danger' },
};

const caseStatusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'secondary' | 'info' | 'danger' }
> = {
  open: { label: 'Open', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'info' },
  closed: { label: 'Closed', variant: 'secondary' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

type TabType = 'overview' | 'cases' | 'sessions' | 'activity';

export default function EmployeeDetailPage() {
  const params = useParams();
  const employeeId = params.id as string;

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { canUpdate } = useModulePermissions('account_management');
  const { canCreate: canCreateCase } = useModulePermissions('session_log');

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [employeeRes, casesRes] = await Promise.all([
          employeesService.getById(employeeId),
          casesService.getByEmployee(employeeId, { limit: 10 }),
        ]);
        if (!cancelled) {
          setEmployee(employeeRes.data.data);
          setCases(casesRes.data.data);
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

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'cases', label: 'Cases' },
    { id: 'sessions', label: 'Sessions' },
    { id: 'activity', label: 'Activity' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${employee.firstName} ${employee.lastName}`}
        description={`${employee.position || 'Employee'} - ${employee.department || 'N/A'}`}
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
            {canCreateCase && (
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
        <span className="text-sm text-secondary-500">Code: {employee.employeeNumber}</span>
        <span className="text-sm text-secondary-500">
          Created: {new Date(employee.createdAt).toLocaleDateString()}
        </span>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-secondary-100">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                '-mb-0.5 border-b-2 pb-3 text-sm font-medium transition-all duration-200',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700',
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Full Name</p>
                  <p className="font-medium text-secondary-900">
                    {employee.firstName} {employee.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{employee.email}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{employee.phone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Date of Birth</p>
                  <p className="text-secondary-900">
                    {employee.dateOfBirth
                      ? new Date(employee.dateOfBirth).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Gender</p>
                  <p className="text-secondary-900">{employee.gender || 'N/A'}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Employment Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Employment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Account</p>
                  <TextLink
                    href={`/dashboard/accounts/${employee.accountId}`}
                    className="font-medium"
                  >
                    Account: {employee.accountId}
                  </TextLink>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Department</p>
                  <p className="text-secondary-900">{employee.department || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Designation</p>
                  <p className="text-secondary-900">{employee.position || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Employee Code</p>
                  <p className="font-mono text-secondary-900">{employee.employeeNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Company Code</p>
                  <p className="font-mono text-secondary-900">{employee.companyCode || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Location</p>
                  <p className="text-secondary-900">{employee.officeLocation || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Hire Date</p>
                  <p className="text-secondary-900">
                    {employee.hireDate ? new Date(employee.hireDate).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Division</p>
                  <p className="text-secondary-900">{employee.division || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Business Unit</p>
                  <p className="text-secondary-900">{employee.businessUnit || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Entity</p>
                  <p className="text-secondary-900">{employee.entity || 'N/A'}</p>
                </div>
                {employee.status === 'separated' && (
                  <div>
                    <p className="text-sm text-secondary-500">Separation Date</p>
                    <p className="text-secondary-900">
                      {employee.separationDate
                        ? new Date(employee.separationDate).toLocaleDateString()
                        : 'N/A'}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Status Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Status</p>
                  <Badge variant={eligibility?.variant}>{eligibility?.label}</Badge>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Civil Status</p>
                  <p className="text-secondary-900">{employee.civilStatus || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Active Cases</p>
                  <p className="text-secondary-900">
                    {cases.filter((c) => c.status === 'open' || c.status === 'in_progress').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Case History ({cases.length})</CardTitle>
            {canCreateCase && (
              <Button size="sm" asChild>
                <Link href="/dashboard/cases/new">Create New Case</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {cases.length > 0 ? (
                cases.map((caseItem) => {
                  const caseStatus = caseStatusConfig[caseItem.status] ?? {
                    label: caseItem.status,
                    variant: 'secondary' as const,
                  };
                  return (
                    <div
                      key={caseItem.id}
                      className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
                            <svg
                              className="h-5 w-5 text-primary-600"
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
                            <TextLink
                              href={`/dashboard/cases/${caseItem.id}`}
                              className="font-medium"
                            >
                              {caseItem.caseNumber}
                            </TextLink>
                            <p className="text-sm text-secondary-500">{caseItem.summary}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={caseStatus.variant}>{caseStatus.label}</Badge>
                          <p className="mt-1 text-xs text-secondary-400">
                            {new Date(caseItem.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="px-6 py-8 text-center text-secondary-500">
                  No cases found for this employee.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'sessions' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session History</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="py-8 text-center text-secondary-500">
              Session history data will be loaded from the scheduling module.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'activity' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity Log</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="py-8 text-center text-secondary-500">
              Activity log data will be loaded from the audit module.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
