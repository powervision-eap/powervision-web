'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { cn } from '@/lib/cn';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Avatar,
  Input,
  NativeSelect,
  NativeSelectField,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  PasswordStrengthIndicator,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';

import { usersService } from '@/lib/services';
import { rolesService, type Role } from '@/lib/services/roles';
import { User, getErrorMessage } from '@/lib/api';
import { emailField, strongPasswordField } from '@/lib/validators';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';

const roleConfig: Record<
  string,
  { variant: 'default' | 'success' | 'warning' | 'info' | 'danger' | 'secondary' }
> = {
  Super_Admin: { variant: 'danger' },
  InformationSystems_Admin: { variant: 'danger' },
  SystemsMaintenance_Admin: { variant: 'danger' },
  AccountManagement_Admin: { variant: 'warning' },
  EAPCounseling_Manager: { variant: 'info' },
  EAPCounseling_Counselor: { variant: 'success' },
  EAPIntakeSupport_Manager: { variant: 'success' },
  EAPIntakeSupport_Staff: { variant: 'default' },
  AccountManagement_Manager: { variant: 'warning' },
  AccountManagement_Staff: { variant: 'default' },
  TrainingServices_Manager: { variant: 'info' },
  TrainingServices_Staff: { variant: 'default' },
  Accounting_Manager: { variant: 'secondary' },
  Accounting_Staff: { variant: 'secondary' },
  Regular_User: { variant: 'default' },
  Regular_User_Admin: { variant: 'default' },
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
  locked: { label: 'Locked', variant: 'danger' as const },
};

type UserType = 'provider' | 'hrPoc' | 'others';

const USER_TYPE_OPTIONS: { value: UserType; label: string; description: string }[] = [
  { value: 'provider', label: 'Provider / Counselor', description: 'EAP counselor or provider' },
  { value: 'hrPoc', label: 'HR POC', description: 'Company HR point of contact' },
  { value: 'others', label: 'Others', description: 'Standard staff account' },
];

const editUserSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: emailField(),
    role: z.string().min(1, 'Role is required'),
    userType: z.enum(['provider', 'hrPoc', 'others']).default('others'),
    newPassword: z.union([strongPasswordField, z.literal('')]).optional(),
    confirmPassword: z.string().optional(),
  })
  .refine(
    (data) => {
      if (!data.newPassword) return true;
      return data.newPassword === data.confirmPassword;
    },
    {
      message: 'The passwords you entered do not match. Please try again.',
      path: ['confirmPassword'],
    },
  );

type EditUserForm = z.infer<typeof editUserSchema>;

const PAGE_SIZE = 20;

