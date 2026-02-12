'use client';

import { useState } from 'react';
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

const assessments = [
  {
    id: 'ASSESS-001',
    name: 'PHQ-9 Depression Screening',
    type: 'Clinical',
    questions: 9,
    status: 'active',
    usageCount: 3456,
    lastUsed: 'Jan 29, 2025',
  },
  {
    id: 'ASSESS-002',
    name: 'GAD-7 Anxiety Assessment',
    type: 'Clinical',
    questions: 7,
    status: 'active',
    usageCount: 2890,
    lastUsed: 'Jan 29, 2025',
  },
  {
    id: 'ASSESS-003',
    name: 'Workplace Stress Inventory',
    type: 'Self-Assessment',
    questions: 15,
    status: 'active',
    usageCount: 1567,
    lastUsed: 'Jan 28, 2025',
  },
  {
    id: 'ASSESS-004',
    name: 'Work-Life Balance Check',
    type: 'Self-Assessment',
    questions: 10,
    status: 'active',
    usageCount: 1234,
    lastUsed: 'Jan 28, 2025',
  },
  {
    id: 'ASSESS-005',
    name: 'Substance Use Screening (CAGE)',
    type: 'Clinical',
    questions: 4,
    status: 'active',
    usageCount: 892,
    lastUsed: 'Jan 27, 2025',
  },
  {
    id: 'ASSESS-006',
    name: 'Employee Engagement Survey',
    type: 'Organizational',
    questions: 20,
    status: 'draft',
    usageCount: 0,
    lastUsed: null,
  },
];

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  draft: { label: 'Draft', variant: 'secondary' as const },
  archived: { label: 'Archived', variant: 'secondary' as const },
};

const typeConfig = {
  Clinical: { variant: 'danger' as const },
  'Self-Assessment': { variant: 'info' as const },
  Organizational: { variant: 'warning' as const },
};

export default function AssessmentsSettingsPage() {
  const [filter, setFilter] = useState('all');
  const { addToast } = useToast();

  const filteredAssessments = filter === 'all'
    ? assessments
    : assessments.filter(a => a.status === filter);

  const handleCreateAssessment = () => {
    addToast({
      type: 'info',
      title: 'Create assessment',
      message: 'Assessment creation wizard would open here.',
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
      title: 'Edit assessment',
      message: `Opening editor for "${name}"...`,
    });
  };

  const handlePublish = (name: string) => {
    addToast({
      type: 'success',
      title: 'Assessment published',
      message: `"${name}" is now available for use.`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment Library"
        description="Manage clinical and self-assessment tools"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Assessments' },
        ]}
        actions={
          <Button onClick={handleCreateAssessment}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Assessment
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Assessments</p>
          <p className="text-2xl font-bold text-secondary-900">{assessments.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">{assessments.filter(a => a.status === 'active').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Uses</p>
          <p className="text-2xl font-bold text-primary-600">{assessments.reduce((acc, a) => acc + a.usageCount, 0).toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Types</p>
          <p className="text-2xl font-bold text-secondary-900">3</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'active', 'draft'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filter === f
                ? 'bg-primary-600 text-white'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Assessments List */}
      <Card>
        <CardHeader>
          <CardTitle>Assessments ({filteredAssessments.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredAssessments.map(assessment => {
              const status = statusConfig[assessment.status as keyof typeof statusConfig];
              const type = typeConfig[assessment.type as keyof typeof typeConfig];
              return (
                <div key={assessment.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-secondary-500">{assessment.id}</span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                        <Badge variant={type.variant}>{assessment.type}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">{assessment.name}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-secondary-500">
                        <span>{assessment.questions} questions</span>
                        <span>{assessment.usageCount.toLocaleString()} uses</span>
                        {assessment.lastUsed && <span>Last used: {assessment.lastUsed}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handlePreview(assessment.name)}>Preview</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(assessment.name)}>Edit</Button>
                      {assessment.status === 'draft' && (
                        <Button size="sm" onClick={() => handlePublish(assessment.name)}>Publish</Button>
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
