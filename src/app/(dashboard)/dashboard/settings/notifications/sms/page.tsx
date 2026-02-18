'use client';

import { useState } from 'react';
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
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

const initialSmsSettings = [
  {
    id: 'urgent_cases',
    label: 'Urgent case alerts',
    description: 'Critical cases requiring immediate attention',
    enabled: true,
  },
  {
    id: 'appointment_reminder',
    label: 'Appointment reminders',
    description: '30 minutes before appointments',
    enabled: true,
  },
  {
    id: 'security_alerts',
    label: 'Security alerts',
    description: 'Login attempts and password changes',
    enabled: true,
  },
];

export default function SMSNotificationsPage() {
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [phoneVerified] = useState(true);
  const [settings, setSettings] = useState(initialSmsSettings);
  const { addToast } = useToast();

  const toggleSetting = (settingId: string) => {
    setSettings(settings.map((s) => (s.id === settingId ? { ...s, enabled: !s.enabled } : s)));
  };

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Settings saved',
      message: 'Your SMS notification preferences have been updated.',
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="SMS Alerts"
        description="Configure text message notifications"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Notifications', href: '/dashboard/settings' },
          { label: 'SMS' },
        ]}
        actions={
          <Button size="sm" onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {/* Phone Number */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Phone Number</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <Input
                label="Mobile Number"
                type="tel"
                defaultValue="(555) 123-4567"
                hint="Used for SMS notifications and 2FA"
              />
            </div>
            <div className="flex items-center gap-2 pb-1">
              {phoneVerified ? (
                <Badge variant="success" size="md" dot>
                  Verified
                </Badge>
              ) : (
                <Button variant="outline" size="sm">
                  Verify
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enable/Disable */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-xl',
                  smsEnabled
                    ? 'bg-primary-100 text-primary-600'
                    : 'bg-secondary-100 text-secondary-500',
                )}
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-secondary-900">SMS Notifications</h3>
                  <Badge variant={smsEnabled ? 'success' : 'secondary'} size="sm">
                    {smsEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <p className="text-sm text-secondary-500">
                  Receive important alerts via text message
                </p>
              </div>
            </div>
            <button
              onClick={() => setSmsEnabled(!smsEnabled)}
              className={cn(
                'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500/20',
                smsEnabled ? 'bg-primary-600' : 'bg-secondary-200',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-ivory shadow ring-0 transition duration-200 ease-in-out',
                  smsEnabled ? 'translate-x-5' : 'translate-x-0',
                )}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* SMS Alert Types */}
      <Card>
        <CardHeader>
          <CardTitle>Alert Types</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {settings.map((setting) => (
              <div
                key={setting.id}
                className={cn(
                  'flex items-center justify-between px-6 py-4 transition-all duration-200',
                  smsEnabled ? 'hover:bg-secondary-50/50' : 'opacity-50',
                )}
              >
                <div>
                  <p className="font-medium text-secondary-900">{setting.label}</p>
                  <p className="text-sm text-secondary-500">{setting.description}</p>
                </div>
                <button
                  disabled={!smsEnabled}
                  onClick={() => toggleSetting(setting.id)}
                  className={cn(
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500/20 disabled:cursor-not-allowed',
                    setting.enabled && smsEnabled ? 'bg-primary-600' : 'bg-secondary-200',
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-ivory shadow ring-0 transition duration-200 ease-in-out',
                      setting.enabled && smsEnabled ? 'translate-x-5' : 'translate-x-0',
                    )}
                  />
                </button>
              </div>
            ))}
          </div>
        </CardContent>

        {/* Info Note */}
        <div className="border-t-2 border-secondary-100 bg-secondary-50/30 px-6 py-4">
          <p className="text-sm text-secondary-600">
            <span className="font-medium">Note:</span> Standard messaging rates may apply. SMS
            alerts are limited to critical notifications only.
          </p>
        </div>
      </Card>
    </div>
  );
}