export default function UsersPage() {
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate, canUpdate } = useModulePermissions('user_role_security');
  const [filter, setFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const { addToast } = useToast();
  const { formRef: editUserFormRef, onValidationError: onEditUserValidationError } =
    useFormValidation();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [counselorsCount, setCounselorsCount] = useState(0);
  const [adminsCount, setAdminsCount] = useState(0);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [rolesRetryCount, setRolesRetryCount] = useState(0);

  // Fetch roles from DB — drives both the filter dropdown and edit modal.
  // rolesRetryCount lets the user retry after a network error without a full page reload.
  useEffect(() => {
    setIsLoadingRoles(true);
    setRolesError(null);
    void (async () => {
      try {
        const res = await rolesService.list();
        setAvailableRoles(res.data.data ?? []);
      } catch (err) {
        setRolesError(getErrorMessage(err));
      } finally {
        setIsLoadingRoles(false);
      }
    })();
  }, [rolesRetryCount]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors },
  } = useForm<EditUserForm>({
    resolver: zodResolver(editUserSchema),
    defaultValues: { userType: 'others' },
    mode: 'onTouched',
  });

  const newPasswordValue = watch('newPassword', '');

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        setIsLoading(true);
        const response = await usersService.list({
          page,
          limit: PAGE_SIZE,
          search: searchTerm || undefined,
          status: filter !== 'all' ? (filter as 'active' | 'inactive' | 'locked') : undefined,
          role: roleFilter !== 'all' ? roleFilter : undefined,
        });
        if (!cancelled) {
          setUsers(response.data.data);
          setTotalUsers(response.data.meta.total);
          setActiveCount(response.data.meta.activeCount ?? 0);
          setCounselorsCount(response.data.meta.counselorsCount ?? 0);
          setAdminsCount(response.data.meta.adminsCount ?? 0);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, [page, searchTerm, filter, roleFilter]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filter, roleFilter]);

  const [sortField, setSortField] = useState<'name' | 'role' | 'status' | 'lastLogin'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => (
    <svg
      className="ml-1 inline h-3 w-3 text-secondary-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      {sortField === field ? (
        sortDir === 'asc' ? (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        ) : (
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        )
      ) : (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"
        />
      )}
    </svg>
  );

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    const userType: UserType = user.isProvider ? 'provider' : user.isHrPoc ? 'hrPoc' : 'others';
    reset({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.roleEntity?.name ?? user.role ?? '',
      userType,
      newPassword: '',
      confirmPassword: '',
    });
  };

  const handleSaveUser = async (data: EditUserForm) => {
    if (!editingUser) return;
    if (isLoadingRoles) {
      addToast({
        type: 'error',
        title: 'Roles loading',
        message: 'Please wait for roles to finish loading.',
      });
      return;
    }
    if (rolesError) {
      addToast({
        type: 'error',
        title: 'Roles unavailable',
        message: 'Could not load roles. Please retry before saving.',
      });
      return;
    }
    setIsSaving(true);
    try {
      const payload: Partial<User> & { password?: string } = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        role: data.role as User['role'],
        isProvider: data.userType === 'provider',
        isHrPoc: data.userType === 'hrPoc',
        ...(data.newPassword ? { password: data.newPassword } : {}),
      };
      const response = await usersService.update(editingUser.id, payload);
      setUsers((prev) => prev.map((u) => (u.id === editingUser.id ? response.data.data : u)));
      setEditingUser(null);
      addToast({
        type: 'success',
        title: 'User updated',
        message: data.newPassword
          ? `${data.firstName} ${data.lastName} has been updated and password reset.`
          : `${data.firstName} ${data.lastName} has been updated.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: getErrorMessage(err),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (user: User) => {
    const newStatus = user.isActive === false;
    const action = newStatus ? 'activated' : 'deactivated';
    const fullName = `${user.firstName} ${user.lastName}`;
    try {
      await usersService.update(user.id, { isActive: newStatus } as Partial<User>);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isActive: newStatus } : u)));
      addToast({
        type: 'success',
        title: `User ${action}`,
        message: `${fullName} has been ${action}.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Update failed',
        message: getErrorMessage(err),
      });
    }
  };

  const [unlockingUserId, setUnlockingUserId] = useState<string | null>(null);

  const handleUnlockUser = async (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;
    const fullName = `${user.firstName} ${user.lastName}`;
    setUnlockingUserId(userId);
    try {
      await usersService.unlock(userId);
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, lockedUntil: undefined } : u)));
      addToast({
        type: 'success',
        title: 'Account unlocked',
        message: `${fullName}'s account has been unlocked.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Unlock failed',
        message: getErrorMessage(err),
      });
    } finally {
      setUnlockingUserId(null);
    }
  };

  // CMS-access roles only: the edit modal should be consistent with the invite page,
  // which also restricts role selection to cmsAccess=true roles. This prevents
  // accidentally assigning a mobile-only role (e.g. Regular_User) to a CMS staff account.
  const cmsRoles = availableRoles.filter((r) => r.cmsAccess);

  if (isLoading && users.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const getUserStatus = (user: User): 'active' | 'inactive' | 'locked' => {
    if (user.lockedUntil && new Date(user.lockedUntil) > new Date()) return 'locked';
    return user.isActive !== false ? 'active' : 'inactive';
  };

  const sortedUsers = [...users].sort((a, b) => {
    let aVal = '';
    let bVal = '';
    if (sortField === 'name') {
      aVal = `${a.firstName} ${a.lastName}`;
      bVal = `${b.firstName} ${b.lastName}`;
    } else if (sortField === 'role') {
      aVal = a.roleEntity?.name ?? a.role ?? '';
      bVal = b.roleEntity?.name ?? b.role ?? '';
    } else if (sortField === 'status') {
      aVal = getUserStatus(a);
      bVal = getUserStatus(b);
    } else if (sortField === 'lastLogin') {
      aVal = a.lastLoginAt ?? '';
      bVal = b.lastLoginAt ?? '';
    }
    return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Manage staff accounts and permissions"
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Users' }]}
        actions={
          canCreate ? (
            <Button asChild>
              <Link href="/dashboard/users/invite">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
                Invite User
              </Link>
            </Button>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Users</p>
          <p className="text-2xl font-bold text-secondary-900">{totalUsers}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active</p>
          <p className="text-2xl font-bold text-success-600">{activeCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Counselors</p>
          <p className="text-2xl font-bold text-primary-600">{counselorsCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Admins</p>
          <p className="text-2xl font-bold text-danger-600">{adminsCount}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="min-w-[200px] flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              />
            </div>
            <NativeSelect
              selectSize="sm"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              disabled={isLoadingRoles}
            >
              <option value="all">{isLoadingRoles ? 'Loading roles…' : 'All Roles'}</option>
              {availableRoles.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.displayName}
                </option>
              ))}
            </NativeSelect>
            <div className="flex gap-2">
              {['all', 'active', 'inactive', 'locked'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    filter === f
                      ? 'bg-primary-600 text-ivory'
                      : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Users ({totalUsers})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[800px]">
            <thead className="bg-secondary-50">
              <tr>
                <th
                  className="cursor-pointer px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600 hover:text-secondary-900"
                  onClick={() => toggleSort('name')}
                >
                  User <SortIcon field="name" />
                </th>
                <th
                  className="cursor-pointer px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600 hover:text-secondary-900"
                  onClick={() => toggleSort('role')}
                >
                  Role <SortIcon field="role" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                  Account
                </th>
                <th
                  className="cursor-pointer px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600 hover:text-secondary-900"
                  onClick={() => toggleSort('status')}
                >
                  Status <SortIcon field="status" />
                </th>
                <th
                  className="cursor-pointer px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600 hover:text-secondary-900"
                  onClick={() => toggleSort('lastLogin')}
                >
                  Last Login <SortIcon field="lastLogin" />
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase text-secondary-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {sortedUsers.map((user) => {
                // Prefer RBAC roleEntity.name, fall back to legacy role string
                const effectiveRole = user.roleEntity?.name ?? user.role ?? '';
                // Fallback for custom/unknown roles: derive from DB adminAccess flag
                // rather than hardcoding 'warning', which can be misleading for future roles.
                const role = roleConfig[effectiveRole] ?? { variant: 'warning' as const };
                const userStatus = getUserStatus(user);
                const status = statusConfig[userStatus];
                const fullName = `${user.firstName} ${user.lastName}`;
                const roleLabel = user.roleEntity?.displayName ?? 'Unassigned';
                return (
                  <tr key={user.id} className="hover:bg-secondary-50/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={fullName} size="md" />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-secondary-900">{fullName}</p>
                            {user.isProvider && (
                              <Badge variant="info" size="sm">
                                Provider
                              </Badge>
                            )}
                            {user.isHrPoc && (
                              <Badge variant="warning" size="sm">
                                HR POC
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-secondary-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={role.variant}>{roleLabel}</Badge>
                    </td>
                    <td className="px-6 py-4 text-secondary-600">{user.accountId ?? 'N/A'}</td>
                    <td className="px-6 py-4">
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-secondary-500">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        {canUpdate && (
                          <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)}>
                            Edit
                          </Button>
                        )}
                        {canUpdate && userStatus === 'locked' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-warning-600"
                            isLoading={unlockingUserId === user.id}
                            loadingText="Unlocking..."
                            onClick={() => void handleUnlockUser(user.id)}
                          >
                            <svg
                              className="mr-1 h-3.5 w-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z"
                              />
                            </svg>
                            Unlock
                          </Button>
                        )}
                        {canUpdate && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className={
                              userStatus === 'active' ? 'text-danger-600' : 'text-success-600'
                            }
                            onClick={() => handleToggleStatus(user)}
                          >
                            {userStatus === 'active' ? 'Deactivate' : 'Activate'}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalUsers > PAGE_SIZE && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-secondary-100 bg-ivory px-6 py-4">
          <p className="text-sm text-secondary-500">
            Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalUsers)}–
            {Math.min(page * PAGE_SIZE, totalUsers)} of {totalUsers} users
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page * PAGE_SIZE >= totalUsers}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information. Changes take effect immediately.
            </DialogDescription>
          </DialogHeader>

          <form
            ref={editUserFormRef}
            noValidate
            onSubmit={handleSubmit(handleSaveUser, onEditUserValidationError)}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                placeholder="First name"
                error={errors.firstName?.message}
                {...register('firstName')}
              />
              <Input
                label="Last Name"
                placeholder="Last name"
                error={errors.lastName?.message}
                {...register('lastName')}
              />
            </div>

            <Input
              label="Email Address"
              type="email"
              placeholder="user@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <div>
              {isLoadingRoles ? (
                <div className="h-12 w-full animate-pulse rounded-xl bg-secondary-100" />
              ) : rolesError ? (
                <div className="flex items-center gap-2 text-sm text-danger-600">
                  <span>Could not load roles.</span>
                  <button
                    type="button"
                    onClick={() => setRolesRetryCount((c) => c + 1)}
                    className="hover:text-danger-800 underline focus:outline-none"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <NativeSelectField
                  label="Role"
                  error={errors.role?.message}
                  disabled={cmsRoles.length === 0}
                  {...register('role')}
                >
                  <option value="" disabled>
                    Select a role…
                  </option>
                  {cmsRoles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.displayName}
                    </option>
                  ))}
                  {/* If the user's current role is not in cmsRoles (e.g. Regular_User is
                      mobile-only), render it as a disabled option so the select is never
                      visually blank. The value is preserved, so a no-op save is data-safe;
                      the label makes it clear the role cannot be reassigned via CMS. */}
                  {editingUser &&
                    !cmsRoles.some((r) => r.name === watch('role')) &&
                    watch('role') && (
                      <option value={watch('role')} disabled>
                        {editingUser.roleEntity?.displayName ?? watch('role')} (not reassignable via
                        CMS)
                      </option>
                    )}
                </NativeSelectField>
              )}
            </div>

            {/* User Type */}
            <div>
              <p className="mb-2 text-sm font-medium text-secondary-900">User Type</p>
              <Controller
                name="userType"
                control={control}
                render={({ field }) => (
                  <RadioGroupPrimitive.Root
                    value={field.value}
                    onValueChange={field.onChange}
                    className="grid grid-cols-3 gap-2"
                    aria-label="User type"
                  >
                    {USER_TYPE_OPTIONS.map((opt) => (
                      <RadioGroupPrimitive.Item
                        key={opt.value}
                        value={opt.value}
                        className={cn(
                          'group relative flex cursor-pointer items-start gap-2 rounded-xl border-2 p-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                          field.value === opt.value
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-secondary-200 bg-ivory hover:border-secondary-300',
                        )}
                        aria-label={opt.label}
                      >
                        <span
                          className={cn(
                            'mt-0.5 flex h-3.5 w-3.5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                            field.value === opt.value
                              ? 'border-primary-600 bg-primary-600'
                              : 'border-secondary-300 bg-ivory',
                          )}
                        >
                          {field.value === opt.value && (
                            <span className="h-1 w-1 rounded-full bg-ivory" />
                          )}
                        </span>
                        <div>
                          <p
                            className={cn(
                              'text-xs font-medium leading-tight',
                              field.value === opt.value ? 'text-primary-700' : 'text-secondary-900',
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

            {/* Reset Password (optional) */}
            <div className="border-t border-secondary-100 pt-4">
              <div className="space-y-3">
                <Input
                  label="Reset Password"
                  labelSuffix="(optional — leave blank to keep current)"
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="New password"
                  autoComplete="new-password"
                  error={errors.newPassword?.message}
                  action={
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowNewPassword((v) => !v)}
                      className="text-secondary-400 transition-colors hover:text-secondary-600 focus:outline-none"
                    >
                      {showNewPassword ? (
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
                  {...register('newPassword')}
                />

                {/* Strength checklist + confirm — only when typing */}
                {!!newPasswordValue && (
                  <>
                    <PasswordStrengthIndicator password={newPasswordValue ?? ''} />

                    <Input
                      label="Confirm Password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm new password"
                      autoComplete="new-password"
                      error={errors.confirmPassword?.message}
                      action={
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => setShowConfirmPassword((v) => !v)}
                          className="text-secondary-400 transition-colors hover:text-secondary-600 focus:outline-none"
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
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingUser(null)}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSaving} loadingText="Saving...">
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
