'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useModulePermissions } from '@/hooks/usePermission';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  NativeSelect,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { reportsService, EngagementReport } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function EngagementReportPage() {
  const { canRead } = useModulePermissions('regular_reports');
  const [dateRange, setDateRange] = useState('month');
  const [engagementData, setEngagementData] = useState<EngagementReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await reportsService.getEngagement({ period: dateRange });
        if (!cancelled) {
          setEngagementData(response.data.data);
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
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [dateRange]);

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

  if (error || !engagementData) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'No data available'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const maxMonthSessions =
    engagementData.byMonth.length > 0
      ? Math.max(...engagementData.byMonth.map((d) => d.sessions))
      : 1;

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await reportsService.exportReport({
        type: 'engagement',
        format: 'xlsx',
        filters: { period: dateRange },
      });
      addToast({
        type: 'success',
        title: 'Export queued',
        message: `Job ${response.data.data.jobId} is processing. Your download will be available shortly.`,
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
    <div className="space-y-6">
      <PageHeader
        title="Engagement Report"
        description="User engagement and interaction analytics"
        breadcrumbs={[{ label: 'Reports', href: '/dashboard/reports' }, { label: 'Engagement' }]}
        actions={
          <div className="flex gap-3">
            <NativeSelect
              aria-label="Select date range"
              selectSize="sm"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">Last Year</option>
            </NativeSelect>
            {canRead && (
              <Button variant="outline" onClick={handleExport} disabled={isExporting}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {isExporting ? 'Exporting...' : 'Export'}
              </Button>
            )}
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Calls</p>
          <p className="text-2xl font-bold text-secondary-900">
            {engagementData.totalCalls.toLocaleString()}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Sessions</p>
          <p className="text-2xl font-bold text-primary-600">
            {engagementData.totalSessions.toLocaleString()}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Avg Sessions/Case</p>
          <p className="text-2xl font-bold text-success-600">{engagementData.avgSessionsPerCase}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Satisfaction Score</p>
          <p className="text-2xl font-bold text-info-600">{engagementData.satisfactionScore}/5</p>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Activity Pattern</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-end justify-between gap-2">
            {engagementData.byMonth.map((month) => (
              <div key={month.month} className="flex flex-1 flex-col items-center">
                <div
                  className="w-full rounded-t-lg bg-primary-500 transition-all duration-300 hover:bg-primary-600"
                  style={{ height: `${(month.sessions / maxMonthSessions) * 100}%` }}
                />
                <span className="mt-2 text-xs text-secondary-500">{month.month}</span>
                <span className="text-xs font-medium text-secondary-700">{month.sessions}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calls vs Sessions by Month */}
      <Card>
        <CardHeader>
          <CardTitle>Calls vs Sessions by Month</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Month
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Calls
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Sessions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {engagementData.byMonth.map((month) => (
                <tr key={month.month} className="hover:bg-secondary-50/50">
                  <td className="px-6 py-4 font-medium text-secondary-900">{month.month}</td>
                  <td className="px-6 py-4 text-right text-secondary-600">
                    {month.calls.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-secondary-600">
                    {month.sessions.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/dashboard/reports">Back to Reports</Link>
        </Button>
        {canRead && (
          <Button onClick={() => void handleExport()} disabled={isExporting}>
            {isExporting ? 'Exporting...' : 'Download Full Report'}
          </Button>
        )}
      </div>
    </div>
  );
}
