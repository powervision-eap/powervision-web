'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Input,
  NativeSelect,
  Textarea,
} from '@/components/ui';
import { accountsService, Account } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function BrandingSettingsPage() {
  const [primaryColor, setPrimaryColor] = useState('#12722E');
  const [secondaryColor] = useState('#64748b');
  const [isSavingColor, setIsSavingColor] = useState(false);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    async function fetchAccounts() {
      try {
        const res = await accountsService.list({ limit: 100 });
        if (!cancelled) {
          const list = res.data.data ?? [];
          setAccounts(list);
          const first = list[0];
          if (first) {
            setAccountId(first.id);
            setPrimaryColor(first.brandColor ?? '#12722E');
          }
        }
      } catch {
        // Non-fatal — account selector remains empty
      }
    }
    void fetchAccounts();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveColor = async () => {
    if (!accountId) return;
    setIsSavingColor(true);
    try {
      await accountsService.updateBrandColor(accountId, primaryColor);
      addToast({
        type: 'success',
        title: 'Brand color saved',
        message: 'Primary color has been updated.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSavingColor(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Branding Settings"
        description="Customize the appearance of your EAP portal"
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Branding' }]}
      />

      {/* Account selector */}
      <div className="flex flex-col gap-3 rounded-xl border-2 border-primary-200 bg-primary-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <svg
            className="h-5 w-5 flex-shrink-0 text-primary-600"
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
          <p className="text-sm text-primary-800">
            Color changes apply to the selected account portal.
          </p>
        </div>
        {accounts.length > 0 ? (
          <NativeSelect
            selectSize="sm"
            value={accountId ?? ''}
            onChange={(e) => {
              setAccountId(e.target.value);
              const selected = accounts.find((a) => a.id === e.target.value);
              if (selected?.brandColor) setPrimaryColor(selected.brandColor);
            }}
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </NativeSelect>
        ) : (
          <span className="text-sm italic text-primary-600">Loading accounts…</span>
        )}
      </div>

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
              {/* TODO: Connect to backend file upload endpoint (POST /api/v1/accounts/:id/branding/logo) when implemented */}
              <div
                className="cursor-pointer rounded-xl border-2 border-dashed border-secondary-200 p-6 text-center transition-all duration-200 hover:border-primary-300 hover:bg-primary-50/30"
                onClick={() =>
                  addToast({
                    type: 'info',
                    title: 'Upload not yet available',
                    message:
                      'Logo file upload requires a backend multipart endpoint that is pending implementation.',
                  })
                }
              >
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
              {/* TODO: Connect to backend file upload endpoint (POST /api/v1/accounts/:id/branding/favicon) when implemented */}
              <div
                className="cursor-pointer rounded-xl border-2 border-dashed border-secondary-200 p-6 text-center transition-all duration-200 hover:border-primary-300 hover:bg-primary-50/30"
                onClick={() =>
                  addToast({
                    type: 'info',
                    title: 'Upload not yet available',
                    message:
                      'Favicon file upload requires a backend multipart endpoint that is pending implementation.',
                  })
                }
              >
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
                  className="h-12 w-12 cursor-pointer rounded-xl border-2 border-secondary-200 transition-all duration-200 hover:border-primary-400"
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

          {/* Live Color Preview */}
          <div className="mt-6 rounded-xl bg-secondary-50 p-4">
            <p className="mb-3 text-sm font-medium text-secondary-700">Preview</p>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                className="rounded-xl px-4 py-2 font-medium text-ivory transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: primaryColor }}
              >
                Primary Button
              </button>
              <button
                type="button"
                className="rounded-xl border-2 px-4 py-2 font-medium transition-all duration-200 hover:opacity-90"
                style={{ borderColor: primaryColor, color: primaryColor }}
              >
                Outline Button
              </button>
              <span className="px-4 py-2" style={{ color: primaryColor }}>
                Link Text
              </span>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <Button
              onClick={() => void handleSaveColor()}
              disabled={isSavingColor || !accountId}
              title={!accountId ? 'Select an account to save the brand color' : undefined}
            >
              {isSavingColor ? 'Saving...' : 'Save Color'}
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
