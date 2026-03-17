'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Input,
  Textarea,
} from '@/components/ui';

export default function BrandingSettingsPage() {
  const [primaryColor] = useState('#12722E');
  const [secondaryColor] = useState('#64748b');

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Branding Settings"
        description="Customize the appearance of your EAP portal"
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Branding' }]}
      />

      {/* Logo Upload */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Logo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Primary Logo
              </label>
              <div className="cursor-not-allowed rounded-xl border-2 border-dashed border-secondary-200 p-6 text-center opacity-60">
                <svg
                  className="mx-auto mb-3 h-12 w-12 text-secondary-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="mb-1 text-sm text-secondary-600">Click to upload or drag and drop</p>
                <p className="text-xs text-secondary-400">PNG, JPG, SVG up to 2MB</p>
              </div>
              <p className="mt-2 text-xs text-secondary-500">Recommended: 200x60px for header</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Favicon</label>
              <div className="cursor-not-allowed rounded-xl border-2 border-dashed border-secondary-200 p-6 text-center opacity-60">
                <svg
                  className="mx-auto mb-3 h-12 w-12 text-secondary-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="mb-1 text-sm text-secondary-600">Click to upload</p>
                <p className="text-xs text-secondary-400">ICO, PNG 32x32px</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Colors */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Colors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Primary Color
              </label>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={primaryColor}
                  readOnly
                  className="h-12 w-12 cursor-not-allowed rounded-xl border-2 border-secondary-200 opacity-60"
                />
                <input
                  type="text"
                  value={primaryColor}
                  readOnly
                  className="flex-1 cursor-not-allowed rounded-xl border-2 border-secondary-200 px-4 py-2 font-mono opacity-60"
                />
              </div>
              <p className="mt-2 text-xs text-secondary-500">
                Used for buttons, links, and accents
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Secondary Color
              </label>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={secondaryColor}
                  readOnly
                  className="h-12 w-12 cursor-not-allowed rounded-xl border-2 border-secondary-200 opacity-60"
                />
                <input
                  type="text"
                  value={secondaryColor}
                  readOnly
                  className="flex-1 cursor-not-allowed rounded-xl border-2 border-secondary-200 px-4 py-2 font-mono opacity-60"
                />
              </div>
              <p className="mt-2 text-xs text-secondary-500">Used for text and backgrounds</p>
            </div>
          </div>

          {/* Color Preview */}
          <div className="mt-6 rounded-xl bg-secondary-50 p-4">
            <p className="mb-3 text-sm font-medium text-secondary-700">Preview</p>
            <div className="flex flex-wrap gap-4">
              <div
                className="rounded-xl px-4 py-2 font-medium text-ivory"
                style={{ backgroundColor: primaryColor }}
              >
                Primary Button
              </div>
              <div
                className="rounded-xl border-2 px-4 py-2 font-medium"
                style={{ borderColor: primaryColor, color: primaryColor }}
              >
                Outline Button
              </div>
              <span className="px-4 py-2" style={{ color: primaryColor }}>
                Link Text
              </span>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Button disabled title="Color customization is not available">
              Save Color
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Custom Text */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Custom Text</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Input
              label="Portal Title"
              defaultValue="PowerVision EAP Portal"
              placeholder="Your EAP Portal Name"
              disabled
            />
            <div>
              <Textarea
                label="Welcome Message"
                disabled
                rows={3}
                defaultValue="Welcome to your Employee Assistance Program. We're here to support you with confidential counseling and resources."
                placeholder="Welcome message displayed on login page..."
              />
            </div>
            <Input
              label="Support Email"
              type="email"
              defaultValue="support@powervision.com"
              placeholder="support@yourdomain.com"
              disabled
            />
            <Input
              label="Support Phone"
              defaultValue="1-800-EAP-HELP"
              placeholder="Your support hotline number"
              disabled
            />
          </div>
        </CardContent>
      </Card>

      {/* Account-Specific Branding */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Account-Specific Branding</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-xl bg-secondary-50 p-4">
            <div>
              <p className="font-medium text-secondary-900">Enable per-account branding</p>
              <p className="text-sm text-secondary-500">
                Allow accounts to customize their portal appearance
              </p>
            </div>
            <label className="relative inline-flex cursor-not-allowed items-center opacity-60">
              <input type="checkbox" className="peer sr-only" defaultChecked disabled />
              <div className="peer h-6 w-11 rounded-full bg-secondary-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border-2 after:border-secondary-300 after:bg-ivory after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-ivory peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300"></div>
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href="/dashboard/settings">Back to Settings</Link>
        </Button>
      </div>
    </div>
  );
}
