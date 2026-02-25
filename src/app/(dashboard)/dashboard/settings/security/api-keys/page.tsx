'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  Input,
  PageHeader,
} from '@/components/ui';

const apiKeys = [
  {
    id: 'key-1',
    name: 'Production API Key',
    prefix: 'pk_live_xxxx',
    created: 'Jan 15, 2024',
    lastUsed: '2 hours ago',
    status: 'active',
    permissions: ['read', 'write'],
  },
  {
    id: 'key-2',
    name: 'Development API Key',
    prefix: 'pk_test_xxxx',
    created: 'Jan 10, 2024',
    lastUsed: '1 day ago',
    status: 'active',
    permissions: ['read', 'write'],
  },
  {
    id: 'key-3',
    name: 'Reporting Integration',
    prefix: 'pk_live_yyyy',
    created: 'Dec 20, 2023',
    lastUsed: 'Never',
    status: 'inactive',
    permissions: ['read'],
  },
];

export default function APIKeysPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="API Keys"
        description="Manage API access tokens for integrations"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Security', href: '/dashboard/settings' },
          { label: 'API Keys' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowCreateForm(true)}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create API Key
          </Button>
        }
      />

      {/* Warning */}
      <div className="mb-6 rounded-xl border-2 border-warning-200 bg-warning-50 p-4">
        <div className="flex gap-3">
          <svg
            className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div>
            <p className="text-warning-900 text-sm font-medium">Keep your API keys secure</p>
            <p className="mt-1 text-sm text-warning-700">
              Never share your API keys or commit them to version control. Treat them like
              passwords.
            </p>
          </div>
        </div>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Create New API Key</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                label="Key Name"
                placeholder="e.g., Production API Key"
                hint="A descriptive name to identify this key"
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Permissions
                </label>
                <div className="flex gap-4">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-700">Read</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="h-4 w-4 rounded text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-700">Write</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button>Create Key</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* API Keys List */}
      <Card>
        <CardHeader>
          <CardTitle>Your API Keys ({apiKeys.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {apiKeys.map((key) => (
              <div
                key={key.id}
                className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-secondary-900">{key.name}</p>
                      <Badge
                        variant={key.status === 'active' ? 'success' : 'secondary'}
                        size="sm"
                        dot
                      >
                        {key.status}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-sm text-secondary-500">{key.prefix}...</p>
                    <div className="mt-2 flex items-center gap-4 text-xs text-secondary-400">
                      <span>Created: {key.created}</span>
                      <span>Last used: {key.lastUsed}</span>
                    </div>
                    <div className="mt-2 flex gap-1">
                      {key.permissions.map((perm) => (
                        <Badge key={perm} variant="secondary" size="sm">
                          {perm}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon-sm">
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Documentation Link */}
      <div className="mt-6 rounded-xl border-2 border-info-200 bg-info-50 p-4">
        <div className="flex gap-3">
          <svg
            className="mt-0.5 h-5 w-5 flex-shrink-0 text-info-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <p className="text-info-900 text-sm font-medium">API Documentation</p>
            <p className="mt-1 text-sm text-info-700">
              Learn how to use the PowerVision API in our{' '}
              <a href="/docs/api" className="font-medium text-info-600 hover:underline">
                developer documentation
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
