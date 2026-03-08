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
import { emailField } from '@/lib/validators';

const inviteUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailField(),
  roleId: z.string().uuid('Please select a valid role'),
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
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteUserForm>({
    resolver: zodResolver(inviteUserSchema),
  });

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
      });
      addToast({
        type: 'success',
        title: 'User invited',
        message: 'Account created. Temporary password sent to their email.',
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
                  No roles available. Contact administrator.
                </p>
              )}
            </div>

            {/* Auto-generated password notice */}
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
                  <p className="text-sm font-medium text-secondary-700">Auto-generated password</p>
                  <p className="mt-0.5 text-sm text-secondary-500">
                    A secure temporary password will be generated and sent directly to the
                    user&apos;s email. They will be required to change it on first login.
                  </p>
                </div>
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
