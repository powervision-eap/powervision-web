'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';
import { accountsService, Account, HeadcountHistory } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function AccountHeadcountPage() {
  const params = useParams();
  const accountId = params.id as string;

  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [headcountHistory, setHeadcountHistory] = useState<HeadcountHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, headcountRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getHeadcount(accountId),
        ]);
        setAccount(accountRes.data.data);
        setHeadcountHistory(headcountRes.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [accountId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-secondary-100 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="h-96 bg-secondary-100 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-danger-600 mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  const accountName = account?.name ?? 'Account';
  const currentHeadcount = headcountHistory.length > 0 ? headcountHistory[0] : null;
  const contractMax = account?.headcount ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Headcount History"
        description={`Track employee headcount changes for ${accountName}`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountName, href: `/dashboard/accounts/${accountId}` },
          { label: 'Headcount' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowUpdateForm(!showUpdateForm)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Update Headcount
          </Button>
        }
      />

      {/* Current Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Current Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">{currentHeadcount?.headcount ?? 0}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Account Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">{contractMax}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Records</p>
          <p className="text-2xl font-bold text-success-600">{headcountHistory.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Latest Update</p>
          <p className="text-2xl font-bold text-primary-600">
            {currentHeadcount ? new Date(currentHeadcount.effectiveDate).toLocaleDateString() : 'N/A'}
          </p>
        </Card>
      </div>

      {showUpdateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Update Headcount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Reporting Period</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="feb-2024">February 2024</option>
                  <option value="mar-2024">March 2024</option>
                </select>
              </div>
              <Input label="New Headcount" type="number" defaultValue={String(currentHeadcount?.headcount ?? 0)} />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Change Reason</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select reason</option>
                  <option value="new-hires">New Hires</option>
                  <option value="terminations">Terminations</option>
                  <option value="layoffs">Layoffs</option>
                  <option value="acquisition">Acquisition</option>
                  <option value="correction">Data Correction</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Notes (Optional)</label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                rows={2}
                placeholder="Add any notes about this headcount update..."
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setShowUpdateForm(false)}>Cancel</Button>
              <Button>Submit Update</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Headcount Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Headcount Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-center justify-center bg-secondary-50 rounded-xl">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto text-secondary-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-secondary-500">Headcount trend chart would display here</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Update History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Effective Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Headcount</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {headcountHistory.length > 0 ? headcountHistory.map((record, index) => {
                const prevRecord = headcountHistory[index + 1];
                const change = prevRecord ? record.headcount - prevRecord.headcount : 0;
                return (
                  <tr key={record.id} className="hover:bg-secondary-50/50 transition-all duration-200">
                    <td className="px-6 py-4 font-medium text-secondary-900">
                      {new Date(record.effectiveDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-secondary-900">{record.headcount}</td>
                    <td className="px-6 py-4">
                      {index < headcountHistory.length - 1 ? (
                        <Badge variant={change > 0 ? 'success' : change < 0 ? 'danger' : 'secondary'}>
                          {change > 0 ? '+' : ''}{change}
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Initial</Badge>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-secondary-500 text-center">
                    No headcount history found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
