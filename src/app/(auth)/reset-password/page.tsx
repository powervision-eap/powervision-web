'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button, PasswordStrengthIndicator, Input } from '@/components/ui';
import { BackToSignIn } from '../_components/back-to-sign-in';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '@/stores/auth-store';
import { authApi } from '@/lib/api';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';

type ResetPasswordForm = ResetPasswordInput;

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const { isLoading, error, resetPassword, clearError } = useAuthStore();
  const { formRef, onValidationError } = useFormValidation();
  const [isSuccess, setIsSuccess] = useState(false);
  const [tokenInvalid, setTokenInvalid] = useState(false);
  const [tokenChecking, setTokenChecking] = useState(true);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(5);
  // Tracks whether the user has clicked "Reset Password" at least once.
  // Guards the post-submit error filter from treating a pre-populated store
  // error as a token error before the user has interacted with the form.
  const hasAttemptedSubmit = useRef(false);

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

  // After a submit attempt, if the store error indicates an invalid/expired
  // token (e.g. pre-flight validation was skipped due to a network failure but
  // the actual reset call caught it), switch to the "Link Expired or Invalid"
  // UI instead of showing the raw error banner in the form.
  useEffect(() => {
    if (!error || !hasAttemptedSubmit.current) return;
    const isTokenError =
      error.toLowerCase().includes('invalid') || error.toLowerCase().includes('expired');
    if (isTokenError) {
      clearError();
      setTokenInvalid(true);
    }
  }, [error, clearError]);

  useEffect(() => {
    if (!token) {
      router.replace('/forgot-password');
    }
  }, [token, router]);

  useEffect(() => {
    if (!token) {
      setTokenChecking(false);
      return;
    }

    // Cancelled flag guards against React Strict Mode's double-invocation in
    // development: when the effect is cleaned up before the async call settles
    // (unmount or re-mount), state updates are suppressed so the second call's
    // result is the only one that takes effect.
    let cancelled = false;

    authApi
      .validateResetToken(token)
      .then((res) => {
        if (cancelled) return;
        if (!res.data.valid) setTokenInvalid(true);
      })
      .catch((err) => {
        if (cancelled) return;
        // .catch() fires only on network / server errors (non-200 without a
        // valid JSON body). A genuinely invalid token comes through .then() as
        // { valid: false } — not here. Don't block the user: let the form
        // render and surface a real error only if they attempt to submit.
        console.error('Token validation request failed, allowing form to render', err);
      })
      .finally(() => {
        if (!cancelled) setTokenChecking(false);
      });

    return () => {
      cancelled = true;
    };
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
    hasAttemptedSubmit.current = true;
    const success = await resetPassword(token, data.password);
    if (success) {
      setIsSuccess(true);
    }
  }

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
        <Button asChild size="lg" className="w-full">
          <Link href="/forgot-password">Request New Link →</Link>
        </Button>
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

        <Button asChild size="lg" className="w-full">
          <Link href="/login">Sign In →</Link>
        </Button>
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
        <Input
          label="New Password"
          type={showNewPassword ? 'text' : 'password'}
          placeholder="Enter new password"
          autoComplete="new-password"
          required
          error={errors.password?.message}
          action={
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              aria-label={showNewPassword ? 'Hide password' : 'Show password'}
              className="text-secondary-400 transition-colors hover:text-secondary-600 focus:text-secondary-600 focus:outline-none"
            >
              {showNewPassword ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              ) : (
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
          }
          {...register('password')}
        />

        {/* Confirm Password */}
        <Input
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          placeholder="Confirm new password"
          autoComplete="new-password"
          required
          error={errors.confirmPassword?.message}
          action={
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              className="text-secondary-400 transition-colors hover:text-secondary-600 focus:text-secondary-600 focus:outline-none"
            >
              {showConfirmPassword ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              ) : (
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
          }
          {...register('confirmPassword')}
        />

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

        <BackToSignIn />
      </form>
    </div>
  );
}
