'use client';

import { useState, useEffect } from 'react';
import { useModulePermissions } from '@/hooks/usePermission';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, CardLink } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import { reportsService, DashboardReport } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

const reportCategories = [
  {
    title: 'Utilization Reports',
    description: 'Track EAP usage across accounts and employees',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
    color: 'bg-primary-50 text-primary-600 border-primary-200',
    reports: [
      { name: 'Monthly Utilization', lastRun: '2 hours ago' },
      { name: 'Account Breakdown', lastRun: 'Yesterday' },
      { name: 'Trend Analysis', lastRun: '3 days ago' },
    ],
  },
  {
    title: 'Case Metrics',
    description: 'Analyze case volumes, types, and outcomes',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    ),
    color: 'bg-info-50 text-info-600 border-info-200',
    reports: [
      { name: 'Case Volume Report', lastRun: '1 hour ago' },
      { name: 'Case Type Distribution', lastRun: 'Today' },
      { name: 'Resolution Time Analysis', lastRun: '2 days ago' },
    ],
  },
  {
    title: 'Provider Performance',
    description: 'Monitor provider metrics and ratings',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
        />
      </svg>
    ),
    color: 'bg-success-50 text-success-600 border-success-200',
    reports: [
      { name: 'Provider Utilization', lastRun: '4 hours ago' },
      { name: 'Satisfaction Ratings', lastRun: 'Yesterday' },
      { name: 'Session Metrics', lastRun: 'Last week' },
    ],
  },
  {
    title: 'Account Summaries',
    description: 'Generate reports for specific accounts',
    icon: (
      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
    color: 'bg-warning-50 text-warning-600 border-warning-200',
    reports: [
      { name: 'Executive Summary', lastRun: 'This week' },
      { name: 'Quarterly Review', lastRun: '2 weeks ago' },
      { name: 'Annual Report', lastRun: 'Last month' },
    ],
  },
];

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: {
    bg: 'bg-primary-50',
    text: 'text-primary-600',
    icon: 'bg-primary-100 text-primary-600',
  },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: {
    bg: 'bg-success-50',
    text: 'text-success-600',
    icon: 'bg-success-100 text-success-600',
  },
  warning: {
    bg: 'bg-warning-50',
    text: 'text-warning-600',
    icon: 'bg-warning-100 text-warning-600',
  },
};

export default function ReportsPage() {
  const { canCreate } = useModulePermissions('regular_reports');
  const { addToast } = useToast();
  const [dashboard, setDashboard] = useState<DashboardReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchDashboard() {
      try {
        setIsLoading(true);
        const response = await reportsService.getDashboard();
        if (!cancelled) {
          setDashboard(response.data.data);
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
    }
    void fetchDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleScheduleReport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message:
        'Report scheduling is not yet available. This feature is planned for a future sprint.',
    });
  };

  const handleGenerateReport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message:
        'Report generation is not yet available. This feature is planned for a future sprint.',
    });
  };

  const handleDownloadReport = (reportName: string) => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: `Download for ${reportName} is not yet available. This feature is planned for a future sprint.`,
    });
  };

  const handleRunReport = (reportName: string) => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: `Running ${reportName} is not yet available. This feature is planned for a future sprint.`,
    });
  };

  const stats = dashboard
    ? [
        {
          label: 'Total Cases',
          value: dashboard.totalCases,
          change: `${dashboard.openCases} active`,
          changeType: 'positive' as const,
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          ),
          color: 'primary',
        },
        {
          label: 'Total Sessions',
          value: dashboard.totalSessions,
          change: `${dashboard.totalAccounts} accounts`,
          changeType: 'positive' as const,
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          ),
          color: 'info',
        },
        {
          label: 'Total Employees',
          value: dashboard.totalEmployees.toLocaleString(),
          change: `${dashboard.activeCriticalCases} critical`,
          changeType:
            dashboard.activeCriticalCases > 0 ? ('negative' as const) : ('positive' as const),
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
              />
            </svg>
          ),
          color: 'success',
        },
        {
          label: 'Utilization Rate',
          value: `${dashboard.utilizationRate}%`,
          change: `${dashboard.totalAccounts} accounts`,
          changeType: 'positive' as const,
          icon: (
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          ),
          color: 'warning',
        },
      ]
    : [];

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

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Reports</h1>
          <p className="mt-1 text-secondary-500">Analytics, metrics, and reporting tools</p>
        </div>
        <div className="flex gap-3">
          {canCreate && (
            <Button variant="outline" size="md" onClick={handleScheduleReport}>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Schedule Report
            </Button>
          )}
          <Button size="md" onClick={handleGenerateReport}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Generate Report
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/reports" padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 transition-colors group-hover:text-secondary-700">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">{stat.value}</p>
                  <p
                    className={cn(
                      'mt-1 text-sm font-semibold',
                      stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600',
                    )}
                  >
                    {stat.change}
                  </p>
                </div>
                <div
                  className={cn(
                    'rounded-xl p-3 transition-transform duration-200 group-hover:scale-110',
                    colors?.icon,
                  )}
                >
                  {stat.icon}
                </div>
              </div>
            </CardLink>
          );
        })}
      </div>

      {/* Report Categories */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {reportCategories.map((category) => (
          <Card key={category.title} hover>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className={cn('rounded-xl border-2 p-3', category.color)}>{category.icon}</div>
                <div>
                  <CardTitle>{category.title}</CardTitle>
                  <p className="mt-1 text-sm text-secondary-500">{category.description}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {category.reports.map((report) => (
                  <div
                    key={report.name}
                    className="flex cursor-pointer items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div>
                      <p className="font-medium text-secondary-900">{report.name}</p>
                      <p className="text-xs text-secondary-500">Last run: {report.lastRun}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDownloadReport(report.name)}
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => handleRunReport(report.name)}
                      >
                        Run
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Top Accounts */}
      {dashboard?.topAccounts && dashboard.topAccounts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Accounts</CardTitle>
            {canCreate && (
              <Button variant="outline" size="xs" onClick={handleScheduleReport}>
                Manage Schedules
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {dashboard.topAccounts.map((account) => (
                <div
                  key={account.accountId}
                  className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100 text-secondary-500">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-secondary-900">{account.accountName}</p>
                      <p className="text-sm text-secondary-500">{account.caseCount} cases</p>
                    </div>
                  </div>
                  <Badge variant="info" size="sm">
                    {account.caseCount} cases
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
