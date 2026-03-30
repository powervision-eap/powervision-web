'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';
import { useModulePermissions } from '@/hooks/usePermission';
import { settingsService, type SessionTimeoutConfig } from '@/lib/services/settings';
import { getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/cn';

const MIN_MINUTES = 5;
const MAX_MINUTES = 60;
const STEP = 5;

// ---------------------------------------------------------------------------
// Sub-component: slider for a single timeout value
// ---------------------------------------------------------------------------
function TimeoutSlider({
  label,
  description,
  value,
  onChange,
  disabled,
}: {
  label: string;
  description: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-secondary-800">{label}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-secondary-400">{description}</p>
        </div>
        <span className="shrink-0 rounded-xl border-2 border-primary-200 bg-primary-50 px-3 py-1 text-center text-sm font-bold text-primary-700">
          {value} min
        </span>
      </div>
      <input
        type="range"
        min={MIN_MINUTES}
        max={MAX_MINUTES}
        step={STEP}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        disabled={disabled}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-secondary-200 accent-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={`${label} timeout in minutes`}
      />
      <div className="mt-1 flex justify-between text-xs text-secondary-400">
        <span>{MIN_MINUTES} min</span>
        <span>{MAX_MINUTES} min</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function SessionTimeoutPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const { user, updateSessionTimeoutConfig } = useAuthStore();
  const isAdmin = user?.roleEntity?.adminAccess === true;
  const { canUpdate } = useModulePermissions('settings_management');

  const [config, setConfig] = useState<SessionTimeoutConfig>({
    adminTimeoutMinutes: 15,
    defaultTimeoutMinutes: 30,
  });
  const [savedConfig, setSavedConfig] = useState<SessionTimeoutConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Guard: non-admin → redirect to settings hub
  useEffect(() => {
    if (user !== undefined && user !== null && !isAdmin) {
      router.replace('/dashboard/settings');
    }
  }, [user, isAdmin, router]);

  // Load current configuration
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    async function fetchConfig() {
      try {
        const res = await settingsService.getSessionTimeout();
        if (!cancelled) {
          setConfig(res.data.data);
          setSavedConfig(res.data.data);
        }
      } catch (err) {
        if (!cancelled) setLoadError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void fetchConfig();
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  const isDirty =
    savedConfig !== null &&
    (config.adminTimeoutMinutes !== savedConfig.adminTimeoutMinutes ||
      config.defaultTimeoutMinutes !== savedConfig.defaultTimeoutMinutes);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await settingsService.updateSessionTimeout(config);
      const saved = res.data.data;
      setSavedConfig(saved);
      setConfig(saved);
      // Immediately apply new timeout to the current session via the auth store
      updateSessionTimeoutConfig(saved.adminTimeoutMinutes, saved.defaultTimeoutMinutes);
      addToast({
        type: 'success',
        title: 'Settings saved',
        message:
          'Session timeout updated. Active sessions will use the new values within ~60 seconds.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Loading skeleton
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="max-w-2xl space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-8 w-80 animate-pulse rounded-xl bg-secondary-100" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Error state
  // ---------------------------------------------------------------------------
  if (loadError) {
    return (
      <div className="max-w-2xl p-8 text-center">
        <p className="mb-4 text-danger-600">{loadError}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------
  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Session Timeout"
        description="Configure how long users can be inactive before being signed out"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Session Timeout' },
        ]}
        actions={
          canUpdate ? (
            <Button
              onClick={() => void handleSave()}
              disabled={!isDirty || isSaving}
              isLoading={isSaving}
              loadingText="Saving…"
              size="sm"
            >
              {isDirty ? 'Save Changes' : 'Saved'}
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Inactivity Timeout by Role</CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          <TimeoutSlider
            label="Admin Roles"
            description="Applies to Super Admin, IS Admin, Systems Maintenance Admin"
            value={config.adminTimeoutMinutes}
            onChange={(v) => setConfig((c) => ({ ...c, adminTimeoutMinutes: v }))}
            disabled={isSaving}
          />

          <TimeoutSlider
            label="All Other Roles"
            description="Applies to all non-admin CMS users (counselors, managers, staff)"
            value={config.defaultTimeoutMinutes}
            onChange={(v) => setConfig((c) => ({ ...c, defaultTimeoutMinutes: v }))}
            disabled={isSaving}
          />

          {/* How it works */}
          <div className="rounded-xl border-2 border-info-200 bg-info-50 px-4 py-3">
            <p className="text-info-900 text-sm font-semibold">How it works</p>
            <ul className="text-info-800 mt-1.5 space-y-1 text-sm">
              <li>
                • A warning dialog appears <strong>2 minutes before</strong> the session expires
              </li>
              <li>
                • Sessions expire regardless of activity after an{' '}
                <strong>8-hour absolute limit</strong>
              </li>
              <li>
                • Changes are enforced by the server within <strong>~60 seconds</strong> for all
                active sessions — the countdown warning in your browser updates on next page load
              </li>
            </ul>
          </div>

          {/* Unsaved-changes notice */}
          {isDirty && (
            <div className={cn('rounded-xl border-2 border-warning-200 bg-warning-50 px-4 py-3')}>
              <p className="text-warning-900 text-sm font-semibold">Unsaved changes</p>
              <p className="mt-0.5 text-sm text-warning-700">
                Please click <strong>Save Changes</strong> to apply the updated timeout settings.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
