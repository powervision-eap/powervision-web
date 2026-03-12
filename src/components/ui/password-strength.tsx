'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';
import { getPasswordChecks } from '@/lib/validators';

export interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const checks = getPasswordChecks(password);

  return (
    <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 p-4">
      <p className="mb-3 text-sm font-medium text-secondary-700">Password requirements:</p>
      <div className="space-y-2">
        {checks.map((check) => (
          <div key={check.label} className="flex items-center gap-2">
            <div
              className={cn(
                'flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full transition-colors',
                check.valid ? 'bg-primary-500' : 'bg-secondary-200',
              )}
            >
              {check.valid && (
                <svg
                  className="h-2.5 w-2.5 text-ivory"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <span
              className={cn(
                'text-sm transition-colors',
                check.valid ? 'text-primary-700' : 'text-secondary-500',
              )}
            >
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
