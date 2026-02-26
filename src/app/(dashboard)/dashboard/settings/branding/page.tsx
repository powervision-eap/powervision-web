'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';

export default function BrandingSettingsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#12722E');
  const [secondaryColor, setSecondaryColor] = useState('#64748b');
  const { addToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      addToast({
        type: 'success',
        title: 'Branding updated',
        message: 'Your branding settings have been saved.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setPrimaryColor('#12722E');
    setSecondaryColor('#64748b');
    addToast({
      type: 'info',
      title: 'Reset to defaults',
      message: 'Branding has been reset to default values.',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Branding Settings"
        description="Customize the appearance of your EAP portal"
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Branding' }]}
      />

      <form onSubmit={handleSubmit}>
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
                <div className="cursor-pointer rounded-xl border-2 border-dashed border-secondary-200 p-6 text-center transition-all duration-200 hover:border-primary-300">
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
                  <p className="mb-1 text-sm text-secondary-600">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-secondary-400">PNG, JPG, SVG up to 2MB</p>
                </div>
                <p className="mt-2 text-xs text-secondary-500">Recommended: 200x60px for header</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">Favicon</label>
                <div className="cursor-pointer rounded-xl border-2 border-dashed border-secondary-200 p-6 text-center transition-all duration-200 hover:border-primary-300">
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
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-12 w-12 cursor-pointer rounded-xl border-2 border-secondary-200"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="flex-1 rounded-xl border-2 border-secondary-200 px-4 py-2 font-mono transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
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
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="h-12 w-12 cursor-pointer rounded-xl border-2 border-secondary-200"
                  />
                  <input
                    type="text"
                    value={secondaryColor}
                    onChange={(e) => setSecondaryColor(e.target.value)}
                    className="flex-1 rounded-xl border-2 border-secondary-200 px-4 py-2 font-mono transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  />
                </div>
                <p className="mt-2 text-xs text-secondary-500">Used for text and backgrounds</p>
              </div>
            </div>

            {/* Color Preview */}
            <div className="mt-6 rounded-xl bg-secondary-50 p-4">
              <p className="mb-3 text-sm font-medium text-secondary-700">Preview</p>
              <div className="flex gap-4">
                <button
                  type="button"
                  className="rounded-xl px-4 py-2 font-medium text-ivory transition-all duration-200"
                  style={{ backgroundColor: primaryColor }}
                >
                  Primary Button
                </button>
                <button
                  type="button"
                  className="rounded-xl border-2 px-4 py-2 font-medium transition-all duration-200"
                  style={{ borderColor: primaryColor, color: primaryColor }}
                >
                  Outline Button
                </button>
                <span className="px-4 py-2" style={{ color: primaryColor }}>
                  Link Text
                </span>
              </div>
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
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Welcome Message
                </label>
                <textarea
                  className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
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
              />
              <Input
                label="Support Phone"
                defaultValue="1-800-EAP-HELP"
                placeholder="Your support hotline number"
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
              <label className="relative inline-flex cursor-pointer items-center">
                <input type="checkbox" className="peer sr-only" defaultChecked />
                <div className="peer h-6 w-11 rounded-full bg-secondary-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border-2 after:border-secondary-300 after:bg-ivory after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-ivory peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300"></div>
              </label>
            </div>
            <div className="mt-4">
              <Badge variant="info">3 accounts have custom branding</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/dashboard/settings">Cancel</Link>
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleReset}>
              Reset to Default
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
