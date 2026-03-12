'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, PageHeader } from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { usersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { rolesService, type Role } from '@/lib/services/roles';
import { emailField, strongPasswordField, getPasswordChecks } from '@/lib/validators';
import { cn } from '@/lib/cn';

const inviteUserSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: emailField(),
    roleId: z.string().uuid('Please select a valid role'),
    password: z.union([strongPasswordField, z.literal('')]).optional(),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => {
      if (!data.password) return true; // no password set — skip confirm check
      return data.password === data.confirmPassword;
    },
    {
      message: 'The passwords you entered do not match. Please try again.',
      path: ['confirmPassword'],
    },
  );

type InviteUserForm = z.infer<typeof inviteUserSchema>;

const inputClasses =
  'w-full rounded-xl border-2 border-secondary-200 px-4 py-2.5 text-secondary-900 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20';

const inputErrorClasses =
  'w-full rounded-xl border-2 border-danger-400 px-4 py-2.5 text-secondary-900 transition-all duration-200 focus:border-danger-500 focus:outline-none focus:ring-4 focus:ring-danger-500/10';

export default function InviteUserPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<InviteUserForm>({
    resolver: zodResolver(inviteUserSchema),
    mode: 'onChange',
  });

  const passwordValue = watch('password', '');
  const confirmPasswordValue = watch('confirmPassword', '');

  // Disable submit when the admin has started typing a password but it is
  // not yet valid or the confirm field doesn't match.
  const passwordBlocksSave =
    !!passwordValue &&
    (!getPasswordChecks(passwordValue).every((c) => c.valid) ||
      passwordValue !== confirmPasswordValue);

  // Fetch available roles on mount
  useEffect(() => {
    let cancelled = false;
    async function loadRoles() {
      try {
        const response = await rolesService.list();
        const roles = response.data.data ?? [];
        // Filter to roles with CMS access (staff roles only)
        const staffRoles = roles.filter((r) => r.cmsAccess);
        if (!cancelled) setAvailableRoles(staffRoles);
      } catch (error) {
        if (!cancelled)
          addToast({
            type: 'error',
            title: 'Failed to load roles',
            message: getErrorMessage(error),
          });
      } finally {
        if (!cancelled) setIsLoadingRoles(false);
      }
    }
    void loadRoles();
    return () => {
      cancelled = true;
    };
  }, [addToast]);

  async function onSubmit(data: InviteUserForm) {
    setIsSubmitting(true);
    try {
      await usersService.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        roleId: data.roleId,
        ...(data.password ? { password: data.password } : {}),
      });
      addToast({
        type: 'success',
        title: 'User invited',
        message: data.password
          ? 'Account created. Share the password you set with the user directly.'
          : 'The account has been successfully created. A temporary password has been sent to the user\u2019s registered email address.',
      });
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
              {isLoadingRoles ? (
                <div className="flex h-11 items-center justify-center rounded-xl border-2 border-secondary-200 bg-ivory px-4">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
                  <span className="ml-2 text-sm text-secondary-500">Loading roles...</span>
                </div>
              ) : (
                <select
                  className={errors.roleId ? inputErrorClasses : inputClasses}
                  {...register('roleId')}
                  disabled={availableRoles.length === 0}
                >
                  <option value="">Select a role...</option>
                  {availableRoles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.displayName}
                    </option>
                  ))}
                </select>
              )}
              {errors.roleId && (
                <p className="mt-1.5 text-sm text-danger-600">{errors.roleId.message}</p>
              )}
              {!isLoadingRoles && availableRoles.length === 0 && (
                <p className="mt-1.5 text-sm text-danger-600">
                  No roles are currently available. Please contact your administrator for
                  assistance.
                </p>
              )}
            </div>

            {/* Password (optional) */}
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Password{' '}
                <span className="font-normal text-secondary-400">
                  (optional — leave blank to auto-generate)
                </span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password"
                  className={`${errors.password ? inputErrorClasses : inputClasses} pr-11`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400 transition-colors hover:text-secondary-600 focus:outline-none"
                  tabIndex={-1}
                >
                  {showPassword ? (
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
              </div>
              {errors.password && (
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-danger-600">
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

            {/* Password strength checklist — only shown when typing */}
            {!!passwordValue && (
              <>
                <div className="rounded-xl bg-secondary-50 p-4">
                  <p className="mb-3 text-sm font-medium text-secondary-700">
                    Password requirements:
                  </p>
                  <div className="space-y-2">
                    {getPasswordChecks(passwordValue ?? '').map((check, i) => (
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
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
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

                {/* Confirm Password */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-secondary-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm password"
                      className={`${errors.confirmPassword ? inputErrorClasses : inputClasses} pr-11`}
                      {...register('confirmPassword')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary-400 transition-colors hover:text-secondary-600 focus:outline-none"
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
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
                    <p className="mt-1.5 flex items-center gap-1.5 text-sm text-danger-600">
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
              </>
            )}

            {/* First login notice */}
            <div className="rounded-xl bg-secondary-50 p-4">
              <div className="flex items-start gap-3">
                <svg
                  className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary-500"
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
                  <p className="text-sm font-medium text-secondary-700">First login</p>
                  <p className="mt-0.5 text-sm text-secondary-500">
                    The user will be required to change their password on first login.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 border-t border-secondary-100 pt-6">
              <Button variant="outline" type="button" asChild>
                <Link href="/dashboard/users">Cancel</Link>
              </Button>
              <Button
                type="submit"
                isLoading={isSubmitting}
                loadingText="Creating..."
                disabled={passwordBlocksSave}
              >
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
