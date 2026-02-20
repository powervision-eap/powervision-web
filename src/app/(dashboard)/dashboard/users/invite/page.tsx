'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, PageHeader } from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { usersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { cn } from '@/lib/cn';

const ROLES = [
  { value: 'super_admin', label: 'Super Admin' },
  { value: 'admin', label: 'Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'coordinator', label: 'Coordinator' },
  { value: 'provider', label: 'Provider' },
  { value: 'hotline', label: 'Hotline' },
  { value: 'hr_poc', label: 'HR POC' },
  { value: 'account_manager', label: 'Account Manager' },
  { value: 'scheduler', label: 'Scheduler' },
] as const;

const inviteUserSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Please enter a valid email address'),
    role: z.enum([
      'super_admin',
      'admin',
      'manager',
      'coordinator',
      'provider',
      'hotline',
      'hr_poc',
      'account_manager',
      'scheduler',
    ]),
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

type InviteUserForm = z.infer<typeof inviteUserSchema>;

const inputClasses =
  'w-full rounded-xl border-2 border-secondary-200 px-4 py-2.5 text-secondary-900 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20';

const inputErrorClasses =
  'w-full rounded-xl border-2 border-danger-400 px-4 py-2.5 text-secondary-900 transition-all duration-200 focus:border-danger-500 focus:outline-none focus:ring-4 focus:ring-danger-500/10';

export default function InviteUserPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<InviteUserForm>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      role: 'coordinator',
    },
  });

  const password = watch('password', '');

  const checks = [
    { label: 'At least 12 characters', valid: password.length >= 12 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', valid: /[a-z]/.test(password) },
    { label: 'One number', valid: /[0-9]/.test(password) },
    { label: 'One special character', valid: /[^A-Za-z0-9]/.test(password) },
  ];

  async function onSubmit(data: InviteUserForm) {
    setIsSubmitting(true);
    try {
      await usersService.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        role: data.role,
        password: data.password,
      });
      addToast({ type: 'success', title: 'User invited', message: 'User invited successfully' });
      router.push('/dashboard/users');
    } catch (error) {
      addToast({ type: 'error', title: 'Invite failed', message: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invite User"
        description="Create a new staff account"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Users', href: '/dashboard/users' },
          { label: 'Invite User' },
        ]}
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard/users">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back
            </Link>
          </Button>
        }
      />

      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border-2 border-secondary-100 bg-white p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Name fields */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  First Name
                </label>
                <input
                  type="text"
                  placeholder="Enter first name"
                  className={errors.firstName ? inputErrorClasses : inputClasses}
                  {...register('firstName')}
                />
                {errors.firstName && (
                  <p className="mt-1.5 text-sm text-danger-600">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Last Name
                </label>
                <input
                  type="text"
                  placeholder="Enter last name"
                  className={errors.lastName ? inputErrorClasses : inputClasses}
                  {...register('lastName')}
                />
                {errors.lastName && (
                  <p className="mt-1.5 text-sm text-danger-600">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter email address"
                className={errors.email ? inputErrorClasses : inputClasses}
                {...register('email')}
              />
              {errors.email && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.email.message}</p>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">Role</label>
              <select
                className={errors.role ? inputErrorClasses : inputClasses}
                {...register('role')}
              >
                {ROLES.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
              {errors.role && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.role.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Temporary Password
              </label>
              <input
                type="password"
                placeholder="Enter temporary password"
                className={errors.password ? inputErrorClasses : inputClasses}
                {...register('password')}
              />
              {errors.password && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Confirm Password
              </label>
              <input
                type="password"
                placeholder="Confirm temporary password"
                className={errors.confirmPassword ? inputErrorClasses : inputClasses}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Password strength indicator */}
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

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-secondary-100 pt-6">
              <Button variant="outline" type="button" asChild>
                <Link href="/dashboard/users">Cancel</Link>
              </Button>
              <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                  />
                </svg>
                Create User
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
