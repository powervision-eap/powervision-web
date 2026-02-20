'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { TextLink, Button } from '@/components/ui';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/cn';

const DEV_MODE = false;

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, 'Password must be at least 12 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || (DEV_MODE ? 'demo-token' : null);

  const { isLoading, error, resetPassword, clearError } = useAuthStore();
  const [isSuccess, setIsSuccess] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const password = watch('password', '');

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  useEffect(() => {
    if (!DEV_MODE && !token) {
      router.replace('/forgot-password');
    }
  }, [token, router]);

  async function onSubmit(data: ResetPasswordForm) {
    if (!token) return;

    const success = await resetPassword(token, data.password);
    if (success) {
      setIsSuccess(true);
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

  // Password strength checks
  const checks = [
    { label: 'At least 12 characters', valid: password.length >= 12 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', valid: /[a-z]/.test(password) },
    { label: 'One number', valid: /[0-9]/.test(password) },
    { label: 'One special character', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  if (!token) {
    return null;
  }

  if (isSuccess) {
    return (
      <div className="w-full text-center">
        {/* Success Icon */}
        <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/25">
          <svg
            className="h-10 w-10 text-ivory"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="mb-2 text-2xl font-semibold">Password Reset!</h1>
        <p className="mb-8 text-secondary-600">
          Your password has been successfully reset. You can now sign in with your new password.
        </p>

        <TextLink
          href="/login"
          variant="arrow"
          className="w-full justify-center rounded-xl bg-primary-600 px-6 py-4 font-semibold text-ivory hover:bg-primary-700 hover:no-underline hover:shadow-lg hover:shadow-primary-600/25 active:scale-[0.98]"
        >
          Sign In
        </TextLink>
      </div>
    );
  }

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
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
            />
          </svg>
        </div>

        <h1 className="mb-2 text-2xl font-semibold">Set New Password</h1>
        <p className="text-secondary-500">Create a strong password for your account</p>
      </div>

      {/* Error message */}
      {error && (
        <div className="border-danger-200 mb-6 flex items-start gap-3 rounded-xl border-2 bg-danger-50 p-4">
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
              placeholder="Enter new password"
              className={inputClasses('password', !!errors.password)}
              onFocus={() => setFocusedField('password')}
              {...register('password', {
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
          {errors.password && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-danger-600">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {errors.password.message}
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
              placeholder="Confirm new password"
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

        {/* Password requirements */}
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

        <Button type="submit" size="lg" fullWidth isLoading={isLoading} loadingText="Resetting...">
          Reset Password
        </Button>

        <Button variant="ghost" size="lg" fullWidth asChild>
          <Link href="/login" className="inline-flex items-center justify-center">
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to Sign In
          </Link>
        </Button>
      </form>
    </div>
  );
}
