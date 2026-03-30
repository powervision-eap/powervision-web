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
  Badge,
  PageHeader,
  NativeSelect,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { reportsService, UtilizationReport } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function UtilizationReportPage() {
  const { canRead } = useModulePermissions('utilization_reports');
  const [dateRange, setDateRange] = useState('ytd');
  const [data, setData] = useState<UtilizationReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await reportsService.getUtilization({ period: dateRange });
        if (!cancelled) {
          setData(response.data.data);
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

  const totalHeadcount = data.reduce((sum, r) => sum + r.contractedHeadcount, 0);
  const totalSessionsUsed = data.reduce((sum, r) => sum + r.sessionsUsed, 0);
  const avgUtilization =
    data.length > 0
      ? (data.reduce((sum, r) => sum + r.utilizationRate, 0) / data.length).toFixed(1)
      : '0';

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const response = await reportsService.exportReport({
        type: 'utilization',
        format: 'pdf',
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
    <div className="space-y-6">
      <PageHeader
        title="Utilization Report"
        description="Overview of EAP service utilization across all accounts"
        breadcrumbs={[{ label: 'Reports', href: '/dashboard/reports' }, { label: 'Utilization' }]}
        actions={
          <div className="flex gap-3">
            <NativeSelect
              aria-label="Select date range"
              selectSize="sm"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="ytd">Year to Date</option>
              <option value="q1">Q1 2024</option>
              <option value="q2">Q2 2024</option>
              <option value="last12">Last 12 Months</option>
            </NativeSelect>
            {canRead && (
              <Button variant="outline" onClick={handleExportPDF} disabled={isExporting}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {isExporting ? 'Exporting...' : 'Export PDF'}
              </Button>
            )}
          </div>
        }
      />

      {/* Overall Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">{totalHeadcount.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Sessions Used</p>
          <p className="text-2xl font-bold text-primary-600">
            {totalSessionsUsed.toLocaleString()}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Avg Utilization Rate</p>
          <p className="text-2xl font-bold text-secondary-900">{avgUtilization}%</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Accounts</p>
          <p className="text-2xl font-bold text-success-600">{data.length}</p>
        </Card>
      </div>

      {/* Accounts Table */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Account Utilization ({data.length})</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/reports/utilization-detailed">View Detailed Report</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Account
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Headcount
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Sessions Used
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Active Cases
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Rate
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {data.map((account) => (
                <tr key={account.accountId} className="hover:bg-secondary-50/50">
                  <td className="px-6 py-4 font-medium text-secondary-900">
                    {account.accountName}
                  </td>
                  <td className="px-6 py-4 text-right text-secondary-600">
                    {account.contractedHeadcount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-secondary-600">
                    {account.sessionsUsed.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-secondary-600">{account.activeCases}</td>
                  <td className="px-6 py-4 text-right">
                    <Badge
                      variant={
                        account.utilizationRate >= 15
                          ? 'success'
                          : account.utilizationRate >= 12
                            ? 'warning'
                            : 'secondary'
                      }
                    >
                      {account.utilizationRate}%
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/reports/account?id=${account.accountId}`}>View</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
