'use client';

import { useState, useEffect } from 'react';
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
import { casesService, Case } from '@/lib/services';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

const statusConfig: Record<
  string,
  { label: string; variant: 'success' | 'warning' | 'secondary' | 'danger' }
> = {
  open: { label: 'Open', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'success' },
  closed: { label: 'Closed', variant: 'secondary' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

const priorityConfig: Record<
  string,
  { label: string; variant: 'danger' | 'warning' | 'secondary' | 'info' }
> = {
  urgent: { label: 'Urgent', variant: 'danger' },
  high: { label: 'High', variant: 'danger' },
  normal: { label: 'Normal', variant: 'info' },
  low: { label: 'Low', variant: 'secondary' },
};

export default function ProviderCasesPage() {
  const [filter, setFilter] = useState('all');
  const [cases, setCases] = useState<Case[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Case>['meta'] | null>(null);
  const { canCreate } = useModulePermissions('session_log');

  useEffect(() => {
    let cancelled = false;
    const fetchCases = async () => {
      try {
        setIsLoading(true);
        const response = await casesService.list({ page, limit: 20 });
        if (!cancelled) {
          setCases(response.data.data);
          setMeta(response.data.meta);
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
    void fetchCases();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const filteredCases = filter === 'all' ? cases : cases.filter((c) => c.status === filter);

  const activeCases = cases.filter((c) => c.status === 'open' || c.status === 'in_progress');
  const highPriority = cases.filter((c) => c.priority === 'high' || c.priority === 'urgent');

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
        title="My Cases"
        description="Manage your assigned cases"
        breadcrumbs={[{ label: 'Providers', href: '/dashboard/providers' }, { label: 'My Cases' }]}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-secondary-900">{activeCases.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">High Priority</p>
          <p className="text-2xl font-bold text-danger-600">{highPriority.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Cases</p>
          <p className="text-2xl font-bold text-primary-600">{meta?.total ?? cases.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Closed</p>
          <p className="text-2xl font-bold text-warning-600">
            {cases.filter((c) => c.status === 'closed').length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'open', 'in_progress', 'closed', 'cancelled'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
              filter === f
                ? 'bg-primary-600 text-ivory'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {f === 'all'
              ? 'All'
              : f === 'in_progress'
                ? 'In Progress'
                : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Cases List */}
      <Card>
        <CardHeader>
          <CardTitle>Cases ({filteredCases.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredCases.length > 0 ? (
              filteredCases.map((caseItem) => {
                const status = statusConfig[caseItem.status] ?? statusConfig.open;
                const priority = priorityConfig[caseItem.priority] ?? priorityConfig.low;
                return (
                  <div
                    key={caseItem.id}
                    className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="mb-1 flex items-center gap-2">
                          <TextLink
                            href={`/dashboard/providers/cases/${caseItem.id}`}
                            className="font-mono font-medium"
                          >
                            {caseItem.caseNumber}
                          </TextLink>
                          <Badge variant={status?.variant}>{status?.label}</Badge>
                          <Badge variant={priority?.variant}>Priority: {priority?.label}</Badge>
                        </div>
                        <p className="font-medium text-secondary-900">{caseItem.summary}</p>
                        <p className="text-sm text-secondary-500">
                          {caseItem.categoryCode ?? 'No category'}{' '}
                          {caseItem.subcategoryCode ? `- ${caseItem.subcategoryCode}` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-secondary-500">Sessions</p>
                        <p className="font-medium text-secondary-900">
                          {caseItem.sessionsUsed} / {caseItem.sessionLimit}
                        </p>
                        <div className="mt-1 h-2 w-24 overflow-hidden rounded-full bg-secondary-100">
                          <div
                            className="h-full rounded-full bg-primary-500"
                            style={{
                              width: `${caseItem.sessionLimit > 0 ? (caseItem.sessionsUsed / caseItem.sessionLimit) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-secondary-100 pt-4">
                      <div className="flex items-center gap-6 text-sm">
                        <div>
                          <span className="text-secondary-500">Opened: </span>
                          <span className="text-secondary-700">
                            {new Date(caseItem.openedAt).toLocaleDateString()}
                          </span>
                        </div>
                        {caseItem.closedAt && (
                          <div>
                            <span className="text-secondary-500">Closed: </span>
                            <span className="text-secondary-700">
                              {new Date(caseItem.closedAt).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                          <TextLink href={`/dashboard/providers/cases/${caseItem.id}/notes`}>
                            Notes
                          </TextLink>
                        </Button>
                        {canCreate && (
                          <Button size="sm" asChild>
                            <TextLink
                              href={`/dashboard/providers/sessions/log?case=${caseItem.id}`}
                            >
                              Log Session
                            </TextLink>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-secondary-500">
                No cases found matching the current filter
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-secondary-500">
            Showing {cases.length} of {meta.total} cases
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
