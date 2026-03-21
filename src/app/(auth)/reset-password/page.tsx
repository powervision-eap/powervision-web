'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { TextLink, Button, PasswordStrengthIndicator } from '@/components/ui';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/stores/auth-store';
import { authApi } from '@/lib/api';
import { cn } from '@/lib/cn';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';

const DEV_MODE = false;

type ResetPasswordForm = ResetPasswordInput;

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || (DEV_MODE ? 'demo-token' : null);

  const { isLoading, error, resetPassword, clearError } = useAuthStore();
  const { formRef, onValidationError } = useFormValidation();
  const [isSuccess, setIsSuccess] = useState(false);
  const [tokenInvalid, setTokenInvalid] = useState(false);
  const [tokenChecking, setTokenChecking] = useState(true);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(5);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onTouched',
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

  useEffect(() => {
    if (!token || DEV_MODE) {
      setTokenChecking(false);
      return;
    }
    authApi
      .validateResetToken(token)
      .then((res) => {
        if (!res.data.valid) setTokenInvalid(true);
      })
      .catch((err) => {
        // .catch() fires only on network / server errors (non-200 without a
        // valid JSON body). A genuinely invalid token comes through .then() as
        // { valid: false } — not here. Don't block the user: let the form
        // render and surface a real error only if they attempt to submit.
        console.error('Token validation request failed, allowing form to render', err);
      })
      .finally(() => setTokenChecking(false));
  }, [token]);

  useEffect(() => {
    if (!isSuccess) return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          router.replace('/login?reset=success');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSuccess, router]);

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

  if (!token) {
    return null;
  }

  if (tokenChecking) {
    return (
      <div className="flex w-full items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-secondary-200 border-t-primary-600" />
      </div>
    );
  }

  if (tokenInvalid) {
    return (
      <div className="w-full text-center">
        <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-danger-500 to-danger-600 shadow-lg shadow-danger-500/25">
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
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
        <h1 className="mb-2 text-2xl font-semibold">Link Expired or Invalid</h1>
        <p className="mb-8 text-secondary-600">
          This password reset link has expired or has already been used. Please request a new one.
        </p>
        <TextLink
          href="/forgot-password"
          variant="arrow"
          className="w-full justify-center rounded-xl bg-primary-600 px-6 py-4 font-semibold text-ivory hover:bg-primary-700 hover:no-underline hover:shadow-lg hover:shadow-primary-600/25 active:scale-[0.98]"
        >
          Request New Link
        </TextLink>
      </div>
    );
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
          Your password has been successfully reset. You will be redirected to the sign-in page in{' '}
          {countdown} seconds.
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
        noValidate
        className="space-y-5"
      >
        {/* New Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-secondary-700">
            New Password<span className="ml-1 text-danger-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showNewPassword ? 'text' : 'password'}
              placeholder="Enter new password"
              className={inputClasses('password', !!errors.password)}
              onFocus={() => setFocusedField('password')}
              {...register('password', {
                onBlur: () => setFocusedField(null),
              })}
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400 transition-colors hover:text-secondary-600 focus:text-secondary-600 focus:outline-none"
            >
              {showNewPassword ? (
                // Eye-off icon (password visible, click to hide)
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              ) : (
                // Eye icon (password hidden, click to show)
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              )}
            </button>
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
            Confirm Password<span className="ml-1 text-danger-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Confirm new password"
              className={inputClasses('confirmPassword', !!errors.confirmPassword)}
              onFocus={() => setFocusedField('confirmPassword')}
              {...register('confirmPassword', {
                onBlur: () => setFocusedField(null),
              })}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400 transition-colors hover:text-secondary-600 focus:text-secondary-600 focus:outline-none"
            >
              {showConfirmPassword ? (
                // Eye-off icon (password visible, click to hide)
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              ) : (
                // Eye icon (password hidden, click to show)
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              )}
            </button>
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
        <PasswordStrengthIndicator password={password} />

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isLoading}
          loadingText="Resetting..."
          disabled={isLoading}
        >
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
