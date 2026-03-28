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
import { useToast } from '@/stores/ui-store';
import { assessmentsService, AssessmentTemplate } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  draft: { label: 'Draft', variant: 'secondary' as const },
  archived: { label: 'Archived', variant: 'secondary' as const },
};

const typeConfig = {
  Clinical: { variant: 'danger' as const },
  'Self-Screening': { variant: 'info' as const },
  Organizational: { variant: 'warning' as const },
};

export default function AssessmentsSettingsPage() {
  const [filter, setFilter] = useState('all');
  const { addToast } = useToast();
  const [assessments, setAssessments] = useState<AssessmentTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { canCreate, canUpdate } = useModulePermissions('assessments');

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await assessmentsService.getTemplates();
        if (!cancelled) {
          setAssessments(response.data.data);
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

  const filteredAssessments =
    filter === 'all'
      ? assessments
      : assessments.filter((a) => (a.isActive ? 'active' : 'draft') === filter);

  const handleCreateAssessment = () => {
    addToast({
      type: 'info',
      title: 'Create screening',
      message: 'Screening creation wizard would open here.',
    });
  };

  const handlePreview = (name: string) => {
    addToast({
      type: 'info',
      title: 'Preview mode',
      message: `Opening preview for "${name}"...`,
    });
  };

  const handleEdit = (name: string) => {
    addToast({
      type: 'info',
      title: 'Edit screening',
      message: `Opening editor for "${name}"...`,
    });
  };

  const handlePublish = (name: string) => {
    addToast({
      type: 'success',
      title: 'Screening published',
      message: `"${name}" is now available for use.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Screening Library"
        description="Manage clinical and self-screening tools"
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Screenings' }]}
        actions={
          canCreate ? (
            <Button onClick={handleCreateAssessment}>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Screening
            </Button>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Screenings</p>
          <p className="text-2xl font-bold text-secondary-900">{assessments.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">
            {assessments.filter((a) => a.isActive).length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Inactive</p>
          <p className="text-2xl font-bold text-warning-600">
            {assessments.filter((a) => !a.isActive).length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Types</p>
          <p className="text-2xl font-bold text-secondary-900">
            {new Set(assessments.map((a) => a.type)).size}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'active', 'draft'].map((f) => (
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

      {/* Screenings List */}
      <Card>
        <CardHeader>
          <CardTitle>Screenings ({filteredAssessments.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredAssessments.map((assessment) => {
              const statusKey = assessment.isActive ? 'active' : 'draft';
              const status = statusConfig[statusKey];
              const type = typeConfig[assessment.type as keyof typeof typeConfig] ?? {
                variant: 'secondary' as const,
              };
              return (
                <div
                  key={assessment.id}
                  className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono text-sm text-secondary-500">
                          {assessment.id.slice(0, 12)}
                        </span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <Badge variant={type.variant}>{assessment.type}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">{assessment.name}</p>
                      <div className="mt-2 flex items-center gap-4 text-sm text-secondary-500">
                        <span>{assessment.questions.length} questions</span>
                        {assessment.description && <span>{assessment.description}</span>}
                        <span>Updated: {new Date(assessment.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePreview(assessment.name)}
                      >
                        Preview
                      </Button>
                      {canUpdate && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(assessment.name)}
                        >
                          Edit
                        </Button>
                      )}
                      {!assessment.isActive && canUpdate && (
                        <Button size="sm" onClick={() => handlePublish(assessment.name)}>
                          Publish
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings">Back to Settings</Link>
        </Button>
      </div>
    </div>
  );
}
