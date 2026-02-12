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

const emailTemplates = [
  {
    id: 'TPL-001',
    name: 'Welcome Email',
    category: 'Onboarding',
    subject: 'Welcome to Your Employee Assistance Program',
    status: 'active',
    lastEdited: 'Jan 15, 2025',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-002',
    name: 'Appointment Confirmation',
    category: 'Scheduling',
    subject: 'Your Appointment is Confirmed',
    status: 'active',
    lastEdited: 'Jan 20, 2025',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-003',
    name: 'Appointment Reminder',
    category: 'Scheduling',
    subject: 'Reminder: Your Appointment Tomorrow',
    status: 'active',
    lastEdited: 'Jan 18, 2025',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-004',
    name: 'Session Follow-up',
    category: 'Care',
    subject: 'How Are You Feeling?',
    status: 'active',
    lastEdited: 'Jan 12, 2025',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-005',
    name: 'Satisfaction Survey',
    category: 'Feedback',
    subject: 'We Value Your Feedback',
    status: 'active',
    lastEdited: 'Jan 10, 2025',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-006',
    name: 'Password Reset',
    category: 'Security',
    subject: 'Reset Your Password',
    status: 'active',
    lastEdited: 'Dec 20, 2024',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-007',
    name: 'Account Activation',
    category: 'Onboarding',
    subject: 'Activate Your EAP Account',
    status: 'active',
    lastEdited: 'Dec 15, 2024',
    editedBy: 'Admin',
  },
  {
    id: 'TPL-008',
    name: 'Crisis Resources',
    category: 'Care',
    subject: 'Important Resources for You',
    status: 'draft',
    lastEdited: 'Jan 25, 2025',
    editedBy: 'Admin',
  },
];

const categoryConfig: Record<string, { variant: 'default' | 'success' | 'warning' | 'info' | 'danger' | 'secondary' }> = {
  Onboarding: { variant: 'default' },
  Scheduling: { variant: 'info' },
  Care: { variant: 'success' },
  Feedback: { variant: 'warning' },
  Security: { variant: 'danger' },
};

export default function EmailTemplatesPage() {
  const [filter, setFilter] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const categories = ['all', ...new Set(emailTemplates.map(t => t.category))];

  const filteredTemplates = filter === 'all'
    ? emailTemplates
    : emailTemplates.filter(t => t.category === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Email Templates"
        description="Manage automated email notifications"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Email Templates' },
        ]}
        actions={
          <Button>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Template
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Templates</p>
          <p className="text-2xl font-bold text-secondary-900">{emailTemplates.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">{emailTemplates.filter(t => t.status === 'active').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Drafts</p>
          <p className="text-2xl font-bold text-warning-600">{emailTemplates.filter(t => t.status === 'draft').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Categories</p>
          <p className="text-2xl font-bold text-secondary-900">{new Set(emailTemplates.map(t => t.category)).size}</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filter === cat
                ? 'bg-primary-600 text-white'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {cat === 'all' ? 'All' : cat}
          </button>
        ))}
      </div>

      {/* Templates List */}
      <Card>
        <CardHeader>
          <CardTitle>Templates ({filteredTemplates.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredTemplates.map(template => {
              const category = categoryConfig[template.category] || { variant: 'secondary' as const };
              return (
                <div
                  key={template.id}
                  className={`p-6 hover:bg-secondary-50/50 transition-all duration-200 cursor-pointer ${
                    selectedTemplate === template.id ? 'bg-primary-50' : ''
                  }`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={category.variant}>{template.category}</Badge>
                        {template.status === 'draft' && (
                          <Badge variant="warning">Draft</Badge>
                        )}
                      </div>
                      <p className="font-medium text-secondary-900">{template.name}</p>
                      <p className="text-sm text-secondary-500 mt-1">Subject: {template.subject}</p>
                      <p className="text-xs text-secondary-400 mt-2">
                        Last edited: {template.lastEdited} by {template.editedBy}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">Preview</Button>
                      <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Template Variables Reference */}
      <Card>
        <CardHeader>
          <CardTitle>Available Variables</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-secondary-500 mb-4">Use these variables in your templates. They will be replaced with actual values when emails are sent.</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              '{{user.firstName}}',
              '{{user.lastName}}',
              '{{user.email}}',
              '{{account.name}}',
              '{{appointment.date}}',
              '{{appointment.time}}',
              '{{provider.name}}',
              '{{portal.url}}',
            ].map(variable => (
              <code
                key={variable}
                className="px-3 py-2 bg-secondary-100 rounded-lg text-sm text-secondary-700 font-mono"
              >
                {variable}
              </code>
            ))}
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
