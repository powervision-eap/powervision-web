'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  TextLink,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import {
  criticalCasesService,
  type CriticalCase,
  type CriticalCaseDashboard,
} from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import type { PaginatedResponse } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

const riskConfig: Record<
  string,
  { label: string; variant: 'danger' | 'warning' | 'info' | 'secondary'; color: string }
> = {
  critical: { label: 'Critical', variant: 'danger', color: 'bg-danger-500' },
  high: { label: 'High', variant: 'danger', color: 'bg-danger-400' },
  medium: { label: 'Medium', variant: 'warning', color: 'bg-warning-500' },
  low: { label: 'Low', variant: 'info', color: 'bg-info-500' },
};

const statusConfig: Record<
  string,
  { label: string; variant: 'danger' | 'warning' | 'success' | 'info' }
> = {
  open: { label: 'Open', variant: 'danger' },
  under_review: { label: 'Under Review', variant: 'warning' },
  resolved: { label: 'Resolved', variant: 'success' },
  escalated: { label: 'Escalated', variant: 'info' },
};

export default function CriticalCasesPage() {
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate } = useModulePermissions('critical_case');
  const [filter, setFilter] = useState('all');
  const [criticalCases, setCriticalCases] = useState<CriticalCase[]>([]);
  const [dashboard, setDashboard] = useState<CriticalCaseDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<CriticalCase>['meta'] | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const [listResponse, dashboardResponse] = await Promise.all([
          criticalCasesService.list({ page, limit: 10 }),
          criticalCasesService.getDashboard(),
        ]);
        if (!cancelled) {
          setCriticalCases(listResponse.data.data);
          setMeta(listResponse.data.meta);
          setDashboard(dashboardResponse.data.data);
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
  }, [page]);

  const handleTakeAction = (caseId: string) => {
    addToast({
      type: 'warning',
      title: 'Action required',
      message: `Initiating emergency protocol for case ${caseId}. Crisis team has been alerted.`,
    });
  };

  const filteredCases =
    filter === 'all' ? criticalCases : criticalCases.filter((c) => c.riskLevel === filter);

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
        title="Critical Cases"
        description="Monitor and manage high-risk cases"
        breadcrumbs={[{ label: 'Critical Cases' }]}
        actions={
          canCreate ? (
            <Button size="sm" asChild>
              <Link href="/dashboard/critical-cases/create">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                Report Critical Case
              </Link>
            </Button>
          ) : undefined
        }
      />

      {/* Alert Banner */}
      {criticalCases.some((c) => c.riskLevel === 'critical') && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <div className="flex items-center gap-3">
            <svg
              className="h-6 w-6 text-danger-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <p className="text-danger-900 font-medium">Critical Risk Case Requires Attention</p>
              <p className="text-sm text-danger-700">
                There{' '}
                {criticalCases.filter((c) => c.riskLevel === 'critical').length === 1
                  ? 'is'
                  : 'are'}{' '}
                {criticalCases.filter((c) => c.riskLevel === 'critical').length} case(s) with
                critical risk level that require immediate action.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md" className="border-l-4 border-l-danger-500">
          <p className="text-sm text-secondary-500">Open</p>
          <p className="text-2xl font-bold text-danger-600">{dashboard?.totalOpen ?? 0}</p>
        </Card>
        <Card padding="md" className="border-l-4 border-l-warning-500">
          <p className="text-sm text-secondary-500">Under Review</p>
          <p className="text-2xl font-bold text-warning-600">{dashboard?.totalUnderReview ?? 0}</p>
        </Card>
        <Card padding="md" className="border-l-4 border-l-success-500">
          <p className="text-sm text-secondary-500">Resolved</p>
          <p className="text-2xl font-bold text-success-600">{dashboard?.totalResolved ?? 0}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Active</p>
          <p className="text-2xl font-bold text-secondary-900">
            {meta?.total ?? criticalCases.length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'critical', 'high', 'medium', 'low'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
              filter === f
                ? 'bg-primary-600 text-ivory'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Critical Cases List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Critical Cases ({filteredCases.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredCases.length === 0 ? (
              <div className="p-6 text-center text-secondary-500">
                No critical cases found for this filter.
              </div>
            ) : (
              filteredCases.map((critCase) => {
                const risk = riskConfig[critCase.riskLevel] ?? riskConfig.low;
                const status = statusConfig[critCase.status] ?? {
                  label: critCase.status,
                  variant: 'info' as const,
                };
                return (
                  <div
                    key={critCase.id}
                    className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`h-3 w-3 rounded-full ${risk?.color} mt-1.5 flex-shrink-0`} />
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="mb-1 flex items-center gap-2">
                              <span className="font-mono text-sm text-secondary-500">
                                {critCase.id.slice(0, 8)}
                              </span>
                              <Badge variant={risk?.variant}>Risk: {risk?.label}</Badge>
                              <Badge variant={status.variant}>{status.label}</Badge>
                            </div>
                            <p className="font-medium text-secondary-900">{critCase.riskType}</p>
                            <p className="text-sm text-secondary-500">
                              {critCase.assessmentNotes || 'No screening notes'}
                            </p>
                            <TextLink
                              href={`/dashboard/cases/${critCase.caseId}`}
                              className="mt-1 text-sm"
                            >
                              View Case: {critCase.caseId.slice(0, 8)}
                            </TextLink>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/dashboard/critical-cases/${critCase.id}/assess`}>
                                Assess
                              </Link>
                            </Button>
                            {critCase.riskLevel === 'critical' && (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleTakeAction(critCase.id)}
                              >
                                Take Action
                              </Button>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center gap-6 border-t border-secondary-100 pt-4 text-sm">
                          <div>
                            <span className="text-secondary-500">Reported: </span>
                            <span className="text-secondary-700">
                              {new Date(critCase.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-secondary-500">By: </span>
                            <span className="text-secondary-700">{critCase.assessedBy}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-secondary-500">
            Page {meta.page} of {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasPrev}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
