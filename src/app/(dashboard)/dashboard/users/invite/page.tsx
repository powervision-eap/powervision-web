'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cn } from '@/lib/cn';
import {
  Button,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Input,
  NativeSelectField,
  PasswordStrengthIndicator,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { usersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { rolesService, type Role } from '@/lib/services/roles';
import { inviteUserSchema, type InviteUserInput, getPasswordChecks } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';
import { useAuthStore } from '@/stores/auth-store';

type UserType = 'provider' | 'hrPoc' | 'others';

const USER_TYPE_OPTIONS: { value: UserType; label: string; description: string }[] = [
  {
    value: 'provider',
    label: 'Provider / Counselor',
    description: 'EAP counselor or provider',
  },
  {
    value: 'hrPoc',
    label: 'HR POC',
    description: 'Company HR point of contact',
  },
  {
    value: 'others',
    label: 'Others',
    description: 'Standard staff account',
  },
];

const InviteUserPageContent = (): JSX.Element | null => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const { user } = useAuthStore();
  const { canCreate } = useModulePermissions('user_role_security');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Pre-populate userType from the URL query param (?userType=provider) so that
  // admins arriving from the Add Provider page land with the correct type selected.
  const userTypeParam = searchParams.get('userType');
  const defaultUserType: UserType =
    userTypeParam === 'provider' ? 'provider' : userTypeParam === 'hrPoc' ? 'hrPoc' : 'others';

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors },
  } = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: { userType: defaultUserType },
    mode: 'onTouched',
  });

  const passwordValue = watch('password', '');
  const confirmPasswordValue = watch('confirmPassword', '');
  const passwordBlocksSave =
    !!passwordValue &&
    (!getPasswordChecks(passwordValue).every((c) => c.valid) ||
      passwordValue !== confirmPasswordValue);

  useEffect(() => {
    let cancelled = false;
    async function loadRoles() {
      try {
        const res = await rolesService.list();
        if (!cancelled) setAvailableRoles((res.data.data ?? []).filter((r) => r.cmsAccess));
      } catch (err) {
        if (!cancelled)
          addToast({ type: 'error', title: 'Failed to load roles', message: getErrorMessage(err) });
      } finally {
        if (!cancelled) setIsLoadingRoles(false);
      }
    }
    void loadRoles();
    return () => {
      cancelled = true;
    };
  }, [addToast]);

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/users');
  }, [user, canCreate, router]);

  async function onSubmit(data: InviteUserInput) {
    setIsSubmitting(true);
    try {
      await usersService.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        roleId: data.roleId,
        isProvider: data.userType === 'provider',
        isHrPoc: data.userType === 'hrPoc',
        ...(data.password ? { password: data.password } : {}),
      });
      addToast({
        type: 'success',
        title: 'User invited',
        message: data.password
          ? 'Account created. Share the password with the user directly.'
          : 'Account created. A temporary password has been sent to their email.',
      });
      router.push('/dashboard/users');
    } catch (error) {
      addToast({ type: 'error', title: 'Invite failed', message: getErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!user || !canCreate) return null;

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

      <form
        ref={formRef}
        onSubmit={handleSubmit(onSubmit, onValidationError)}
        noValidate
        className="space-y-6"
      >
        {/* User Information */}
        <Card>
          <CardHeader>
            <CardTitle>User Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="First Name"
                placeholder="Enter first name"
                error={errors.firstName?.message}
                required
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                placeholder="Enter last name"
                error={errors.lastName?.message}
                required
                {...register('lastName')}
              />
              <div className="md:col-span-2">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="staff@company.com"
                  error={errors.email?.message}
                  required
                  autoComplete="off"
                  {...register('email')}
                />
              </div>
              <div className="md:col-span-2">
                {isLoadingRoles ? (
                  <div className="flex h-12 items-center rounded-xl border-2 border-secondary-200 bg-ivory px-4">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                    <span className="ml-2 text-sm text-secondary-500">Loading roles…</span>
                  </div>
                ) : (
                  <NativeSelectField
                    label="Role"
                    required
                    error={errors.roleId?.message}
                    disabled={availableRoles.length === 0}
                    {...register('roleId')}
                  >
                    <option value="">Select a role…</option>
                    {availableRoles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.displayName}
                      </option>
                    ))}
                  </NativeSelectField>
                )}
                {!isLoadingRoles && availableRoles.length === 0 && (
                  <p className="mt-1.5 text-sm text-danger-600">
                    No roles available. Contact your administrator.
                  </p>
                )}
              </div>
              <div className="md:col-span-2">
                <p className="mb-2 text-sm font-medium text-secondary-900">
                  User Type <span className="text-danger-600">*</span>
                </p>
                <Controller
                  name="userType"
                  control={control}
                  render={({ field }) => (
                    <RadioGroupPrimitive.Root
                      value={field.value}
                      onValueChange={field.onChange}
                      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                      aria-label="User type"
                    >
                      {USER_TYPE_OPTIONS.map((opt) => (
                        <RadioGroupPrimitive.Item
                          key={opt.value}
                          value={opt.value}
                          className={cn(
                            'group relative flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                            field.value === opt.value
                              ? 'border-primary-600 bg-primary-50'
                              : 'border-secondary-200 bg-ivory hover:border-secondary-300',
                          )}
                          aria-label={opt.label}
                        >
                          {/* Custom radio indicator */}
                          <span
                            className={cn(
                              'mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                              field.value === opt.value
                                ? 'border-primary-600 bg-primary-600'
                                : 'border-secondary-300 bg-ivory',
                            )}
                          >
                            {field.value === opt.value && (
                              <span className="h-1.5 w-1.5 rounded-full bg-ivory" />
                            )}
                          </span>
                          <div>
                            <p
                              className={cn(
                                'text-sm font-medium leading-tight',
                                field.value === opt.value
                                  ? 'text-primary-700'
                                  : 'text-secondary-900',
                              )}
                            >
                              {opt.label}
                            </p>
                            <p className="mt-0.5 text-xs text-secondary-500">{opt.description}</p>
                          </div>
                        </RadioGroupPrimitive.Item>
                      ))}
                    </RadioGroupPrimitive.Root>
                  )}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Password */}
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Input
                label="Password"
                labelSuffix="(optional — leave blank to auto-generate)"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter password"
                autoComplete="new-password"
                error={errors.password?.message}
                action={
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((v) => !v)}
                    className="rounded text-secondary-400 transition-colors hover:text-secondary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1"
                  >
                    {showPassword ? (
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
                }
                {...register('password')}
              />

              {/* Strength checklist */}
              {!!passwordValue && (
                <>
                  <PasswordStrengthIndicator password={passwordValue ?? ''} />

                  <Input
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    error={errors.confirmPassword?.message}
                    action={
                      <button
                        type="button"
                        aria-label={
                          showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                        }
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        className="rounded text-secondary-400 transition-colors hover:text-secondary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1"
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
                    }
                    {...register('confirmPassword')}
                  />
                </>
              )}

              {/* First login notice */}
              <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 p-4">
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
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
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
  );
};

// Wrapping in Suspense is required by Next.js 14 App Router when useSearchParams()
// is called inside a client component — prevents the build warning and ensures the
// route participates in the suspense tree correctly.
export default function InviteUserPage() {
  return (
    <Suspense>
      <InviteUserPageContent />
    </Suspense>
  );
}
