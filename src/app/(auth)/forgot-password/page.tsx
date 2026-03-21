'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/cn';
import { emailField } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';

const forgotPasswordSchema = z.object({
  email: emailField(),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPage() {
  const { isLoading, error, forgotPassword, clearError } = useAuthStore();
  const { formRef, onValidationError } = useFormValidation();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onTouched',
  });

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  async function onSubmit(data: ForgotPasswordForm) {
    await forgotPassword(data.email);
    setIsSubmitted(true);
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

  if (isSubmitted) {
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
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>

        <h1 className="mb-2 text-2xl font-semibold">Check Your Email</h1>
        <p className="mb-6 text-secondary-600">
          If this email address is registered in our system, a password reset link will be sent to
          it.
        </p>

        <div className="mb-8 rounded-xl bg-secondary-50 p-4">
          <p className="text-sm text-secondary-600">
            Didn&apos;t receive the email? Please check your spam or junk folder, or try again.
          </p>
        </div>

        <div className="space-y-3">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            onClick={() => {
              setIsSubmitted(false);
              clearError();
            }}
          >
            Try Again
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
        </div>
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

        <h1 className="mb-2 text-2xl font-semibold">Forgot Password?</h1>
        <p className="text-secondary-500">No worries, we&apos;ll send you reset instructions</p>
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
      <form
        ref={formRef}
        onSubmit={handleSubmit(onSubmit, onValidationError)}
        className="space-y-5"
        noValidate
      >
        <div>
          <label className="mb-2 block text-sm font-medium text-secondary-700">
            Email Address<span className="ml-1 text-danger-500">*</span>
          </label>
          <div className="relative">
            <input
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className={inputClasses('email', !!errors.email)}
              onFocus={() => setFocusedField('email')}
              {...register('email', {
                onBlur: () => setFocusedField(null),
              })}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
          </div>
          {errors.email && (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-danger-600">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
              {errors.email.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Sending..."
          disabled={isLoading}
        >
          Send Reset Link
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

      {/* Help text */}
      <div className="mt-8 rounded-xl bg-secondary-50 p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-secondary-200">
            <svg className="h-3 w-3 text-secondary-600" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <p className="text-xs text-secondary-600">
            For security reasons, if the email address exists in our system, you will receive a
            password reset link shortly. The link will expire in 1 hour.
          </p>
        </div>
      </div>
    </div>
  );
}
