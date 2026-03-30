'use client';

import { useState, useEffect } from 'react';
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
import api, { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

interface ActiveSession {
  id: string;
  device: string;
  browser: string;
  location: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
}

function getDeviceIcon(device: string) {
  if (
    device.toLowerCase().includes('iphone') ||
    device.toLowerCase().includes('android') ||
    device.toLowerCase().includes('mobile')
  ) {
    return (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    );
  }
  if (device.toLowerCase().includes('ipad') || device.toLowerCase().includes('tablet')) {
    return (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

export default function ActiveSessionsPage() {
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await api.get<{ data: ActiveSession[] }>('/api/v1/auth/sessions');
        if (!cancelled) {
          setSessions(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSignOut = async (sessionId: string) => {
    try {
      await api.delete(`/api/v1/auth/sessions/${sessionId}`);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      addToast({
        type: 'success',
        title: 'Session ended',
        message: 'The device has been signed out.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to sign out', message: getErrorMessage(err) });
    }
  };

  const handleSignOutAll = async () => {
    try {
      await api.delete('/api/v1/auth/sessions');
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      addToast({
        type: 'success',
        title: 'All devices signed out',
        message: 'All other sessions have been terminated.',
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to sign out all', message: getErrorMessage(err) });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Active Sessions"
        description="Manage devices logged into your account"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Security', href: '/dashboard/settings' },
          { label: 'Sessions' },
        ]}
        actions={
          <Button variant="danger" size="sm" onClick={() => void handleSignOutAll()}>
            Sign Out All Devices
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Devices ({sessions.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={cn(
                  'flex items-center justify-between px-6 py-4',
                  session.isCurrent && 'bg-primary-50/30',
                )}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      session.isCurrent
                        ? 'bg-primary-100 text-primary-600'
                        : 'bg-secondary-100 text-secondary-500',
                    )}
                  >
                    {getDeviceIcon(session.device)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-secondary-900">{session.device}</p>
                      {session.isCurrent && (
                        <Badge variant="success" size="sm">
                          Current
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-secondary-500">
                      {session.browser} · {session.location}
                    </p>
                    <p className="text-xs text-secondary-400">
                      IP: {session.ip} · {session.lastActive}
                    </p>
                  </div>
                </div>
                {!session.isCurrent && (
                  <Button variant="outline" size="sm" onClick={() => handleSignOut(session.id)}>
                    Sign Out
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security Tip */}
      <div className="mt-6 rounded-xl border-2 border-warning-200 bg-warning-50 p-4">
        <div className="flex gap-3">
          <svg
            className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <div>
            <p className="text-warning-900 text-sm font-medium">Don&apos;t recognize a device?</p>
            <p className="mt-1 text-sm text-warning-700">
              If you see a device you don&apos;t recognize, sign it out immediately and change your
              password.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
