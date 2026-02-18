'use client';

import { useState } from 'react';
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

const methods = [
  {
    id: 'authenticator',
    name: 'Authenticator App',
    description: 'Use an app like Google Authenticator or Authy to generate codes',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
    enabled: true,
    recommended: true,
  },
  {
    id: 'sms',
    name: 'SMS Text Message',
    description: 'Receive a verification code via text message',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
        />
      </svg>
    ),
    enabled: false,
    recommended: false,
  },
  {
    id: 'email',
    name: 'Email Verification',
    description: 'Receive a verification code via email',
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
    enabled: false,
    recommended: false,
  },
];

export default function TwoFactorAuthPage() {
  const [twoFAEnabled, setTwoFAEnabled] = useState(true);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Two-Factor Authentication"
        description="Add an extra layer of security to your account"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Two-Factor Authentication' },
        ]}
      />

      {/* Status Card */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-xl',
                  twoFAEnabled
                    ? 'bg-success-100 text-success-600'
                    : 'bg-secondary-100 text-secondary-500',
                )}
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-secondary-900">
                  Two-Factor Authentication is {twoFAEnabled ? 'Enabled' : 'Disabled'}
                </h3>
                <p className="text-sm text-secondary-500">
                  {twoFAEnabled
                    ? 'Your account is protected with an additional security layer'
                    : 'Enable 2FA to add extra protection to your account'}
                </p>
              </div>
            </div>
            <Button
              variant={twoFAEnabled ? 'outline' : 'primary'}
              onClick={() => setTwoFAEnabled(!twoFAEnabled)}
            >
              {twoFAEnabled ? 'Disable' : 'Enable'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Authentication Methods */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Authentication Methods</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {methods.map((method) => (
              <div
                key={method.id}
                className="flex items-center justify-between px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-xl',
                      method.enabled
                        ? 'bg-primary-100 text-primary-600'
                        : 'bg-secondary-100 text-secondary-500',
                    )}
                  >
                    {method.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-secondary-900">{method.name}</p>
                      {method.recommended && (
                        <Badge variant="success" size="sm">
                          Recommended
                        </Badge>
                      )}
                      {method.enabled && (
                        <Badge variant="info" size="sm">
                          Active
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-secondary-500">{method.description}</p>
                  </div>
                </div>
                <Button variant={method.enabled ? 'outline' : 'primary'} size="sm">
                  {method.enabled ? 'Configure' : 'Set Up'}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recovery Codes */}
      <Card>
        <CardHeader>
          <CardTitle>Recovery Codes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-secondary-600">
            Recovery codes can be used to access your account if you lose access to your
            authentication device. Each code can only be used once.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" size="sm">
              View Codes
            </Button>
            <Button variant="outline" size="sm">
              Generate New Codes
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
