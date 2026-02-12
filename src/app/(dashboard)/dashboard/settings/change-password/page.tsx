'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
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
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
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
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
  });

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
            <div className="mb-6 p-4 text-sm text-success-700 bg-success-50 border-2 border-success-200 rounded-xl flex items-center gap-2">
              <svg className="w-5 h-5 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Password changed successfully!
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 text-sm text-danger-700 bg-danger-50 border-2 border-danger-200 rounded-xl">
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

            {/* Password requirements */}
            <div className="p-4 bg-secondary-50 border-2 border-secondary-100 rounded-xl">
              <p className="text-sm font-medium text-secondary-700 mb-2">
                Password Requirements:
              </p>
              <ul className="text-sm text-secondary-500 space-y-1">
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                  At least 8 characters
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                  One uppercase letter (A-Z)
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                  One lowercase letter (a-z)
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                  One number (0-9)
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                  </svg>
                  One special character (!@#$%^&*)
                </li>
              </ul>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => reset()}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isLoading}>
                Update Password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Security note */}
      <div className="mt-6 p-4 bg-info-50 border-2 border-info-200 rounded-xl">
        <div className="flex gap-3">
          <svg className="w-5 h-5 text-info-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-info-900">Security Note</p>
            <p className="text-sm text-info-700 mt-1">
              For your security, you will be logged out of all other sessions after changing your password.
              You will need to sign in again on other devices.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
