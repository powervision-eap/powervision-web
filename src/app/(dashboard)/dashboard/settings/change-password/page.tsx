'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth-store';
import { useToast } from '@/stores/ui-store';
import { changePasswordSchema } from '@/lib/validators';
import { useScrollToError } from '@/hooks/use-scroll-to-error';
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  PageHeader,
  PasswordStrengthIndicator,
} from '@/components/ui';

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function ChangePasswordPage() {
  const { isLoading, error, changePassword, clearError } = useAuthStore();
  const toast = useToast();
  const { formRef, scrollToFirstError } = useScrollToError();
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    mode: 'onTouched',
  });

  const newPassword = watch('newPassword', '');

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

          <form
            ref={formRef}
            onSubmit={handleSubmit(onSubmit, scrollToFirstError)}
            noValidate
            className="space-y-6"
          >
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
            <PasswordStrengthIndicator password={newPassword} />

            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => reset()}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isLoading} disabled={isLoading}>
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
