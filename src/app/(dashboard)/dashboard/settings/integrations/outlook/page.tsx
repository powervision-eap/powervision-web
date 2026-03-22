'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Badge,
  PageHeader,
} from '@/components/ui';
import { outlookAuthSchema, OutlookAuthInput } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';

export default function OutlookIntegrationPage() {
  const { formRef, onValidationError } = useFormValidation();
  // OAuth flow not yet implemented — button stays disabled until backend OAuth ships.
  const [isConnecting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OutlookAuthInput>({
    resolver: zodResolver(outlookAuthSchema),
    mode: 'onTouched',
  });

  // OAuth flow not yet implemented — "Connect" button remains disabled.
  // This handler is a no-op placeholder until the backend OAuth flow ships.
  const onSubmit = async (_data: OutlookAuthInput) => {
    /* OAuth flow not yet implemented — Sprint TBD */
  };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Microsoft Outlook Integration"
        description="Connect PowerVision to Microsoft 365 for calendar sync and email delivery"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Integrations', href: '/dashboard/settings/integrations' },
          { label: 'Outlook' },
        ]}
      />

      {/* Status Banner */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-secondary-100 p-2">
                <svg className="h-6 w-6 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7.5 4.5h9A3 3 0 0119.5 7.5v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9a3 3 0 013-3z" />
                  <path fill="white" d="M8 8l4 3 4-3v8H8V8z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-secondary-900">Microsoft Outlook</p>
                <p className="text-sm text-secondary-500">OAuth 2.0 via Microsoft Graph API</p>
              </div>
            </div>
            <Badge variant="secondary">Not Connected</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Configuration Form */}
      <Card>
        <CardHeader>
          <CardTitle>Azure AD App Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 rounded-xl border-2 border-warning-200 bg-warning-50 p-3">
            <p className="text-sm text-warning-700">
              <strong>Coming Soon:</strong> Full Microsoft Graph OAuth integration is planned for a
              future sprint. You can configure the app credentials below, but the
              &ldquo;Connect&rdquo; button is disabled until the backend OAuth flow is implemented.
            </p>
          </div>
          <form
            ref={formRef}
            onSubmit={handleSubmit(onSubmit, onValidationError)}
            noValidate
            className="space-y-4"
          >
            <Input
              label="Application (Client) ID"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              hint="Found in Azure portal → App registrations → your app → Overview"
              error={errors.clientId?.message}
              {...register('clientId')}
            />
            <Input
              label="Directory (Tenant) ID"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              hint="Found in Azure portal → App registrations → your app → Overview"
              error={errors.tenantId?.message}
              {...register('tenantId')}
            />
            <Input
              label="Redirect URI"
              placeholder="https://your-app.com/api/auth/outlook/callback"
              hint="Must match the redirect URI registered in Azure AD"
              error={errors.redirectUri?.message}
              {...register('redirectUri')}
            />
          </form>
        </CardContent>
      </Card>

      {/* What this enables */}
      <Card>
        <CardHeader>
          <CardTitle>What This Integration Enables</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-secondary-600">
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-success-500">✓</span>
              Send EAP notification emails via your organization&apos;s Outlook account
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-success-500">✓</span>
              Sync counselor availability with Outlook Calendar
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-success-500">✓</span>
              Schedule sessions and send calendar invites automatically
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-0.5 text-secondary-300">○</span>
              Read calendar to detect conflicts (requires additional permissions)
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings/integrations">Back to Integrations</Link>
        </Button>
        <Button
          disabled={true}
          isLoading={isConnecting}
          loadingText="Connecting..."
          title="OAuth integration coming in a future release"
        >
          Connect to Microsoft Outlook
        </Button>
      </div>
    </div>
  );
}
