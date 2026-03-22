'use client';

import Link from 'next/link';
import { Card, CardContent, Button, Badge, PageHeader } from '@/components/ui';

const INTEGRATIONS = [
  {
    id: 'outlook',
    name: 'Microsoft Outlook',
    description:
      'Connect your Microsoft 365 account to sync counselor calendars and send email notifications via Outlook.',
    status: 'not_connected' as const,
    href: '/dashboard/settings/integrations/outlook',
    icon: (
      <svg className="h-8 w-8 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.5 4.5h9A3 3 0 0119.5 7.5v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9a3 3 0 013-3zm0 0" />
        <path fill="white" d="M8 8l4 3 4-3v8H8V8z" />
      </svg>
    ),
  },
];

const statusConfig = {
  connected: { label: 'Connected', variant: 'success' as const },
  not_connected: { label: 'Not Connected', variant: 'secondary' as const },
  error: { label: 'Connection Error', variant: 'danger' as const },
};

export default function IntegrationsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations"
        description="Connect third-party services to enhance PowerVision EAP"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Integrations' },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {INTEGRATIONS.map((integration) => {
          const status = statusConfig[integration.status];
          return (
            <Card key={integration.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 rounded-xl bg-secondary-100 p-3">
                      {integration.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-primary-600">
                          {integration.name}
                        </h3>
                        <Badge variant={status.variant} size="sm">
                          {status.label}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-secondary-500">{integration.description}</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={integration.href}>Configure</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
