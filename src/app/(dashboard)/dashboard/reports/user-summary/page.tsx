'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, Button, PageHeader } from '@/components/ui';
import { reportsService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function UserSummaryReportPage() {
  const [report, setReport] = useState<{
    totalEmployees: number;
    activeEmployees: number;
    inactiveEmployees: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await reportsService.getUserSummary();
        if (!cancelled) setReport(res.data.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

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
        <Button variant="outline" onClick={() => window.location.reload()}>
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
      />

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
