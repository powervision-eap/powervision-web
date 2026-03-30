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
} from '@/components/ui';
import { cn } from '@/lib/cn';
import api, { getErrorMessage } from '@/lib/api';

interface LoginEvent {
  id: string | number;
  action: string;
  device: string;
  location: string;
  ip: string;
  timestamp: string;
  status: 'success' | 'failed' | 'info';
}

interface LoginHistorySummary {
  totalLogins: number;
  failedAttempts: number;
  uniqueLocations: number;
}

const statusConfig = {
  success: { variant: 'success' as const, icon: '✓' },
  failed: { variant: 'danger' as const, icon: '✕' },
  info: { variant: 'info' as const, icon: 'i' },
};

export default function LoginHistoryPage() {
  const [loginHistory, setLoginHistory] = useState<LoginEvent[]>([]);
  const [summary, setSummary] = useState<LoginHistorySummary>({
    totalLogins: 0,
    failedAttempts: 0,
    uniqueLocations: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await api.get<{
          data: LoginEvent[];
          meta?: { total: number; hasNext: boolean };
          summary?: LoginHistorySummary;
        }>('/api/v1/auth/login-history', { params: { page, limit: 20 } });
        if (page === 1) {
          if (!cancelled) {
            setLoginHistory(response.data.data);
          }
        } else {
          if (!cancelled) {
            setLoginHistory((prev) => [...prev, ...response.data.data]);
          }
        }
        if (response.data.summary) {
          if (!cancelled) {
            setSummary(response.data.summary);
          }
        } else {
          // Derive summary from all loaded data (current page + previously loaded pages)
          const newEvents = response.data.data || [];
          const allEvents = page === 1 ? newEvents : [...loginHistory, ...newEvents];
          if (allEvents.length > 0) {
            setSummary({
              totalLogins: allEvents.filter((e) => e.status === 'success').length,
              failedAttempts: allEvents.filter((e) => e.status === 'failed').length,
              uniqueLocations: new Set(
                allEvents.map((e) => e.location).filter((l) => l !== 'Unknown'),
              ).size,
            });
          }
        }
        if (!cancelled) {
          setHasMore(response.data.meta?.hasNext ?? false);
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
    }
    void fetchData(); // Explicitly ignored - React useEffect cleanup not needed for this fetch
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]); // loginHistory intentionally omitted — reading stale value is correct for cross-page accumulation

  if (isLoading && loginHistory.length === 0) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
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

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Login History"
        description="Review recent account activity"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Security', href: '/dashboard/settings' },
          { label: 'History' },
        ]}
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled
            className="cursor-not-allowed opacity-50"
            title="Coming soon"
          >
            Download Log
          </Button>
        }
      />

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Logins</p>
          <p className="mt-1 text-2xl font-bold text-secondary-900">{summary.totalLogins}</p>
          <p className="mt-1 text-xs text-secondary-400">Last 30 days</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Failed Attempts</p>
          <p className="mt-1 text-2xl font-bold text-danger-600">{summary.failedAttempts}</p>
          <p className="mt-1 text-xs text-secondary-400">Last 30 days</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Unique Locations</p>
          <p className="mt-1 text-2xl font-bold text-secondary-900">{summary.uniqueLocations}</p>
          <p className="mt-1 text-xs text-secondary-400">Last 30 days</p>
        </Card>
      </div>

      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {loginHistory.map((event) => {
              const status = statusConfig[event.status];
              return (
                <div
                  key={event.id}
                  className={cn(
                    'px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50',
                    event.status === 'failed' && 'bg-danger-50/30',
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold',
                          event.status === 'success' && 'bg-success-100 text-success-600',
                          event.status === 'failed' && 'bg-danger-100 text-danger-600',
                          event.status === 'info' && 'bg-info-100 text-info-600',
                        )}
                      >
                        {status.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-secondary-900">{event.action}</p>
                          <Badge variant={status.variant} size="sm">
                            {event.status}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-secondary-500">{event.device}</p>
                        <p className="mt-1 text-xs text-secondary-400">
                          {event.location} · IP: {event.ip}
                        </p>
                      </div>
                    </div>
                    <p className="whitespace-nowrap text-sm text-secondary-500">
                      {event.timestamp}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
        {hasMore && (
          <div className="border-t-2 border-secondary-100 bg-secondary-50/30 px-6 py-4 text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage((p) => p + 1)}
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Load More'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
