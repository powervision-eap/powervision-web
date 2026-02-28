'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { reportsService, AccountReport } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function AccountReportPage() {
  const searchParams = useSearchParams();
  const accountIdParam = searchParams.get('id') || '';
  const [selectedAccount, setSelectedAccount] = useState(accountIdParam || 'all');
  const [accounts, setAccounts] = useState<AccountReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await reportsService.getAccountsListing();
        setAccounts(response.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
    void fetchData();
  }, []);

  const currentAccount = accounts.find((a) => a.id === selectedAccount) || accounts[0];

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const response = await reportsService.exportReport({
        type: 'account',
        format: 'pdf',
        filters: { accountId: selectedAccount },
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `account-report-${currentAccount?.name?.replace(/\s+/g, '-')}.pdf`,
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      addToast({
        type: 'success',
        title: 'Report exported',
        message: 'The PDF has been downloaded successfully.',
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
        title="Account Report"
        description={`Comprehensive EAP report for ${currentAccount?.name ?? 'Account'}`}
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Account Report' },
        ]}
        actions={
          <div className="flex gap-3">
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </select>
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
            <Button>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              Email to HR
            </Button>
          </div>
        }
      />

      {/* Report Header */}
      <Card className="border-primary-200 bg-primary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">{currentAccount?.name ?? 'Account'}</h2>
              <p className="text-secondary-600">EAP Account Report</p>
            </div>
            <div className="text-right text-sm text-secondary-500">
              <p>
                Contract End:{' '}
                {currentAccount?.contractEndDate
                  ? new Date(currentAccount.contractEndDate).toLocaleDateString()
                  : 'N/A'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <Card padding="md">
          <p className="text-xs uppercase text-secondary-500">Headcount</p>
          <p className="text-xl font-bold text-secondary-900">
            {currentAccount?.headcount?.toLocaleString() ?? 0}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs uppercase text-secondary-500">Active Cases</p>
          <p className="text-xl font-bold text-primary-600">{currentAccount?.activeCases ?? 0}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs uppercase text-secondary-500">Sessions Used</p>
          <p className="text-xl font-bold text-secondary-900">
            {currentAccount?.sessionsUsed ?? 0}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs uppercase text-secondary-500">Rate</p>
          <p className="text-xl font-bold text-success-600">
            {currentAccount?.utilizationRate ?? 0}%
          </p>
        </Card>
      </div>

      {/* All Accounts Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Accounts ({accounts.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Account
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Headcount
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Active Cases
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Sessions
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Utilization
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {accounts.map((account) => (
                <tr key={account.id} className="hover:bg-secondary-50/50">
                  <td className="px-4 py-3 font-medium text-secondary-900">{account.name}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">
                    {account.headcount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right text-secondary-600">{account.activeCases}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">
                    {account.sessionsUsed}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-secondary-900">
                    {account.utilizationRate}%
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
        <div className="flex gap-3">
          <Button variant="outline">Schedule Recurring</Button>
          <Button>Share with Account</Button>
        </div>
      </div>
    </div>
  );
}
