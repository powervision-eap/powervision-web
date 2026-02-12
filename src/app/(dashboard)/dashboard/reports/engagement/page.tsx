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
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { reportsService, EngagementReport } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function EngagementReportPage() {
  const [dateRange, setDateRange] = useState('month');
  const [engagementData, setEngagementData] = useState<EngagementReport | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await reportsService.getEngagement({ period: dateRange });
        setEngagementData(response.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [dateRange]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 bg-secondary-100 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-secondary-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error || !engagementData) {
    return (
      <div className="p-8 text-center">
        <p className="text-danger-600 mb-4">{error || 'No data available'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  const maxMonthSessions = engagementData.byMonth.length > 0
    ? Math.max(...engagementData.byMonth.map(d => d.sessions))
    : 1;

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await reportsService.exportReport({
        type: 'engagement',
        format: 'xlsx',
        filters: { period: dateRange },
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `engagement-report-${dateRange}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      addToast({
        type: 'success',
        title: 'Report exported',
        message: 'The Excel file has been downloaded successfully.',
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
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Engagement' },
        ]}
        actions={
          <div className="flex gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">Last Year</option>
            </select>
            <Button variant="outline" onClick={handleExport} disabled={isExporting}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Calls</p>
          <p className="text-2xl font-bold text-secondary-900">{engagementData.totalCalls.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Sessions</p>
          <p className="text-2xl font-bold text-primary-600">{engagementData.totalSessions.toLocaleString()}</p>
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
          <div className="flex items-end justify-between h-48 gap-2">
            {engagementData.byMonth.map(month => (
              <div key={month.month} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-primary-500 rounded-t-lg transition-all duration-300 hover:bg-primary-600"
                  style={{ height: `${(month.sessions / maxMonthSessions) * 100}%` }}
                />
                <span className="text-xs text-secondary-500 mt-2">{month.month}</span>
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
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Month</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Calls</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Sessions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {engagementData.byMonth.map((month) => (
                <tr key={month.month} className="hover:bg-secondary-50/50">
                  <td className="px-6 py-4 font-medium text-secondary-900">{month.month}</td>
                  <td className="px-6 py-4 text-right text-secondary-600">{month.calls.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-secondary-600">{month.sessions.toLocaleString()}</td>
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
        <Button>Download Full Report</Button>
      </div>
    </div>
  );
}
