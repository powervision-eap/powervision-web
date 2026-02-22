'use client';

import { useEffect, useState } from 'react';
import { TextLink, Button } from '@/components/ui';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { getRoleDefaultPath } from '@/lib/auth';
import { cn } from '@/lib/cn';

// Dev mode flag — set to false for real API integration
const DEV_MODE = false;

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionExpired = searchParams.get('session') === 'expired';
  const loggedOut = searchParams.get('loggedout') === 'true';

  const {
    isLoading,
    error,
    isAuthenticated,
    firstLoginRequired,
    loginAttempts,
    user,
    login,
    clearError,
  } = useAuthStore();
  const [devLoading, setDevLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const [emailVal, passwordVal] = watch(['email', 'password']);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.isFirstLogin) {
        router.replace('/first-login');
      } else {
        router.replace(getRoleDefaultPath(user.role));
      }
    }
  }, [isAuthenticated, user, router]);

  // Redirect to first-login page when password change required (still needed for SSO path)
  useEffect(() => {
    if (firstLoginRequired) {
      router.push('/first-login');
    }
  }, [firstLoginRequired, router]);

  // Clear error on unmount
  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  async function onSubmit(data: LoginForm) {
    // Dev mode - bypass authentication and go straight to dashboard
    if (DEV_MODE) {
      setDevLoading(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 800);
      return;
    }

    const success = await login(data.email, data.password);
    if (!success) return; // error already set in store

    // Read final state directly — avoids useEffect race with React 18 Strict Mode
    // and Next.js RSC loading boundaries swapping the store before effects fire.
    const {
      otpRequired: otp,
      firstLoginRequired: firstLogin,
      isAuthenticated,
      user: authUser,
    } = useAuthStore.getState();

    if (otp) {
      router.push('/otp');
    } else if (firstLogin) {
      router.push('/first-login');
    } else if (isAuthenticated && authUser) {
      router.push(getRoleDefaultPath(authUser.role));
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
        <h1 className="mb-2 text-2xl font-semibold">Welcome back</h1>
        <p className="text-secondary-500">Sign in to access your dashboard</p>
      </div>

      {/* Logged out confirmation */}
      {loggedOut && !sessionExpired && (
        <div className="border-success-200 mb-6 flex items-start gap-3 rounded-xl border-2 bg-success-50 p-4">
          <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-success-500">
            <svg className="h-3 w-3 text-ivory" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div>
            <p className="text-success-800 text-sm font-medium">Signed out successfully</p>
            <p className="mt-0.5 text-sm text-success-700">
              You have been signed out. Sign in again to continue.
            </p>
          </div>
        </div>
      )}

      {/* Session expired message */}
      {sessionExpired && (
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
            <p className="text-sm font-medium text-amber-800">Session expired</p>
            <p className="mt-0.5 text-sm text-amber-700">Please sign in again to continue.</p>
          </div>
        </div>
      )}

      {/* Account lockout warning — shown after 3 failed attempts */}
      {loginAttempts >= 3 && !DEV_MODE && (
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
            <p className="text-sm font-medium text-amber-800">Too many failed attempts</p>
            <p className="mt-0.5 text-sm text-amber-700">
              {loginAttempts >= 5
                ? 'Your account has been locked for 15 minutes. Please try again later or reset your password.'
                : `${5 - loginAttempts} attempt${5 - loginAttempts === 1 ? '' : 's'} remaining before your account is locked.`}
            </p>
          </div>
        </div>
      )}

      {/* Dev mode banner */}
      {DEV_MODE && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border-2 border-primary-200 bg-primary-50 p-4">
          <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary-500">
            <svg className="h-3 w-3 text-ivory" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-primary-800">Development Mode</p>
            <p className="mt-0.5 text-sm text-primary-700">
              Authentication bypassed. Click Sign In to continue.
            </p>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && !DEV_MODE && (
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
          <div>
            <p className="text-danger-800 text-sm font-medium">Authentication failed</p>
            <p className="mt-0.5 text-sm text-danger-700">{error}</p>
          </div>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Email Field */}
        <div>
          <label className="mb-2 block text-sm font-medium text-secondary-700">Email Address</label>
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

        {/* Password Field */}
        <div>
          <label className="mb-2 block text-sm font-medium text-secondary-700">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              className={inputClasses('password', !!errors.password)}
              onFocus={() => setFocusedField('password')}
              {...register('password', {
                onBlur: () => setFocusedField(null),
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400 transition-colors hover:text-secondary-600 focus:text-secondary-600 focus:outline-none"
            >
              {showPassword ? (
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

        {/* Forgot password link */}
        <div className="flex justify-end">
          <TextLink
            href="/forgot-password"
            className="-mx-2 -my-1 rounded-xl px-2 py-1 hover:bg-primary-50"
          >
            Forgot password?
          </TextLink>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          size="lg"
          fullWidth
          disabled={!emailVal || !passwordVal}
          isLoading={isLoading || devLoading}
          loadingText="Signing in..."
        >
          Sign In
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
