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
  const [summary, setSummary] = useState<LoginHistorySummary>({ totalLogins: 0, failedAttempts: 0, uniqueLocations: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await api.get<{ data: LoginEvent[]; meta?: { total: number; hasNext: boolean }; summary?: LoginHistorySummary }>('/api/v1/auth/login-history', { params: { page, limit: 20 } });
        if (page === 1) {
          setLoginHistory(response.data.data);
        } else {
          setLoginHistory(prev => [...prev, ...response.data.data]);
        }
        if (response.data.summary) {
          setSummary(response.data.summary);
        } else {
          // Derive summary from data
          const events = page === 1 ? response.data.data : loginHistory;
          setSummary({
            totalLogins: events.filter(e => e.status === 'success').length,
            failedAttempts: events.filter(e => e.status === 'failed').length,
            uniqueLocations: new Set(events.map(e => e.location).filter(l => l !== 'Unknown')).size,
          });
        }
        setHasMore(response.data.meta?.hasNext ?? false);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, [page]);

  if (isLoading && loginHistory.length === 0) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 bg-secondary-200 rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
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
          <Button variant="outline" size="sm">Download Log</Button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Logins</p>
          <p className="text-2xl font-bold text-secondary-900 mt-1">{summary.totalLogins}</p>
          <p className="text-xs text-secondary-400 mt-1">Last 30 days</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Failed Attempts</p>
          <p className="text-2xl font-bold text-danger-600 mt-1">{summary.failedAttempts}</p>
          <p className="text-xs text-secondary-400 mt-1">Last 30 days</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Unique Locations</p>
          <p className="text-2xl font-bold text-secondary-900 mt-1">{summary.uniqueLocations}</p>
          <p className="text-xs text-secondary-400 mt-1">Last 30 days</p>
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
                    'px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200',
                    event.status === 'failed' && 'bg-danger-50/30'
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold mt-0.5',
                        event.status === 'success' && 'bg-success-100 text-success-600',
                        event.status === 'failed' && 'bg-danger-100 text-danger-600',
                        event.status === 'info' && 'bg-info-100 text-info-600'
                      )}>
                        {status.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-secondary-900">{event.action}</p>
                          <Badge variant={status.variant} size="sm">
                            {event.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-secondary-500 mt-1">{event.device}</p>
                        <p className="text-xs text-secondary-400 mt-1">
                          {event.location} · IP: {event.ip}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-secondary-500 whitespace-nowrap">{event.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
        {hasMore && (
          <div className="px-6 py-4 border-t-2 border-secondary-100 bg-secondary-50/30 text-center">
            <Button variant="ghost" size="sm" onClick={() => setPage(p => p + 1)} disabled={isLoading}>
              {isLoading ? 'Loading...' : 'Load More'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
