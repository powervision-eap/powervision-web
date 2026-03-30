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
import { useToast } from '@/stores/ui-store';
import { hotlineService, type HotlineLog } from '@/lib/services';
import { formatRefValue, useModulePermissions } from '@/hooks';
import { getErrorMessage } from '@/lib/api';
import type { PaginatedResponse } from '@/lib/api';

const statusConfig: Record<string, { label: string; variant: 'warning' | 'success' | 'danger' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  open: { label: 'Open', variant: 'warning' },
  resolved: { label: 'Resolved', variant: 'success' },
  escalated: { label: 'Escalated', variant: 'danger' },
};

export default function ExceptionsPage() {
  const [filter, setFilter] = useState('all');
  const [exceptions, setExceptions] = useState<HotlineLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<HotlineLog>['meta'] | null>(null);
  const { addToast } = useToast();
  const { canUpdate } = useModulePermissions('hotline_portal');

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await hotlineService.getLateLogs({ page, limit: 10 });
        if (!cancelled) {
          setExceptions(response.data.data);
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
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [page]);

  const filteredExceptions =
    filter === 'all' ? exceptions : exceptions.filter((e) => e.status === filter);

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Exceptions report is being exported to CSV.',
    });
  };

  const handleApprove = async (id: string, name: string) => {
    try {
      await hotlineService.update(id, { status: 'resolved' });
      setExceptions((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: 'resolved' as const } : e)),
      );
      addToast({
        type: 'success',
        title: 'Exception approved',
        message: `Exception for ${name} has been approved.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
    }
  };

  const handleDeny = async (id: string, name: string) => {
    try {
      await hotlineService.update(id, { status: 'escalated' });
      setExceptions((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: 'escalated' as const } : e)),
      );
      addToast({
        type: 'warning',
        title: 'Exception denied',
        message: `Exception for ${name} has been denied.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error',
        message: getErrorMessage(err),
      });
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
        title="Exception Reports"
        description="Review and manage late log exceptions"
        breadcrumbs={[{ label: 'Hotline', href: '/dashboard/hotline' }, { label: 'Exceptions' }]}
        actions={
          <Button variant="outline" size="sm" onClick={handleExport}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Export
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Exceptions</p>
          <p className="text-2xl font-bold text-secondary-900">
            {meta?.total ?? exceptions.length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending Review</p>
          <p className="text-2xl font-bold text-warning-600">
            {exceptions.filter((e) => e.status === 'pending' || e.status === 'open').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Resolved</p>
          <p className="text-2xl font-bold text-success-600">
            {exceptions.filter((e) => e.status === 'resolved').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Escalated</p>
          <p className="text-2xl font-bold text-danger-600">
            {exceptions.filter((e) => e.status === 'escalated').length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'pending', 'resolved', 'escalated'].map((f) => (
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

      {/* Exceptions List */}
      <Card>
        <CardHeader>
          <CardTitle>Exceptions ({filteredExceptions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredExceptions.length === 0 ? (
              <div className="p-6 text-center text-secondary-500">
                No exceptions found for this filter.
              </div>
            ) : (
              filteredExceptions.map((exception) => {
                const status = statusConfig[exception.status] ?? {
                  label: exception.status,
                  variant: 'warning' as const,
                };
                return (
                  <div
                    key={exception.id}
                    className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <Badge variant={exception.callType === 'crisis' ? 'danger' : 'secondary'}>
                            {formatRefValue(exception.callType)}
                          </Badge>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </div>
                        <p className="font-medium text-secondary-900">{exception.callerName}</p>
                        <p className="text-sm text-secondary-500">{exception.callerPhone}</p>
                        <p className="mt-2 text-secondary-700">{exception.summary}</p>
                        <div className="mt-3 flex items-center gap-4 text-sm text-secondary-500">
                          <span>Logged: {new Date(exception.createdAt).toLocaleString()}</span>
                          {exception.caseId && (
                            <TextLink href={`/dashboard/cases/${exception.caseId}`}>
                              Case: {exception.caseId.slice(0, 8)}
                            </TextLink>
                          )}
                        </div>
                      </div>
                      {(exception.status === 'pending' || exception.status === 'open') &&
                        canUpdate && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-danger-200 text-danger-600 hover:bg-danger-50"
                              onClick={() => handleDeny(exception.id, exception.callerName)}
                            >
                              Deny
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(exception.id, exception.callerName)}
                            >
                              Approve
                            </Button>
                          </div>
                        )}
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
