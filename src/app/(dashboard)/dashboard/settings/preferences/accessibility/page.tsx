'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

const initialAccessibilitySettings = [
  {
    category: 'Vision',
    settings: [
      {
        id: 'high_contrast',
        label: 'High contrast mode',
        description: 'Increase color contrast for better visibility',
        enabled: false,
      },
      {
        id: 'large_text',
        label: 'Large text',
        description: 'Increase default font size',
        enabled: false,
      },
      {
        id: 'reduce_motion',
        label: 'Reduce motion',
        description: 'Minimize animations and transitions',
        enabled: false,
      },
    ],
  },
  {
    category: 'Keyboard',
    settings: [
      {
        id: 'keyboard_nav',
        label: 'Enhanced keyboard navigation',
        description: 'Improved focus indicators and shortcuts',
        enabled: true,
      },
      {
        id: 'skip_links',
        label: 'Skip to content links',
        description: 'Show skip navigation links',
        enabled: true,
      },
    ],
  },
  {
    category: 'Screen Reader',
    settings: [
      {
        id: 'aria_labels',
        label: 'Enhanced screen reader support',
        description: 'Additional context for screen readers',
        enabled: true,
      },
      {
        id: 'announcements',
        label: 'Live region announcements',
        description: 'Announce dynamic content changes',
        enabled: true,
      },
    ],
  },
];

export default function AccessibilitySettingsPage() {
  const [settings, setSettings] = useState(initialAccessibilitySettings);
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
      message: 'Your accessibility preferences have been updated.',
    });
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Accessibility"
        description="Make the application easier to use"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Preferences', href: '/dashboard/settings' },
          { label: 'Accessibility' },
        ]}
        actions={
          <Button size="sm" onClick={handleSave}>
            Save Changes
          </Button>
        }
      />

      {/* Info Banner */}
      <div className="border-info-200 mb-6 rounded-xl border-2 bg-info-50 p-4">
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
            <p className="text-info-900 text-sm font-medium">Accessibility Commitment</p>
            <p className="mt-1 text-sm text-info-700">
              We are committed to making PowerVision accessible to everyone. These settings help
              customize your experience based on your needs.
            </p>
          </div>
        </div>
      </div>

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

      {/* Keyboard Shortcuts */}
      <Card>
        <CardHeader>
          <CardTitle>Keyboard Shortcuts</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-secondary-600">Use these shortcuts to navigate quickly</p>
          <div className="space-y-3">
            {[
              { keys: ['⌘', 'K'], description: 'Open search' },
              { keys: ['⌘', '/'], description: 'Show keyboard shortcuts' },
              { keys: ['G', 'D'], description: 'Go to Dashboard' },
              { keys: ['G', 'C'], description: 'Go to Cases' },
              { keys: ['G', 'S'], description: 'Go to Settings' },
            ].map((shortcut, index) => (
              <div key={index} className="flex items-center justify-between py-2">
                <span className="text-sm text-secondary-700">{shortcut.description}</span>
                <div className="flex gap-1">
                  {shortcut.keys.map((key, keyIndex) => (
                    <kbd
                      key={keyIndex}
                      className="rounded-lg border-2 border-secondary-200 bg-secondary-100 px-2 py-1 text-xs font-semibold text-secondary-700"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
