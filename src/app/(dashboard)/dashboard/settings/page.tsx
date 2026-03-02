'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
  Button,
  Avatar,
  NavLink,
  SimpleTooltip,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { isRouteEnabled, getSprintLabel } from '@/lib/sprint-config';

interface SettingsItem {
  name: string;
  href: string;
  description: string;
  sprint: number;
  /** If true, item is only shown to users with adminAccess */
  adminOnly?: boolean;
}

interface SettingsSection {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  items: SettingsItem[];
}

const settingsSections: SettingsSection[] = [
  {
    title: 'Profile Settings',
    description: 'Manage your personal information and preferences',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    ),
    color: 'bg-primary-50 text-primary-600 border-primary-200',
    items: [
      {
        name: 'Personal Information',
        href: '/dashboard/settings/profile',
        description: 'Update your name, email, and photo',
        sprint: 1,
      },
      {
        name: 'Change Password',
        href: '/dashboard/settings/change-password',
        description: 'Update your account password',
        sprint: 1,
      },
      {
        name: 'Two-Factor Authentication',
        href: '/dashboard/settings/2fa',
        description: 'Add extra security to your account',
        sprint: 2,
      },
    ],
  },
  {
    title: 'Notifications',
    description: 'Configure how you receive alerts and updates',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
        />
      </svg>
    ),
    color: 'bg-info-50 text-info-600 border-info-200',
    items: [
      {
        name: 'Email Notifications',
        href: '/dashboard/settings/notifications/email',
        description: 'Manage email alerts and digests',
        sprint: 3,
      },
      {
        name: 'Push Notifications',
        href: '/dashboard/settings/notifications/push',
        description: 'Configure browser notifications',
        sprint: 3,
      },
      {
        name: 'SMS Alerts',
        href: '/dashboard/settings/notifications/sms',
        description: 'Set up text message alerts',
        sprint: 3,
      },
    ],
  },
  {
    title: 'Preferences',
    description: 'Customize your dashboard experience',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
        />
      </svg>
    ),
    color: 'bg-success-50 text-success-600 border-success-200',
    items: [
      {
        name: 'Display Settings',
        href: '/dashboard/settings/preferences/display',
        description: 'Theme, language, and timezone',
        sprint: 2,
      },
      {
        name: 'Dashboard Layout',
        href: '/dashboard/settings/preferences/layout',
        description: 'Customize your home dashboard',
        sprint: 2,
      },
      {
        name: 'Accessibility',
        href: '/dashboard/settings/preferences/accessibility',
        description: 'Screen reader and keyboard settings',
        sprint: 2,
      },
    ],
  },
  {
    title: 'Security',
    description: 'Manage security settings and sessions',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    ),
    color: 'bg-warning-50 text-warning-600 border-warning-200',
    items: [
      {
        name: 'Active Sessions',
        href: '/dashboard/settings/security/sessions',
        description: 'View and manage logged-in devices',
        sprint: 2,
      },
      {
        name: 'Login History',
        href: '/dashboard/settings/security/history',
        description: 'Review recent account activity',
        sprint: 1,
      },
      {
        name: 'Session Timeout',
        href: '/dashboard/settings/security/session-timeout',
        description: 'Configure inactivity timeout by role',
        sprint: 1,
        adminOnly: true,
      },
      {
        name: 'API Keys',
        href: '/dashboard/settings/security/api-keys',
        description: 'Manage API access tokens',
        sprint: 2,
      },
    ],
  },
  {
    title: 'Administration',
    description: 'System-wide settings and user management',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
    color: 'bg-danger-50 text-danger-600 border-danger-200',
    items: [
      {
        name: 'User Management',
        href: '/dashboard/users',
        description: 'Manage staff accounts and permissions',
        sprint: 1,
      },
      {
        name: 'Role Permissions',
        href: '/dashboard/settings/roles',
        description: 'Configure access rights per role (Super Admin only)',
        sprint: 1,
        adminOnly: true,
      },
      {
        name: 'Assessments',
        href: '/dashboard/settings/assessments',
        description: 'Configure clinical assessment tools',
        sprint: 8,
      },
      {
        name: 'Audit Logs',
        href: '/dashboard/settings/audit-logs',
        description: 'View system activity logs',
        sprint: 1,
      },
      {
        name: 'Branding',
        href: '/dashboard/settings/branding',
        description: 'Customize portal appearance',
        sprint: 2,
      },
      {
        name: 'Email Templates',
        href: '/dashboard/settings/email-templates',
        description: 'Manage notification templates',
        sprint: 1,
      },
      {
        name: 'HR Dashboard',
        href: '/dashboard/settings/hr-dashboard',
        description: 'Configure HR portal settings',
        sprint: 7,
      },
    ],
  },
];

