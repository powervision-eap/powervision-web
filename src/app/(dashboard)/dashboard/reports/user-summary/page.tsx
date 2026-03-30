'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, Button, PageHeader, Input } from '@/components/ui';
import { reportsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useModulePermissions } from '@/hooks/usePermission';

export default function UserSummaryReportPage() {
  const { addToast } = useToast();
  const { canRead } = useModulePermissions('regular_reports');

  const [report, setReport] = useState<{
    totalEmployees: number;
    activeEmployees: number;
    inactiveEmployees: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const fetchReport = async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const params = {
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      };
      const res = await reportsService.getUserSummary(
        Object.keys(params).length ? params : undefined,
        signal,
      );
      setReport(res.data.data);
    } catch (err) {
      if (!signal?.aborted) setError(getErrorMessage(err));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void fetchReport(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyFilters = () => {
    void fetchReport();
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    setIsExporting(true);
    try {
      await reportsService.exportReport({
        type: 'user-summary',
        format,
        filters: {
          ...(startDate ? { startDate } : {}),
          ...(endDate ? { endDate } : {}),
        },
      });
      addToast({
        type: 'success',
        title: 'Export queued',
        message: `User summary export (${format.toUpperCase()}) has been queued. Download will be ready shortly.`,
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Export failed', message: getErrorMessage(err) });
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-auburn">{error}</p>
        <Button variant="outline" onClick={() => void fetchReport()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Summary Report"
        description="Overview of user and employee statistics"
        breadcrumbs={[{ label: 'Reports', href: '/dashboard/reports' }, { label: 'User Summary' }]}
        actions={
          <div className="flex gap-2">
            {canRead && (
              <Button
                variant="outline"
                size="sm"
                disabled={isExporting}
                onClick={() => void handleExport('csv')}
              >
                {isExporting ? 'Exporting...' : 'Export CSV'}
              </Button>
            )}
            {canRead && (
              <Button
                variant="outline"
                size="sm"
                disabled={isExporting}
                onClick={() => void handleExport('xlsx')}
              >
                {isExporting ? 'Exporting...' : 'Export Excel'}
              </Button>
            )}
          </div>
        }
      />

      {/* Date Filters */}
      <div className="flex flex-wrap items-end gap-4 rounded-2xl border-2 border-secondary-100 bg-secondary-50 p-4">
        <div className="min-w-[160px]">
          <Input
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            max={endDate || undefined}
          />
        </div>
        <div className="min-w-[160px]">
          <Input
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate || undefined}
          />
        </div>
        <Button size="sm" onClick={handleApplyFilters}>
          Apply Filters
        </Button>
        {(startDate || endDate) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
          >
            Clear
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-2 border-secondary-100 bg-ivory">
          <CardContent className="p-6">
            <p className="text-sm text-secondary-500">Total Employees</p>
            <p className="mt-1 text-3xl font-bold text-primary-600">
              {report?.totalEmployees ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="border-2 border-secondary-100 bg-ivory">
          <CardContent className="p-6">
            <p className="text-sm text-secondary-500">Active Employees</p>
            <p className="mt-1 text-3xl font-bold text-forest">{report?.activeEmployees ?? 0}</p>
          </CardContent>
        </Card>
        <Card className="border-2 border-secondary-100 bg-ivory">
          <CardContent className="p-6">
            <p className="text-sm text-secondary-500">Inactive Employees</p>
            <p className="mt-1 text-3xl font-bold text-bronze">{report?.inactiveEmployees ?? 0}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
