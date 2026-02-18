'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

const initialEmailSettings = [
  {
    category: 'Case Updates',
    settings: [
      {
        id: 'case_assigned',
        label: 'Case assigned to me',
        description: 'When a new case is assigned to you',
        enabled: true,
      },
      {
        id: 'case_updated',
        label: 'Case status changed',
        description: 'When a case status is updated',
        enabled: true,
      },
      {
        id: 'case_comment',
        label: 'New case comment',
        description: 'When someone comments on your case',
        enabled: true,
      },
      {
        id: 'case_closed',
        label: 'Case closed',
        description: 'When a case is marked as complete',
        enabled: false,
      },
    ],
  },
  {
    category: 'Scheduling',
    settings: [
      {
        id: 'appointment_reminder',
        label: 'Appointment reminders',
        description: 'Reminder before scheduled appointments',
        enabled: true,
      },
      {
        id: 'appointment_cancelled',
        label: 'Appointment cancelled',
        description: 'When an appointment is cancelled',
        enabled: true,
      },
      {
        id: 'appointment_rescheduled',
        label: 'Appointment rescheduled',
        description: 'When an appointment time changes',
        enabled: true,
      },
    ],
  },
  {
    category: 'Reports & Digests',
    settings: [
      {
        id: 'daily_digest',
        label: 'Daily digest',
        description: 'Summary of daily activities',
        enabled: true,
      },
      {
        id: 'weekly_report',
        label: 'Weekly report',
        description: 'Weekly performance summary',
        enabled: true,
      },
      {
        id: 'monthly_report',
        label: 'Monthly report',
        description: 'Monthly analytics report',
        enabled: false,
      },
    ],
  },
  {
    category: 'System',
    settings: [
      {
        id: 'security_alerts',
        label: 'Security alerts',
        description: 'Important security notifications',
        enabled: true,
      },
      {
        id: 'system_updates',
        label: 'System updates',
        description: 'Platform updates and maintenance',
        enabled: false,
      },
      {
        id: 'newsletter',
        label: 'Product newsletter',
        description: 'Tips, features, and announcements',
        enabled: false,
      },
    ],
  },
];

export default function EmailNotificationsPage() {
  const [settings, setSettings] = useState(initialEmailSettings);
  const { addToast } = useToast();

  const toggleSetting = (categoryIndex: number, settingId: string) => {
    setSettings(
      settings.map((section, idx) =>
        idx === categoryIndex
          ? {
              ...section,
              settings: section.settings.map((s) =>
                s.id === settingId ? { ...s, enabled: !s.enabled } : s,
              ),
            }
          : section,
      ),
    );
  };

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Settings saved',
      message: 'Your email notification preferences have been updated.',
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Email Notifications"
        description="Manage your email alert preferences"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Notifications', href: '/dashboard/settings' },
          { label: 'Email' },
        ]}
        actions={
          <Button size="sm" onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {settings.map((section, sectionIndex) => (
        <Card key={section.category} className="mb-6">
          <CardHeader>
            <CardTitle>{section.category}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {section.settings.map((setting) => (
                <div
                  key={setting.id}
                  className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div>
                    <p className="font-medium text-secondary-900">{setting.label}</p>
                    <p className="text-sm text-secondary-500">{setting.description}</p>
                  </div>
                  <button
                    onClick={() => toggleSetting(sectionIndex, setting.id)}
                    className={cn(
                      'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500/20',
                      setting.enabled ? 'bg-primary-600' : 'bg-secondary-200',
                    )}
                  >
                    <span
                      className={cn(
                        'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-ivory shadow ring-0 transition duration-200 ease-in-out',
                        setting.enabled ? 'translate-x-5' : 'translate-x-0',
                      )}
                    />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
