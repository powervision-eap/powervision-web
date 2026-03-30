'use client';

import { useState, useEffect } from 'react';
import { useModulePermissions } from '@/hooks/usePermission';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  NativeSelect,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { surveysService, SurveyResult } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

export default function SurveyResultsPage() {
  const { canRead } = useModulePermissions('feedbacks');
  const [dateRange, setDateRange] = useState('all');
  const [results, setResults] = useState<SurveyResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await surveysService.getResults({
          period: dateRange !== 'all' ? dateRange : undefined,
        });
        if (!cancelled) {
          setResults(response.data.data);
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
  }, [dateRange]);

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

  if (error || !results) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'No data available'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const handleExport = () => {
    try {
      setIsExporting(true);
      addToast({
        type: 'info',
        title: 'Export not available',
        message: 'Survey export functionality will be available in the next release.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Survey Results"
        description="Satisfaction survey analytics"
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Surveys', href: '/dashboard/reports/surveys' },
          { label: 'Results' },
        ]}
        actions={
          <div className="flex gap-3">
            <NativeSelect
              aria-label="Select date range"
              selectSize="sm"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="all">All Time</option>
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last Quarter</option>
            </NativeSelect>
            {canRead && (
              <Button variant="outline" onClick={handleExport} disabled={isExporting}>
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                {isExporting ? 'Exporting...' : 'Export'}
              </Button>
            )}
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Surveys</p>
          <p className="text-2xl font-bold text-secondary-900">
            {results.totalSurveys.toLocaleString()}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Average Rating</p>
          <div className="flex items-center gap-2">
            <p className="text-2xl font-bold text-success-600">
              {results.averageRating.toFixed(1)}
            </p>
            <span className="text-secondary-500">/5</span>
          </div>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completed</p>
          <p className="text-2xl font-bold text-primary-600">
            {results.completedSurveys.toLocaleString()}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completion Rate</p>
          <p className="text-2xl font-bold text-success-600">
            {results.totalSurveys > 0
              ? ((results.completedSurveys / results.totalSurveys) * 100).toFixed(0)
              : 0}
            %
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Rating Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {results.ratingDistribution.map((item) => {
                const percentage =
                  results.completedSurveys > 0
                    ? ((item.count / results.completedSurveys) * 100).toFixed(0)
                    : 0;
                return (
                  <div key={item.rating} className="flex items-center gap-3">
                    <span className="w-8 text-sm font-medium text-secondary-700">
                      {item.rating}★
                    </span>
                    <div className="h-6 flex-1 overflow-hidden rounded-lg bg-secondary-100">
                      <div
                        className={`h-full rounded-lg ${
                          item.rating >= 4
                            ? 'bg-success-500'
                            : item.rating === 3
                              ? 'bg-warning-500'
                              : 'bg-danger-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-16 text-right text-sm text-secondary-600">{item.count}</span>
                    <span className="w-12 text-right text-sm font-medium text-secondary-700">
                      {percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* By Provider */}
        <Card>
          <CardHeader>
            <CardTitle>Results by Provider</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results.byProvider.map((provider) => (
                <div
                  key={provider.providerId}
                  className="border-b border-secondary-100 pb-4 last:border-0 last:pb-0"
                >
                  <p className="mb-2 text-sm font-medium text-secondary-900">
                    {provider.providerName}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-secondary-900">
                        {provider.avgRating.toFixed(1)}
                      </span>
                      <span className="text-secondary-500">/5</span>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <svg
                            key={star}
                            className={`h-4 w-4 ${star <= Math.round(provider.avgRating) ? 'text-warning-500' : 'text-secondary-200'}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-secondary-500">{provider.count} surveys</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/dashboard/reports/surveys">Back to Surveys</Link>
        </Button>
        <Button>Download Full Report</Button>
      </div>
    </div>
  );
}
