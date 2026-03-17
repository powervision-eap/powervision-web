'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui';
import Image from 'next/image';
import { useAuthStore } from '@/stores/auth-store';
import { getRoleDefaultPath } from '@/lib/auth';
import { cn } from '@/lib/cn';

const MAX_RESENDS = 5;

export default function OtpPage() {
  const router = useRouter();
  const { pendingEmail, otpRequired, isLoading, error, verifyOtp, resendOtp, clearError } =
    useAuthStore();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [resendError, setResendError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  // Prevent double-submit: auto-submit on 6th digit + button click can race
  const isSubmittingRef = useRef(false);

  const displayEmail = pendingEmail;

  // Wait one tick before checking guard — ensures Zustand store has propagated
  // from the login page navigation before we decide to redirect back.
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!otpRequired || !pendingEmail) {
      router.replace('/login');
    }
  }, [mounted, otpRequired, pendingEmail, router]);

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [resendCooldown]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  function handleChange(index: number, value: string): void {
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    clearError();

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (value && index === 5) {
      const code = newOtp.join('');
      if (code.length === 6) {
        void handleSubmit(code);
      }
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);

    if (/^\d+$/.test(pastedData)) {
      const newOtp = [...otp];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i] || '';
      }
      setOtp(newOtp);

      const lastIndex = Math.min(pastedData.length - 1, 5);
      inputRefs.current[lastIndex]?.focus();

      if (pastedData.length === 6) {
        void handleSubmit(pastedData);
      }
    }
  }

  async function handleSubmit(code?: string) {
    const otpCode = code || otp.join('');
    if (otpCode.length !== 6) return;

    // TC-2.4: after 3 wrong attempts the backend marks the OTP as used —
    // guard on the frontend too so the user cannot keep submitting.
    if (wrongAttempts >= 3) return;

    // Double-submit guard: auto-submit (last digit) and button click can race
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;

    try {
      const success = await verifyOtp(otpCode);
      if (!success) {
        setWrongAttempts((c) => c + 1);
        return;
      }
      if (success) {
        // Get updated state after verifyOtp resolves
        const storeState = useAuthStore.getState();
        // requiresPasswordChange path: backend returned tempToken instead of user
        if (storeState.firstLoginRequired) {
          router.push('/set-password');
        } else if (storeState.user?.isFirstLogin) {
          router.push('/set-password');
        } else {
          router.push(getRoleDefaultPath(storeState.user?.role));
        }
      }
    } finally {
      isSubmittingRef.current = false;
    }
  }

  async function handleResend() {
    if (resendCount >= MAX_RESENDS) return;
    setResendError(null);
    const success = await resendOtp();
    if (success) {
      setResendCount((c) => c + 1);
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      // Reset wrong-attempt counter so the new code can actually be entered.
      // Without this, a user locked out (wrongAttempts >= 3) who resends would
      // receive a fresh OTP but find the inputs still disabled — permanently stuck.
      setWrongAttempts(0);
      clearError();
      inputRefs.current[0]?.focus();
    } else {
      // Move the backend error message (e.g. "Too many OTP requests…") into the
      // dedicated resend-error banner, then clear the store error so it doesn't
      // also appear in the verify-error banner under the "Authentication failed" header.
      const backendMsg = useAuthStore.getState().error;
      setResendError(backendMsg ?? 'Failed to send a new code. Please try again.');
      clearError();
    }
  }

  if (!displayEmail) {
    return null;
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
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>

        <h1 className="mb-2 text-2xl font-semibold">Verify Your Identity</h1>
        <p className="text-secondary-500">We sent a 6-digit code to</p>
        <p className="mt-1 font-medium text-secondary-900">{displayEmail}</p>
      </div>

      {/* Verify error — suppressed once the lock banner takes over at 3 wrong attempts.
          Resend failures are surfaced separately via resendError state above. */}
      {error && wrongAttempts < 3 && (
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

      {wrongAttempts >= 3 && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border-2 border-danger-200 bg-danger-50 p-4">
          <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-danger-500">
            <svg className="h-3 w-3 text-ivory" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div>
            <p className="text-danger-800 text-sm font-medium">OTP entry locked</p>
            <p className="mt-0.5 text-sm text-danger-700">
              Too many incorrect attempts have been made. For your security, this code is no longer
              valid.{' '}
              {resendCount < MAX_RESENDS
                ? 'Please request a new code below.'
                : "You've also reached the maximum number of code requests. Please wait a few minutes and sign in again to receive a new code."}
            </p>
          </div>
        </div>
      )}

      {/* Resend error — shown when resendOtp() fails, even if wrongAttempts >= 3 */}
      {resendError && (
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
          <p className="text-sm text-danger-700">{resendError}</p>
        </div>
      )}

      {/* OTP inputs */}
      <div className="mb-8 flex justify-center gap-3">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el: HTMLInputElement | null) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={cn(
              'h-14 w-12 rounded-xl border-2 text-center text-2xl font-semibold outline-none transition-all duration-200',
              digit
                ? 'border-primary-500 bg-primary-50'
                : 'border-secondary-200 bg-ivory hover:border-secondary-300',
              'focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10',
            )}
            disabled={isLoading || wrongAttempts >= 3}
          />
        ))}
      </div>

      {/* Submit button — TC-2.4: disabled after 3 wrong attempts (OTP is invalidated by backend) */}
      <Button
        type="button"
        size="lg"
        fullWidth
        onClick={() => handleSubmit()}
        disabled={otp.join('').length !== 6 || wrongAttempts >= 3}
        isLoading={isLoading}
        loadingText="Verifying..."
      >
        Verify Code
      </Button>

      {/* Resend link */}
      <div className="mt-6 text-center">
        {resendCount >= MAX_RESENDS ? (
          <p className="text-sm text-secondary-500">
            You&apos;ve reached the maximum number of code requests. Please wait a few minutes and{' '}
            <a href="/login" className="text-primary-600 hover:underline">
              sign in again
            </a>{' '}
            to receive a new code.
          </p>
        ) : (
          <p className="text-sm text-secondary-500">
            Didn&apos;t receive the code?{' '}
            {resendCooldown > 0 ? (
              <span className="text-secondary-400">Resend in {resendCooldown}s</span>
            ) : (
              <Button
                variant="link"
                size="sm"
                onClick={handleResend}
                disabled={isLoading}
                className="h-auto p-0"
              >
                Resend Code
              </Button>
            )}
            {resendCount > 0 && (
              <span className="ml-2 text-xs text-secondary-400">
                ({resendCount}/{MAX_RESENDS})
              </span>
            )}
          </p>
        )}
      </div>

      {/* Back to login */}
      <div className="mt-4">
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

      {/* Footer */}
      <div className="mt-8 rounded-xl bg-secondary-50 p-4 text-center">
        <p className="text-xs text-secondary-500">
          This code will expire in 5 minutes. Please enter it promptly to continue.
        </p>
      </div>
    </div>
  );
}
