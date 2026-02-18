'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { cn } from '@/lib/cn';

const themes = [
  { id: 'light', name: 'Light', description: 'Default light theme' },
  { id: 'dark', name: 'Dark', description: 'Dark theme for low-light environments' },
  { id: 'system', name: 'System', description: 'Follow your system preferences' },
];

export default function DisplaySettingsPage() {
  const [selectedTheme, setSelectedTheme] = useState('light');
  const { addToast } = useToast();

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Settings saved',
      message: 'Your display preferences have been updated.',
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Display Settings"
        description="Customize your visual experience"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Preferences', href: '/dashboard/settings' },
          { label: 'Display' },
        ]}
        actions={
          <Button size="sm" onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {/* Theme Selection */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {themes.map((theme) => (
              <button
                key={theme.id}
                onClick={() => setSelectedTheme(theme.id)}
                className={cn(
                  'rounded-xl border-2 p-4 text-left transition-all duration-200',
                  selectedTheme === theme.id
                    ? 'border-primary-500 bg-primary-50 ring-4 ring-primary-500/20'
                    : 'border-secondary-200 hover:border-secondary-300',
                )}
              >
                <div
                  className={cn(
                    'mb-3 h-16 w-full rounded-lg border-2',
                    theme.id === 'dark'
                      ? 'border-secondary-700 bg-secondary-800'
                      : 'border-secondary-200 bg-ivory',
                  )}
                >
                  <div className="flex h-full">
                    <div
                      className={cn(
                        'h-full w-1/4 rounded-l-md',
                        theme.id === 'dark' ? 'bg-secondary-900' : 'bg-secondary-100',
                      )}
                    />
                    <div className="flex-1 p-2">
                      <div
                        className={cn(
                          'mb-1 h-2 w-full rounded',
                          theme.id === 'dark' ? 'bg-secondary-700' : 'bg-secondary-200',
                        )}
                      />
                      <div
                        className={cn(
                          'h-2 w-2/3 rounded',
                          theme.id === 'dark' ? 'bg-secondary-700' : 'bg-secondary-200',
                        )}
                      />
                    </div>
                  </div>
                </div>
                <p className="font-medium text-secondary-900">{theme.name}</p>
                <p className="text-sm text-secondary-500">{theme.description}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Language & Region */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Language & Region</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-secondary-700">Language</label>
            <Select defaultValue="en">
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English (US)</SelectItem>
                <SelectItem value="en-gb">English (UK)</SelectItem>
                <SelectItem value="es">Spanish</SelectItem>
                <SelectItem value="fr">French</SelectItem>
                <SelectItem value="de">German</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-secondary-700">Timezone</label>
            <Select defaultValue="america-new_york">
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="america-new_york">Eastern Time (ET)</SelectItem>
                <SelectItem value="america-chicago">Central Time (CT)</SelectItem>
                <SelectItem value="america-denver">Mountain Time (MT)</SelectItem>
                <SelectItem value="america-los_angeles">Pacific Time (PT)</SelectItem>
                <SelectItem value="utc">UTC</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-secondary-700">Date Format</label>
            <Select defaultValue="mdy">
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                <SelectItem value="ymd">YYYY-MM-DD</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Density */}
      <Card>
        <CardHeader>
          <CardTitle>Display Density</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-secondary-500">
            Choose how compact you want the interface to appear
          </p>
          <div className="flex gap-4">
            {['Comfortable', 'Compact'].map((density) => (
              <button
                key={density}
                className={cn(
                  'rounded-xl border-2 px-6 py-3 font-medium transition-all duration-200',
                  density === 'Comfortable'
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-secondary-200 text-secondary-700 hover:border-secondary-300',
                )}
              >
                {density}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
