'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

const initialPushSettings = [
  {
    id: 'urgent_cases',
    label: 'Urgent cases',
    description: 'Critical case alerts requiring immediate attention',
    enabled: true,
  },
  {
    id: 'new_calls',
    label: 'New hotline calls',
    description: 'Incoming call notifications',
    enabled: true,
  },
  {
    id: 'appointment_start',
    label: 'Appointment starting',
    description: '5 minutes before scheduled appointments',
    enabled: true,
  },
  {
    id: 'mentions',
    label: 'Mentions',
    description: 'When someone mentions you in a comment',
    enabled: true,
  },
  {
    id: 'task_due',
    label: 'Task due reminders',
    description: 'Reminders for upcoming task deadlines',
    enabled: false,
  },
];

export default function PushNotificationsPage() {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [settings, setSettings] = useState(initialPushSettings);
  const { addToast } = useToast();

  const toggleSetting = (settingId: string) => {
    setSettings(settings.map((s) => (s.id === settingId ? { ...s, enabled: !s.enabled } : s)));
  };

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Settings saved',
      message: 'Your push notification preferences have been updated.',
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Push Notifications"
        description="Configure browser push notifications"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Notifications', href: '/dashboard/settings' },
          { label: 'Push' },
        ]}
        actions={
          <Button size="sm" onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {/* Enable/Disable */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-xl',
                  pushEnabled
                    ? 'bg-primary-100 text-primary-600'
                    : 'bg-secondary-100 text-secondary-500',
                )}
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-secondary-900">Push Notifications</h3>
                  <Badge variant={pushEnabled ? 'success' : 'secondary'} size="sm">
                    {pushEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <p className="text-sm text-secondary-500">
                  Receive real-time notifications in your browser
                </p>
              </div>
            </div>
            <button
              onClick={() => setPushEnabled(!pushEnabled)}
              className={cn(
                'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500/20',
                pushEnabled ? 'bg-primary-600' : 'bg-secondary-200',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-ivory shadow ring-0 transition duration-200 ease-in-out',
                  pushEnabled ? 'translate-x-5' : 'translate-x-0',
                )}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Types */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Types</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {settings.map((setting) => (
              <div
                key={setting.id}
                className={cn(
                  'flex items-center justify-between px-6 py-4 transition-all duration-200',
                  pushEnabled ? 'hover:bg-secondary-50/50' : 'opacity-50',
                )}
              >
                <div>
                  <p className="font-medium text-secondary-900">{setting.label}</p>
                  <p className="text-sm text-secondary-500">{setting.description}</p>
                </div>
                <button
                  disabled={!pushEnabled}
                  onClick={() => toggleSetting(setting.id)}
                  className={cn(
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500/20 disabled:cursor-not-allowed',
                    setting.enabled && pushEnabled ? 'bg-primary-600' : 'bg-secondary-200',
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-ivory shadow ring-0 transition duration-200 ease-in-out',
                      setting.enabled && pushEnabled ? 'translate-x-5' : 'translate-x-0',
                    )}
                  />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
