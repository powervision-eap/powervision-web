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
import { emailTemplatesService, EmailTemplate } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useModulePermissions } from '@/hooks/usePermission';

// Derive a human-readable category from the template code prefix.
// e.g. 'welcome_email' → 'Welcome', 'otp_code' → 'Otp', 'password_reset' → 'Password'
function getCategoryFromCode(code: string): string {
  const prefix = code.split('_')[0] ?? code;
  return prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
}

const categoryVariants: Record<
  string,
  { variant: 'default' | 'success' | 'warning' | 'info' | 'danger' | 'secondary' }
> = {
  Welcome: { variant: 'default' },
  Otp: { variant: 'danger' },
  Password: { variant: 'danger' },
  Appointment: { variant: 'info' },
  Session: { variant: 'info' },
  Account: { variant: 'success' },
  Invite: { variant: 'default' },
  Survey: { variant: 'warning' },
};

export default function EmailTemplatesPage() {
  const [filter, setFilter] = useState('all');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { canCreate, canUpdate } = useModulePermissions('settings_management');

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await emailTemplatesService.list();
        if (!cancelled) {
          setEmailTemplates(response.data.data);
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

  const categories = ['all', ...new Set(emailTemplates.map((t) => getCategoryFromCode(t.code)))];

  const filteredTemplates =
    filter === 'all'
      ? emailTemplates
      : emailTemplates.filter((t) => getCategoryFromCode(t.code) === filter);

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
          canCreate ? (
            <Button asChild>
              <Link href="/dashboard/settings/email-templates/new">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Create Template
              </Link>
            </Button>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Templates</p>
          <p className="text-2xl font-bold text-secondary-900">{emailTemplates.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">
            {emailTemplates.filter((t) => t.isActive).length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Inactive</p>
          <p className="text-2xl font-bold text-warning-600">
            {emailTemplates.filter((t) => !t.isActive).length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Categories</p>
          <p className="text-2xl font-bold text-secondary-900">
            {new Set(emailTemplates.map((t) => getCategoryFromCode(t.code))).size}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
              filter === cat
                ? 'bg-primary-600 text-ivory'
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
            {filteredTemplates.map((template) => {
              const cat = getCategoryFromCode(template.code);
              const category = categoryVariants[cat] ?? { variant: 'secondary' as const };
              return (
                <div
                  key={template.id}
                  className={`cursor-pointer p-6 transition-all duration-200 hover:bg-secondary-50/50 ${
                    selectedTemplate === template.id ? 'bg-primary-50' : ''
                  }`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <Badge variant={category.variant}>{cat}</Badge>
                        {!template.isActive && <Badge variant="warning">Inactive</Badge>}
                      </div>
                      <p className="font-medium text-secondary-900">{template.name}</p>
                      <p className="mt-1 text-sm text-secondary-500">Subject: {template.subject}</p>
                      <p className="mt-2 text-xs text-secondary-400">
                        Last edited: {new Date(template.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {canUpdate && (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/settings/email-templates/${template.id}/edit`}>
                            Preview &amp; Edit
                          </Link>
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

      {/* Template Variables Reference */}
      <Card>
        <CardHeader>
          <CardTitle>Available Variables</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-secondary-500">
            Use these variables in your templates. They will be replaced with actual values when
            emails are sent.
          </p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from(new Set(emailTemplates.flatMap((t) => t.variables))).length > 0
              ? Array.from(new Set(emailTemplates.flatMap((t) => t.variables))).map((variable) => (
                  <code
                    key={variable}
                    className="rounded-lg bg-secondary-100 px-3 py-2 font-mono text-sm text-secondary-700"
                  >
                    {`{{${variable}}}`}
                  </code>
                ))
              : [
                  '{{user.firstName}}',
                  '{{user.lastName}}',
                  '{{user.email}}',
                  '{{account.name}}',
                  '{{appointment.date}}',
                  '{{appointment.time}}',
                  '{{provider.name}}',
                  '{{portal.url}}',
                ].map((variable) => (
                  <code
                    key={variable}
                    className="rounded-lg bg-secondary-100 px-3 py-2 font-mono text-sm text-secondary-700"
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
