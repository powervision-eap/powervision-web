'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { cn } from '@/lib/cn';
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  PageHeader,
} from '@/components/ui';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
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
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordPage() {
  const { isLoading, error, changePassword, clearError } = useAuthStore();
  const toast = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onChange',
  });

  const newPassword = watch('newPassword', '');
  const passwordChecks = [
    { label: 'At least 12 characters', valid: newPassword.length >= 12 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(newPassword) },
    { label: 'One lowercase letter', valid: /[a-z]/.test(newPassword) },
    { label: 'One number', valid: /[0-9]/.test(newPassword) },
    { label: 'One special character (@ $ ! % * ? & #)', valid: /[@$!%*?&#]/.test(newPassword) },
  ];

  async function onSubmit(data: ChangePasswordForm) {
    clearError();
    const success = await changePassword(data.currentPassword, data.newPassword);

    if (success) {
      setIsSuccess(true);
      reset();
      toast.success('Password Changed', 'Your password has been updated successfully.');

      // Reset success state after a delay
      setTimeout(() => setIsSuccess(false), 3000);
    }
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Change Password"
        description="Update your account password"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Change Password' },
        ]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Update Your Password</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Success message */}
          {isSuccess && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border-2 border-success-200 bg-success-50 p-4 text-sm text-success-700">
              <svg
                className="h-5 w-5 text-success-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Password changed successfully!
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-6 rounded-xl border-2 border-danger-200 bg-danger-50 p-4 text-sm text-danger-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Current Password"
              type="password"
              placeholder="Enter your current password"
              error={errors.currentPassword?.message}
              {...register('currentPassword')}
            />

            <Input
              label="New Password"
              type="password"
              placeholder="Enter new password"
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />

            <Input
              label="Confirm New Password"
              type="password"
              placeholder="Confirm new password"
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />

            {/* Password requirements — live validation */}
            <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 p-4">
              <p className="mb-3 text-sm font-medium text-secondary-700">Password Requirements:</p>
              <div className="space-y-2">
                {passwordChecks.map((check, i) => (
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

            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => reset()}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isLoading} disabled={!isValid || isLoading}>
                Update Password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Security note */}
      <div className="mt-6 rounded-xl border-2 border-info-200 bg-info-50 p-4">
        <div className="flex gap-3">
          <svg
            className="mt-0.5 h-5 w-5 flex-shrink-0 text-info-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <p className="text-info-900 text-sm font-medium">Security Note</p>
            <p className="mt-1 text-sm text-info-700">
              For your security, you will be logged out of all other sessions after changing your
              password. You will need to sign in again on other devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
