'use client';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { reportsService, UtilizationDetailed } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function UtilizationDetailedPage() {
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [sortBy, setSortBy] = useState('rate');
  const [detailedReport, setDetailedReport] = useState<UtilizationDetailed | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const params = selectedAccount !== 'all' ? { accountId: selectedAccount } : undefined;
        const response = await reportsService.getUtilizationDetailed(params);
        setDetailedReport(response.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
    void fetchData();
  }, [selectedAccount]);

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

  const handleExportExcel = async () => {
    try {
      setIsExporting(true);
      const response = await reportsService.exportReport({
        type: 'utilization-detailed',
        format: 'xlsx',
        filters: selectedAccount !== 'all' ? { accountId: selectedAccount } : undefined,
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `utilization-detailed-${new Date().toISOString().split('T')[0]}.xlsx`,
      );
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

  // Build table rows from the detailed report data
  const detailedData =
    detailedReport?.byProgramType.map((pt) => ({
      account: detailedReport.accountName,
      department: pt.programType,
      eligible: pt.sessionLimit,
      total: pt.sessionsUsed,
      rate:
        pt.sessionLimit > 0
          ? parseFloat(((pt.sessionsUsed / pt.sessionLimit) * 100).toFixed(1))
          : 0,
    })) ?? [];

  const accounts = ['all'];

  const sortedData = [...detailedData].sort((a, b) => {
    if (sortBy === 'rate') return b.rate - a.rate;
    if (sortBy === 'total') return b.total - a.total;
    if (sortBy === 'eligible') return b.eligible - a.eligible;
    return 0;
  });

  const totals = sortedData.reduce(
    (acc, row) => ({
      eligible: acc.eligible + row.eligible,
      total: acc.total + row.total,
    }),
    { eligible: 0, total: 0 },
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Detailed Utilization Report"
        description="Breakdown by account, department, and service type"
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Utilization', href: '/dashboard/reports/utilization' },
          { label: 'Detailed' },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleExportExcel} disabled={isExporting}>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              {isExporting ? 'Exporting...' : 'Export Excel'}
            </Button>
            <Button variant="outline">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
              Print
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Account</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              >
                {accounts.map((account) => (
                  <option key={account} value={account}>
                    {account === 'all' ? 'All Accounts' : account}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              >
                <option value="rate">Utilization Rate</option>
                <option value="total">Total Utilized</option>
                <option value="eligible">Eligible Count</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Utilization by Program Type ({sortedData.length} rows)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[800px]">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Account
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Program Type
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Session Limit
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Sessions Used
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Rate
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {sortedData.map((row, index) => (
                <tr key={index} className="hover:bg-secondary-50/50">
                  <td className="px-4 py-3 font-medium text-secondary-900">{row.account}</td>
                  <td className="px-4 py-3 text-secondary-600">{row.department}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">{row.eligible}</td>
                  <td className="px-4 py-3 text-right font-medium text-secondary-900">
                    {row.total}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge
                      variant={row.rate >= 20 ? 'success' : row.rate >= 15 ? 'info' : 'secondary'}
                    >
                      {row.rate.toFixed(1)}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-secondary-100">
              <tr>
                <td className="px-4 py-3 font-bold text-secondary-900" colSpan={2}>
                  Totals
                </td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">
                  {totals.eligible}
                </td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">
                  {totals.total}
                </td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">
                  {totals.eligible > 0 ? ((totals.total / totals.eligible) * 100).toFixed(1) : '0'}%
                </td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      {/* By Provider */}
      {detailedReport?.byProvider && detailedReport.byProvider.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>By Provider</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                    Provider
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                    Sessions Completed
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {detailedReport.byProvider.map((provider) => (
                  <tr key={provider.providerId} className="hover:bg-secondary-50/50">
                    <td className="px-4 py-3 font-medium text-secondary-900">
                      {provider.providerName}
                    </td>
                    <td className="px-4 py-3 text-right text-secondary-600">
                      {provider.sessionsCompleted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
