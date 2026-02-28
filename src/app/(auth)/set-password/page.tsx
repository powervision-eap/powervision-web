'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui';
import { useAuthStore } from '@/stores/auth-store';
import { getRoleDefaultPath } from '@/lib/auth';
import { cn } from '@/lib/cn';

const firstLoginSchema = z
  .object({
    newPassword: z
      .string()
      .min(12, 'Password must be at least 12 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[@$!%*?&#]/, 'Password must contain at least one of: @ $ ! % * ? & #'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FirstLoginForm = z.infer<typeof firstLoginSchema>;

export default function FirstLoginPage() {
  const router = useRouter();
  const {
    isAuthenticated,
    user,
    isLoading,
    error,
    setInitialPassword,
    firstLoginRequired,
    clearError,
  } = useAuthStore();
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<FirstLoginForm>({
    resolver: zodResolver(firstLoginSchema),
    mode: 'onChange',
  });

  const newPassword = watch('newPassword', '');

  const checks = [
    { label: 'At least 12 characters', valid: newPassword.length >= 12 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(newPassword) },
    { label: 'One lowercase letter', valid: /[a-z]/.test(newPassword) },
    { label: 'One number', valid: /[0-9]/.test(newPassword) },
    { label: 'One special character (@ $ ! % * ? & #)', valid: /[@$!%*?&#]/.test(newPassword) },
  ];

  // Redirect if not in first-login flow
  useEffect(() => {
    if (!isAuthenticated && !firstLoginRequired) {
      router.replace('/login');
    }
  }, [isAuthenticated, firstLoginRequired, router]);

  // Once authenticated and no longer in first-login flow, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && user && !user.isFirstLogin) {
      router.replace(getRoleDefaultPath(user.role));
    }
  }, [isAuthenticated, user, router]);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  async function onSubmit(data: FirstLoginForm) {
    const success = await setInitialPassword(data.newPassword);
    if (success) {
      router.replace(getRoleDefaultPath(user?.role));
    }
  }

  const inputClasses = (fieldName: string, hasError: boolean) =>
    cn(
      'w-full px-4 py-3.5 bg-ivory border-2 rounded-xl text-secondary-900 placeholder:text-secondary-400 transition-all duration-200 outline-none',
      hasError
        ? 'border-danger-400 focus:border-danger-500 focus:ring-4 focus:ring-danger-500/10'
        : focusedField === fieldName
          ? 'border-primary-500 ring-4 ring-primary-500/10'
          : 'border-secondary-200 hover:border-secondary-300',
    );

  return (
    <div className="w-full">
      {/* Logo & Header */}
      <div className="mb-10 text-center">
        <div className="mb-6 inline-flex items-center justify-center">
          <Image
            src="/images/logo.png"
            alt="PowerVision EAP"
            width={220}
            height={60}
            className="h-14 w-auto"
            priority
          />
        </div>

        {/* Icon */}
        <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/25">
          <svg className="h-8 w-8 text-ivory" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        <h1 className="mb-2 text-2xl font-semibold">Set Your Password</h1>
        <p className="text-secondary-500">
          Welcome! Please create a new password to secure your account before continuing.
        </p>
      </div>

      {/* Notice banner */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border-2 border-amber-200 bg-amber-50 p-4">
        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-amber-400">
          <svg className="h-3 w-3 text-ivory" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-amber-800">Password change required</p>
          <p className="mt-0.5 text-sm text-amber-700">
            Your account requires a new password before you can access the system.
          </p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-danger-500">
            <svg className="h-3 w-3 text-ivory" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <p className="text-sm text-danger-700">{error}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* New Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-secondary-700">New Password</label>
          <div className="relative">
            <input
              type="password"
              placeholder="Create a strong password"
              className={inputClasses('newPassword', !!errors.newPassword)}
              onFocus={() => setFocusedField('newPassword')}
              {...register('newPassword', {
                onBlur: () => setFocusedField(null),
              })}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
          </div>
          {errors.newPassword && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-danger-600">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {errors.newPassword.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-secondary-700">
            Confirm Password
          </label>
          <div className="relative">
            <input
              type="password"
              placeholder="Confirm your new password"
              className={inputClasses('confirmPassword', !!errors.confirmPassword)}
              onFocus={() => setFocusedField('confirmPassword')}
              {...register('confirmPassword', {
                onBlur: () => setFocusedField(null),
              })}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
          </div>
          {errors.confirmPassword && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-danger-600">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* Live password requirements */}
        <div className="rounded-xl bg-secondary-50 p-4">
          <p className="mb-3 text-sm font-medium text-secondary-700">Password requirements:</p>
          <div className="space-y-2">
            {checks.map((check, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={cn(
                    'flex h-4 w-4 items-center justify-center rounded-full transition-colors',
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

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Setting password..."
          disabled={!isValid || isLoading}
        >
          Set Password & Continue
          <svg className="ml-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </Button>
      </form>
    </div>
  );
}
