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
} from '@/components/ui';
import { surveysService, Survey } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

const statusConfig = {
  pending: { label: 'Pending', variant: 'warning' as const },
  completed: { label: 'Completed', variant: 'success' as const },
  active: { label: 'Active', variant: 'success' as const },
  draft: { label: 'Draft', variant: 'secondary' as const },
  paused: { label: 'Paused', variant: 'warning' as const },
  closed: { label: 'Closed', variant: 'secondary' as const },
};

export default function SurveysPage() {
  const [filter, setFilter] = useState('all');
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { canCreate } = useModulePermissions('feedbacks');

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await surveysService.getPending();
        if (!cancelled) {
          setSurveys(response.data.data);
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
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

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

  const filteredSurveys = filter === 'all' ? surveys : surveys.filter((s) => s.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Surveys"
        description="Manage satisfaction surveys and feedback forms"
        breadcrumbs={[{ label: 'Reports', href: '/dashboard/reports' }, { label: 'Surveys' }]}
        actions={
          canCreate ? (
            <Button>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Survey
            </Button>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Surveys</p>
          <p className="text-2xl font-bold text-secondary-900">{surveys.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending</p>
          <p className="text-2xl font-bold text-warning-600">
            {surveys.filter((s) => s.status === 'pending').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completed</p>
          <p className="text-2xl font-bold text-success-600">
            {surveys.filter((s) => s.status === 'completed').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Avg Rating</p>
          <p className="text-2xl font-bold text-primary-600">
            {surveys.filter((s) => s.rating > 0).length > 0
              ? (
                  surveys.filter((s) => s.rating > 0).reduce((acc, s) => acc + s.rating, 0) /
                  surveys.filter((s) => s.rating > 0).length
                ).toFixed(1)
              : 'N/A'}
            /5
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'pending', 'completed'].map((f) => (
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

      {/* Surveys List */}
      <Card>
        <CardHeader>
          <CardTitle>Surveys ({filteredSurveys.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredSurveys.map((survey) => {
              const status =
                statusConfig[survey.status as keyof typeof statusConfig] ?? statusConfig.pending;
              return (
                <div
                  key={survey.id}
                  className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono text-sm text-secondary-500">
                          {survey.id.slice(0, 12)}
                        </span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">Session: {survey.sessionId}</p>
                      <div className="mt-2 flex items-center gap-4 text-sm text-secondary-500">
                        {survey.rating > 0 && (
                          <span className="flex items-center gap-1">
                            <svg
                              className="h-4 w-4 text-warning-500"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            {survey.rating}
                          </span>
                        )}
                        {survey.feedback && <span>{survey.feedback}</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-secondary-500">
                        {survey.completedAt
                          ? `Completed: ${new Date(survey.completedAt).toLocaleDateString()}`
                          : `Created: ${new Date(survey.createdAt).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-secondary-100 pt-4">
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/dashboard/reports/survey-results">View Results</Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
