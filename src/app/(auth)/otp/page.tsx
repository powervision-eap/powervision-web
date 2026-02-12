'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui';
import Image from 'next/image';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/cn';

const DEV_MODE = false;

export default function OtpPage() {
  const router = useRouter();
  const {
    pendingEmail,
    otpRequired,
    isLoading,
    error,
    verifyOtp,
    resendOtp,
    clearError,
  } = useAuthStore();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const displayEmail = pendingEmail || (DEV_MODE ? 'demo@powervision.com' : null);

  useEffect(() => {
    if (!DEV_MODE && (!otpRequired || !pendingEmail)) {
      router.replace('/login');
    }
  }, [otpRequired, pendingEmail, router]);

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

    const success = await verifyOtp(otpCode);
    if (success) {
      router.push('/dashboard');
    }
  }

  async function handleResend() {
    const success = await resendOtp();
    if (success) {
      setResendCooldown(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  }

  if (!displayEmail) {
    return null;
  }

  return (
    <div className="w-full">
      {/* Logo & Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center mb-6">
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
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 mb-6 shadow-lg shadow-primary-500/25">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <h1 className="text-2xl font-semibold text-secondary-900 mb-2">Verify Your Identity</h1>
        <p className="text-secondary-500">
          We sent a 6-digit code to
        </p>
        <p className="font-medium text-secondary-900 mt-1">{displayEmail}</p>
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 p-4 bg-danger-50 border-2 border-danger-200 rounded-xl flex items-start gap-3">
          <div className="w-5 h-5 rounded-full bg-danger-500 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-sm text-danger-700">{error}</p>
        </div>
      )}

      {/* OTP inputs */}
      <div className="flex justify-center gap-3 mb-8">
        {otp.map((digit, index) => (
          <input
            key={index}
            ref={(el: HTMLInputElement | null) => { inputRefs.current[index] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            className={cn(
              'w-12 h-14 text-center text-2xl font-semibold border-2 rounded-xl transition-all duration-200 outline-none',
              digit
                ? 'border-primary-500 bg-primary-50'
                : 'border-secondary-200 bg-white hover:border-secondary-300',
              'focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10'
            )}
            disabled={isLoading}
          />
        ))}
      </div>

      {/* Submit button */}
      <Button
        type="button"
        size="lg"
        fullWidth
        onClick={() => handleSubmit()}
        disabled={otp.join('').length !== 6}
        isLoading={isLoading}
        loadingText="Verifying..."
      >
        Verify Code
      </Button>

      {/* Resend link */}
      <div className="mt-6 text-center">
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
              className="p-0 h-auto"
            >
              Resend Code
            </Button>
          )}
        </p>
      </div>

      {/* Back to login */}
      <div className="mt-4">
        <Button variant="ghost" size="lg" fullWidth asChild>
          <Link href="/login" className="inline-flex items-center justify-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Sign In
          </Link>
        </Button>
      </div>

      {/* Footer */}
      <div className="mt-8 p-4 bg-secondary-50 rounded-xl text-center">
        <p className="text-xs text-secondary-500">
          Code expires in 10 minutes
        </p>
      </div>
    </div>
  );
}
