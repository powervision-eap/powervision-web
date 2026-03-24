'use client';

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

export default function OutlookIntegrationPage() {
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
                <p className="text-sm text-secondary-500">Microsoft Graph API (App-Level Auth)</p>
              </div>
            </div>
            <Badge variant="success">Active (App-Level)</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Status Detail */}
      <Card>
        <CardHeader>
          <CardTitle>Integration Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-start gap-3 rounded-xl border-2 border-success-200 bg-success-50 p-4">
            <span className="mt-0.5 text-success-600">✅</span>
            <div>
              <p className="text-success-800 font-medium">App-level authentication is active</p>
              <p className="mt-1 text-sm text-success-700">
                Sessions are automatically synced to provider Outlook calendars when created,
                assigned, or rescheduled. Calendar events are read via Microsoft Graph API using
                service-account credentials configured in Azure Key Vault.
              </p>
            </div>
          </div>
          <p className="text-sm text-secondary-500">
            To rotate credentials or update the Azure AD application, contact your system
            administrator. Secrets are stored in Azure Key Vault and never exposed in the UI.
          </p>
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
              <span className="mt-0.5 text-success-500">✓</span>
              Read calendar to detect conflicts (app-level permissions active)
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings/integrations">Back to Integrations</Link>
        </Button>
        <Button disabled variant="outline" title="App-level auth is managed via Azure Key Vault">
          Connected
        </Button>
      </div>
    </div>
  );
}
