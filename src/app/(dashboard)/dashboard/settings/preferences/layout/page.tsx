'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

const initialWidgets = [
  {
    id: 'stats',
    name: 'Statistics Overview',
    description: 'Key metrics at a glance',
    enabled: true,
  },
  { id: 'recent_cases', name: 'Recent Cases', description: 'Latest case activity', enabled: true },
  {
    id: 'pending_actions',
    name: 'Pending Actions',
    description: 'Tasks requiring attention',
    enabled: true,
  },
  {
    id: 'quick_actions',
    name: 'Quick Actions',
    description: 'Shortcuts to common tasks',
    enabled: true,
  },
  {
    id: 'calendar',
    name: 'Upcoming Appointments',
    description: "Today's schedule preview",
    enabled: false,
  },
  {
    id: 'notifications',
    name: 'Recent Notifications',
    description: 'Latest alerts and updates',
    enabled: false,
  },
];

const sidebarOptions = [
  { id: 'expanded', name: 'Expanded', description: 'Always show sidebar labels' },
  { id: 'collapsed', name: 'Collapsed', description: 'Show icons only, expand on hover' },
  { id: 'auto', name: 'Auto', description: 'Collapse on smaller screens' },
];

export default function LayoutSettingsPage() {
  const [widgets, setWidgets] = useState(initialWidgets);
  const [sidebarMode, setSidebarMode] = useState('auto');
  const [landingPage, setLandingPage] = useState('Dashboard');
  const { addToast } = useToast();

  const toggleWidget = (widgetId: string) => {
    setWidgets(widgets.map((w) => (w.id === widgetId ? { ...w, enabled: !w.enabled } : w)));
  };

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Layout saved',
      message: 'Your dashboard layout preferences have been updated.',
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Dashboard Layout"
        description="Customize your dashboard home screen"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Preferences', href: '/dashboard/settings' },
          { label: 'Layout' },
        ]}
        actions={
          <Button size="sm" onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {/* Dashboard Widgets */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Dashboard Widgets</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {widgets.map((widget) => (
              <div
                key={widget.id}
                className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
              >
                <div className="flex items-center gap-4">
                  <div className="cursor-move text-secondary-400 hover:text-secondary-600">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 8h16M4 16h16"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="font-medium text-secondary-900">{widget.name}</p>
                    <p className="text-sm text-secondary-500">{widget.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => toggleWidget(widget.id)}
                  className={cn(
                    'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-4 focus:ring-primary-500/20',
                    widget.enabled ? 'bg-primary-600' : 'bg-secondary-200',
                  )}
                >
                  <span
                    className={cn(
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-ivory shadow ring-0 transition duration-200 ease-in-out',
                      widget.enabled ? 'translate-x-5' : 'translate-x-0',
                    )}
                  />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
        <div className="border-t-2 border-secondary-100 bg-secondary-50/30 px-6 py-4">
          <p className="text-sm text-secondary-600">
            Drag widgets to reorder them on your dashboard
          </p>
        </div>
      </Card>

      {/* Sidebar Behavior */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Sidebar Behavior</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sidebarOptions.map((option) => (
              <label
                key={option.id}
                className={cn(
                  'flex cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-all duration-200',
                  sidebarMode === option.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-secondary-200 hover:border-secondary-300',
                )}
              >
                <input
                  type="radio"
                  name="sidebar"
                  value={option.id}
                  checked={sidebarMode === option.id}
                  onChange={() => setSidebarMode(option.id)}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500"
                />
                <div>
                  <p className="font-medium text-secondary-900">{option.name}</p>
                  <p className="text-sm text-secondary-500">{option.description}</p>
                </div>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Default Landing Page */}
      <Card>
        <CardHeader>
          <CardTitle>Default Landing Page</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-secondary-500">
            Choose which page to show when you log in
          </p>
          <div className="flex flex-wrap gap-2">
            {['Dashboard', 'Cases', 'Hotline', 'Scheduling'].map((page) => (
              <button
                key={page}
                onClick={() => setLandingPage(page)}
                className={cn(
                  'rounded-xl border-2 px-4 py-2 text-sm font-medium transition-all duration-200',
                  landingPage === page
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-secondary-200 text-secondary-700 hover:border-secondary-300',
                )}
              >
                {page}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
