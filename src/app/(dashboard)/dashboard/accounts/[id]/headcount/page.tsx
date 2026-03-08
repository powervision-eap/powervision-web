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
import { useToast } from '@/stores/ui-store';

export default function AccountHeadcountPage() {
  const params = useParams();
  const accountId = params.id as string;
  const { addToast } = useToast();

  const [showUpdateForm, setShowUpdateForm] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [headcountHistory, setHeadcountHistory] = useState<HeadcountHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [accountRes, headcountRes] = await Promise.all([
          accountsService.getById(accountId),
          accountsService.getHeadcount(accountId),
        ]);
        if (!cancelled) {
          setAccount(accountRes.data.data);
          setHeadcountHistory(headcountRes.data.data);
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
  }, [accountId]);

  const handleSubmitHeadcount = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const result = await accountsService.submitHeadcount(accountId, {
        headcount: Number(formData.get('headcount')),
        effectiveDate: formData.get('effectiveDate') as string,
        notes: (formData.get('notes') as string) || undefined,
      });
      setHeadcountHistory((prev) => [result.data.data, ...prev]);
      setShowUpdateForm(false);
      (e.target as HTMLFormElement).reset();
      addToast({
        type: 'success',
        title: 'Headcount submitted',
        message: 'Headcount has been updated successfully.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-secondary-100" />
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
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Update Headcount
          </Button>
        }
      />

      {/* Current Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Current Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">
            {currentHeadcount?.headcount ?? 0}
          </p>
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
            {currentHeadcount
              ? new Date(currentHeadcount.effectiveDate).toLocaleDateString()
              : 'N/A'}
          </p>
        </Card>
      </div>

      {/* Monthly Submission Form */}
      {showUpdateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Submit Monthly Headcount</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitHeadcount}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input label="Effective Date" name="effectiveDate" type="date" required />
                <Input
                  label="Headcount"
                  name="headcount"
                  type="number"
                  min="0"
                  placeholder={String(currentHeadcount?.headcount ?? 0)}
                  required
                />
              </div>
              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  rows={2}
                  placeholder="Add any notes about this headcount update..."
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => setShowUpdateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Update'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Headcount Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Headcount Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-48 items-center justify-center rounded-xl bg-secondary-50">
            <div className="text-center">
              <svg
                className="mx-auto mb-2 h-12 w-12 text-secondary-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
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
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Effective Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Headcount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-secondary-500">
                  Change
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {headcountHistory.length > 0 ? (
                headcountHistory.map((record, index) => {
                  const prevRecord = headcountHistory[index + 1];
                  const change = prevRecord ? record.headcount - prevRecord.headcount : 0;
                  return (
                    <tr
                      key={record.id}
                      className="transition-all duration-200 hover:bg-secondary-50/50"
                    >
                      <td className="px-6 py-4 font-medium text-secondary-900">
                        {new Date(record.effectiveDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-secondary-900">{record.headcount}</td>
                      <td className="px-6 py-4">
                        {index < headcountHistory.length - 1 ? (
                          <Badge
                            variant={change > 0 ? 'success' : change < 0 ? 'danger' : 'secondary'}
                          >
                            {change > 0 ? '+' : ''}
                            {change}
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Initial</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-secondary-500">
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