const quickSettings = [
  { name: 'Dark Mode', description: 'Switch to dark theme', enabled: false },
  { name: 'Email Digest', description: 'Daily summary of activities', enabled: true },
  { name: 'Desktop Notifications', description: 'Browser push notifications', enabled: true },
  { name: 'Auto-logout', description: 'Logout after 15 min inactive', enabled: true },
];

export default function SettingsPage() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const isAdminUser = user?.roleEntity?.adminAccess === true;
  const [quickSettingsState, setQuickSettingsState] = useState(quickSettings);

  const handleDeleteAccount = () => {
    addToast({
      type: 'warning',
      title: 'Confirm deletion',
      message: 'Please contact support to delete your account.',
    });
  };

  const toggleQuickSetting = (settingName: string) => {
    setQuickSettingsState((prev) =>
      prev.map((s) => (s.name === settingName ? { ...s, enabled: !s.enabled } : s)),
    );
    const setting = quickSettingsState.find((s) => s.name === settingName);
    addToast({
      type: 'success',
      title: 'Setting updated',
      message: `${settingName} has been ${setting?.enabled ? 'disabled' : 'enabled'}.`,
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Settings</h1>
          <p className="mt-1 text-secondary-500">Manage your account and preferences</p>
        </div>
      </div>

      {/* User Profile Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <Avatar name={user ? `${user.firstName} ${user.lastName}` : 'User'} size="xl" />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-bold text-secondary-900">
                {user ? `${user.firstName} ${user.lastName}` : 'User'}
              </h2>
              <p className="text-secondary-500">{user?.email ?? ''}</p>
              <p className="mt-1 text-sm font-medium text-primary-600">{user?.role ?? 'Staff'}</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="md" asChild>
                <Link href="/dashboard/settings/profile">View Profile</Link>
              </Button>
              <Button size="md" asChild>
                <Link href="/dashboard/settings/profile">Edit Profile</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {settingsSections.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className={cn('rounded-xl border-2 p-3', section.color)}>{section.icon}</div>
                <div>
                  <CardTitle>{section.title}</CardTitle>
                  <CardDescription>{section.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {section.items
                  .filter((item) => !item.adminOnly || isAdminUser)
                  .map((item) => {
                    const enabled = isRouteEnabled(item.href);

                    if (enabled) {
                      // Enabled: render as NavLink
                      return (
                        <NavLink
                          key={item.name}
                          href={item.href}
                          variant="sidebar"
                          className="flex-col items-start !rounded-none !px-6 !py-4"
                        >
                          <p className="font-medium text-secondary-900">{item.name}</p>
                          <p className="mt-0.5 text-sm text-secondary-500">{item.description}</p>
                        </NavLink>
                      );
                    }

                    // Disabled: render as div with tooltip
                    return (
                      <SimpleTooltip key={item.name} content={getSprintLabel(item.sprint)}>
                        <div className="cursor-not-allowed px-6 py-4 opacity-50">
                          <p className="font-medium text-secondary-900">{item.name}</p>
                          <p className="mt-0.5 text-sm text-secondary-500">{item.description}</p>
                        </div>
                      </SimpleTooltip>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Settings</CardTitle>
          <CardDescription>Toggle common settings on or off</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {quickSettingsState.map((setting) => (
              <div
                key={setting.name}
                className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
              >
                <div>
                  <p className="font-medium text-secondary-900">{setting.name}</p>
                  <p className="text-sm text-secondary-500">{setting.description}</p>
                </div>
                <button
                  onClick={() => toggleQuickSetting(setting.name)}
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

      {/* Danger Zone */}
      <Card className="border-danger-200">
        <CardHeader className="border-danger-200">
          <div>
            <CardTitle className="text-danger-700">Danger Zone</CardTitle>
            <CardDescription>Irreversible and destructive actions</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium text-secondary-900">Delete Account</p>
              <p className="text-sm text-secondary-500">
                Permanently delete your account and all associated data. This action cannot be
                undone.
              </p>
            </div>
            <Button
              variant="danger"
              size="md"
              className="flex-shrink-0"
              onClick={handleDeleteAccount}
            >
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
