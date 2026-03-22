'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Badge, Button, Input, PageHeader, Textarea } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useFormValidation } from '@/hooks/use-form-validation';
import {
  createRoleSchema,
  type CreateRoleFormData,
  editRoleSchema,
  type EditRoleFormData,
} from '@/lib/validators/role-schemas';
import {
  rolesService,
  buildPermissionMap,
  permissionMapToPayload,
  CMS_MODULES,
  MOBILE_MODULES,
  PV_MODULES,
  MODULE_DESCRIPTIONS,
  type Role,
  type PermissionMap,
  type RolePermission,
  type RolePermissionFlags,
  type CreateRolePayload,
  type UpdateRolePayload,
} from '@/lib/services/roles';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';

// ── UAT #9: Independent per-action permission flags ───────────────────────────
// Backend schema stores 5 boolean columns (canNavigate … canDelete) per module.
// The UI renders a checkbox per column so admins can grant any combination —
// e.g. Read + Delete without Create/Update, which the old tier model couldn't do.
// Backend change completed in migration 1740300000000-ReplaceLevelWithCrudFlags.
// ─────────────────────────────────────────────────────────────────────────────

// The 5 action flags + 1 restriction modifier rendered as the checkbox matrix (UAT #9)
type FlagKey = 'canNavigate' | 'canRead' | 'canCreate' | 'canUpdate' | 'canDelete' | 'isRestricted';

const FLAG_COLUMNS: Array<{ key: FlagKey; label: string; title: string; color: string }> = [
  {
    key: 'canNavigate',
    label: 'Nav',
    title: 'Navigate — Can see this module in the menu',
    color: 'text-sky-600',
  },
  {
    key: 'canRead',
    label: 'Read',
    title: 'Read — Can view data in this module',
    color: 'text-blue-600',
  },
  {
    key: 'canCreate',
    label: 'Create',
    title: 'Create — Can add new entries',
    color: 'text-teal-600',
  },
  {
    key: 'canUpdate',
    label: 'Update',
    title: 'Update — Can edit existing entries',
    color: 'text-green-600',
  },
  {
    key: 'canDelete',
    label: 'Delete',
    title: 'Delete — Can remove entries',
    color: 'text-danger-600',
  },
  {
    key: 'isRestricted',
    label: 'Own',
    title: 'Own only — Can only access records they own',
    color: 'text-amber-600',
  },
];

const ROLE_BADGE_COLOR: Record<
  string,
  'danger' | 'warning' | 'info' | 'success' | 'secondary' | 'default'
> = {
  Super_Admin: 'danger',
  InformationSystems_Admin: 'danger',
  SystemsMaintenance_Admin: 'danger',
  AccountManagement_Admin: 'warning',
  EAPCounseling_Manager: 'info',
  EAPCounseling_Counselor: 'info',
  EAPIntakeSupport_Manager: 'success',
  EAPIntakeSupport_Staff: 'success',
  AccountManagement_Manager: 'warning',
  AccountManagement_Staff: 'default',
  TrainingServices_Manager: 'info',
  TrainingServices_Staff: 'default',
  Accounting_Manager: 'secondary',
  Accounting_Staff: 'secondary',
  Regular_User: 'default',
  Regular_User_Admin: 'default',
};

// ── Sub-components ────────────────────────────────────────────────────────────

/** 5 action-flag checkboxes + 1 "Own only" modifier per module row (UAT #9) */
function FlagCheckboxRow({
  perm,
  onChange,
  disabled,
  moduleName,
}: {
  perm: RolePermission | undefined;
  onChange: (flag: FlagKey, value: boolean) => void;
  disabled?: boolean;
  moduleName: string;
}) {
  return (
    <div className="flex items-center gap-0.5 sm:gap-1">
      {FLAG_COLUMNS.map(({ key, title }) => {
        const checked = perm?.[key as keyof RolePermissionFlags] === true;
        const isModifier = key === 'isRestricted';
        return (
          <button
            key={key}
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={`${moduleName}: ${title.replace(' — ', ': ')}`}
            title={title}
            disabled={disabled}
            // Prevent the browser from scrolling the focused button into view on click.
            // Without this, clicking a checkbox inside a scrollable panel causes the
            // page to jump because the browser tries to scroll the newly-focused element
            // into the viewport.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => !disabled && onChange(key, !checked)}
            className={cn(
              'flex h-8 w-10 cursor-pointer items-center justify-center rounded-xl border-2 transition-all',
              // Visual separator before the "Own only" modifier column (desktop only)
              isModifier && 'border-l-0 sm:ml-1',
              checked
                ? isModifier
                  ? 'border-amber-400 bg-amber-50'
                  : 'border-primary-400 bg-primary-50'
                : 'border-secondary-200 bg-ivory hover:border-secondary-300',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            <svg
              className={cn(
                'h-4 w-4 transition-all',
                checked
                  ? isModifier
                    ? 'text-amber-600'
                    : 'text-primary-600'
                  : 'text-secondary-300',
              )}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              {checked ? (
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              ) : (
                <path
                  fillRule="evenodd"
                  d="M4 4a1 1 0 011-1h10a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm2 1v10h8V5H6z"
                  clipRule="evenodd"
                />
              )}
            </svg>
          </button>
        );
      })}
    </div>
  );
}

/** Platform toggle switch */
function PlatformToggle({
  label,
  checked,
  onChange,
  disabled,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  description: string;
}) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all',
        checked
          ? 'border-primary-500 bg-primary-50'
          : 'border-secondary-200 bg-ivory hover:border-secondary-300',
        disabled && 'cursor-not-allowed opacity-50',
      )}
    >
      {/* Toggle dot */}
      <div
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary-600' : 'bg-secondary-300',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-4 w-4 rounded-full bg-ivory shadow transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0.5',
          )}
        />
      </div>
      <div>
        <p
          className={cn(
            'text-sm font-semibold',
            checked ? 'text-primary-700' : 'text-secondary-700',
          )}
        >
          {label}
        </p>
        <p className="text-xs text-secondary-400">{description}</p>
      </div>
    </button>
  );
}

/** Module group section inside the permission matrix editor */
function ModuleGroup({
  title,
  modules,
  permMap,
  onChange,
  disabled,
}: {
  title: string;
  modules: typeof PV_MODULES;
  permMap: PermissionMap;
  onChange: (key: string, flag: FlagKey, value: boolean) => void;
  disabled?: boolean;
}) {
  const grouped = useMemo(() => {
    const map = new Map<string, typeof PV_MODULES>();
    for (const mod of modules) {
      const g = mod.group ?? 'Other';
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(mod);
    }
    return map;
  }, [modules]);

  return (
    <div>
      <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-secondary-400">
        {title}
      </h4>
      {/*
       * Layout rules:
       *  1. The sticky header MUST NOT have any overflow:* ancestor between
       *     it and the scroll container (overflow-y-auto in RoleEditor).
       *     Both overflow-hidden AND overflow-x-auto break position:sticky.
       *  2. For mobile horizontal scroll we wrap only the ROWS in
       *     overflow-x-auto — the header is a sibling above it.
       *  3. Visually the header (rounded-t-xl border) + rows wrapper
       *     (border-t-0 rounded-b-xl) form one seamless bordered box.
       */}
      {/*
       * Sticky column-label header.
       * Hidden on mobile (sm:flex) — on mobile rows use a stacked layout
       * where checkboxes sit on a second line, so fixed column alignment
       * is not meaningful. On sm+ we show the side-by-side layout and the
       * sticky header makes sense.
       */}
      <div className="sticky top-0 z-10 flex items-center rounded-t-xl border border-secondary-200 bg-secondary-50 px-4 py-2 shadow-sm">
        {/* "Module" label — hidden on mobile where rows use stacked layout */}
        <span className="hidden flex-1 text-xs font-semibold text-secondary-500 sm:block">
          Module
        </span>
        {/* Column labels — full-width right-aligned on mobile (matches justify-end
            checkboxes in rows), side-by-side with Module label on sm+ */}
        <div className="flex flex-1 justify-end gap-0.5 sm:flex-none sm:justify-start sm:gap-1">
          {FLAG_COLUMNS.map(({ key, label, title: colTitle, color }) => (
            <span
              key={key}
              title={colTitle}
              className={cn('w-10 text-center text-[11px] font-bold', color)}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Rows wrapper */}
      <div className="overflow-hidden rounded-b-xl border border-t-0 border-secondary-200">
        {Array.from(grouped.entries()).map(([groupName, mods], gi) => (
          <div key={groupName}>
            {/* Group label */}
            <div className="border-b border-secondary-100 bg-secondary-50/60 px-4 py-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary-400">
                {groupName}
              </span>
            </div>
            {mods.map((mod, i) => {
              const isLast = gi === grouped.size - 1 && i === mods.length - 1;
              return (
                <div
                  key={mod.key}
                  className={cn(
                    'px-4 py-2',
                    !isLast && 'border-b border-secondary-100',
                    i % 2 === 0 ? 'bg-ivory' : 'bg-secondary-50/40',
                  )}
                >
                  {/*
                   * Mobile (< sm): stacked layout — module name takes the
                   * full width, checkboxes sit on the line below right-aligned.
                   * This prevents long module names from wrapping to 5+ lines.
                   *
                   * Desktop (sm+): side-by-side layout with flex-1 name column.
                   */}
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                    <div className="flex-1">
                      <span className="text-sm font-medium text-secondary-800">{mod.label}</span>
                      {MODULE_DESCRIPTIONS[mod.key] && (
                        <span className="mt-0.5 block text-xs text-secondary-400">
                          {MODULE_DESCRIPTIONS[mod.key]}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-end sm:justify-start">
                      <FlagCheckboxRow
                        perm={permMap[mod.key]}
                        onChange={(flag, value) => onChange(mod.key, flag, value)}
                        disabled={disabled}
                        moduleName={mod.label}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Delete confirm modal ──────────────────────────────────────────────────────
function DeleteConfirm({
  role,
  onConfirm,
  onCancel,
  isLoading,
}: {
  role: Role;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}) {
  const [userCount, setUserCount] = useState<number | null>(null);
  const [isLoadingCount, setIsLoadingCount] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchUserCount = async () => {
      try {
        const res = await rolesService.getUserCount(role.id);
        if (!cancelled) {
          setUserCount(res.data.data.count);
          setFetchError(null);
        }
      } catch (err) {
        console.error('Failed to fetch user count:', err);
        setUserCount(null); // Keep it null to distinguish from "0 users"
        if (!cancelled) {
          setFetchError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingCount(false);
        }
      }
    };
    void fetchUserCount();
    return () => {
      cancelled = true;
    };
  }, [role.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-ivory p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-danger-100">
            <svg
              className="h-5 w-5 text-danger-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-secondary-900">Delete Role</h3>
        </div>
        <p className="mb-6 text-secondary-600">
          Delete <span className="font-semibold">{role.displayName}</span>? This cannot be undone.
          {isLoadingCount ? (
            <span className="mt-2 block text-sm text-secondary-400">Loading user count...</span>
          ) : fetchError ? (
            <span className="mt-2 block text-sm text-danger-600">
              We were unable to load the user count at this time. Please try again later.
            </span>
          ) : userCount !== null && userCount > 0 ? (
            <span className="mt-2 block text-sm font-semibold text-danger-600">
              This role currently has {userCount} user{userCount > 1 ? 's' : ''} assigned. Removing
              this role will revoke their access.
            </span>
          ) : (
            <span className="mt-2 block text-sm text-secondary-500">
              There are currently no users assigned to this role.
            </span>
          )}
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            isLoading={isLoading}
            loadingText="Deleting…"
          >
            Delete Role
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Create role modal ─────────────────────────────────────────────────────────
function CreateRoleModal({
  onSave,
  onClose,
  isSaving,
}: {
  onSave: (payload: CreateRolePayload) => void;
  onClose: () => void;
  isSaving: boolean;
}) {
  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateRoleFormData>({
    resolver: zodResolver(createRoleSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      displayName: '',
      description: '',
      adminAccess: false,
      cmsAccess: true,
      mobileAccess: false,
    },
  });

  const watchAdminAccess = watch('adminAccess');
  const watchCmsAccess = watch('cmsAccess');
  const watchMobileAccess = watch('mobileAccess');

  // Register ref + onBlur from RHF; override onChange to sanitize input
  const nameField = register('name');

  const onModalSubmit = (data: CreateRoleFormData) => {
    onSave({
      name: data.name,
      displayName: data.displayName,
      description: data.description || undefined,
      adminAccess: data.adminAccess,
      cmsAccess: data.cmsAccess,
      mobileAccess: data.mobileAccess,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-ivory shadow-2xl">
        <div className="flex items-center justify-between border-b border-secondary-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-secondary-900">Create Role</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-secondary-400 hover:text-secondary-600"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <form ref={formRef} noValidate onSubmit={handleSubmit(onModalSubmit, onValidationError)}>
          <div className="space-y-4 px-6 py-5">
            <Input
              label="Role Key"
              required
              {...nameField}
              onChange={(e) => {
                e.target.value = e.target.value.replace(/[^a-zA-Z0-9_]/g, '');
                void nameField.onChange(e);
              }}
              placeholder="e.g. Custom_Role"
              hint="Letters, numbers, underscores only. Cannot be changed after creation."
              error={errors.name?.message}
            />
            <Input
              label="Display Name"
              required
              {...register('displayName')}
              placeholder="e.g. Custom Role"
              error={errors.displayName?.message}
            />
            <Textarea
              label="Description"
              {...register('description')}
              placeholder="Brief description of responsibilities…"
              rows={2}
              textareaSize="sm"
              error={errors.description?.message}
            />

            <div>
              <p className="mb-2 text-sm font-medium text-secondary-700">Platform Access</p>
              <div className="grid grid-cols-3 gap-2">
                <PlatformToggle
                  label="Admin"
                  description="Admin panel"
                  checked={watchAdminAccess}
                  onChange={(v) => setValue('adminAccess', v, { shouldDirty: true })}
                />
                <PlatformToggle
                  label="CMS"
                  description="Web portal"
                  checked={watchCmsAccess}
                  onChange={(v) => setValue('cmsAccess', v, { shouldDirty: true })}
                />
                <PlatformToggle
                  label="Mobile"
                  description="Mobile app"
                  checked={watchMobileAccess}
                  onChange={(v) => setValue('mobileAccess', v, { shouldDirty: true })}
                />
              </div>
            </div>

            <p className="rounded-lg bg-secondary-50 px-3 py-2 text-xs text-secondary-500">
              Module permissions can be configured after the role has been created.
            </p>
          </div>
          <div className="flex justify-end gap-3 border-t border-secondary-100 px-6 py-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSaving} loadingText="Creating…">
              Create Role
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Role editor panel ─────────────────────────────────────────────────────────
function RoleEditor({
  role,
  onSaved,
  onDeleted,
  onBack,
  canDelete,
  isSuperAdmin,
}: {
  role: Role;
  onSaved: () => void;
  onDeleted: () => void;
  /** Called on mobile when the user taps ← Back to return to the role list */
  onBack?: () => void;
  canDelete: boolean;
  isSuperAdmin: boolean;
}) {
  const { addToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  // Permission map (managed outside RHF — complex nested state)
  const [permMap, setPermMap] = useState<PermissionMap>({});
  const [permsLoaded, setPermsLoaded] = useState(false);
  const [permsDirty, setPermsDirty] = useState(false);

  const { formRef, onValidationError } = useFormValidation();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty: formDirty },
  } = useForm<EditRoleFormData>({
    resolver: zodResolver(editRoleSchema),
    mode: 'onTouched',
    defaultValues: {
      displayName: role.displayName,
      description: role.description ?? '',
      adminAccess: role.adminAccess,
      cmsAccess: role.cmsAccess,
      mobileAccess: role.mobileAccess,
    },
  });

  const isDirty = formDirty || permsDirty;

  const watchAdminAccess = watch('adminAccess');
  const watchCmsAccess = watch('cmsAccess');
  const watchMobileAccess = watch('mobileAccess');

  // Reset editor only when the selected role ID changes.
  // Deliberately omits role.displayName / role.description / role.*Access from the
  // dependency array: including them would silently discard in-progress edits every
  // time the parent re-fetches role data mid-session. `reset` is a stable ref from
  // react-hook-form, so the only meaningful trigger for a full re-initialisation is
  // a new role.id (i.e. the user switched to a different role).
  useEffect(() => {
    reset({
      displayName: role.displayName,
      description: role.description ?? '',
      adminAccess: role.adminAccess,
      cmsAccess: role.cmsAccess,
      mobileAccess: role.mobileAccess,
    });
    setPermMap({});
    setPermsLoaded(false);
    setPermsDirty(false);

    let cancelled = false;
    rolesService
      .getPermissions(role.id)
      .then((res) => {
        if (cancelled) return;
        const perms = res.data.data ?? [];
        setPermMap(buildPermissionMap(Array.isArray(perms) ? perms : []));
        setPermsLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setPermsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [role.id, reset]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePermChange = (key: string, flag: FlagKey, value: boolean) => {
    setPermMap((prev) => {
      const existingPerm = prev[key];
      const base: RolePermission = existingPerm ?? {
        id: '',
        roleId: role.id,
        module: key,
        canNavigate: false,
        canRead: false,
        canCreate: false,
        canUpdate: false,
        canDelete: false,
        isRestricted: false,
        accessLevel: 'none',
      };
      const updated = { ...base, [flag]: value };
      // If all CRUD flags are now false, auto-clear isRestricted so the UI state
      // always matches what will be saved (restriction is meaningless without access).
      const anyAccessFlag =
        updated.canNavigate ||
        updated.canRead ||
        updated.canCreate ||
        updated.canUpdate ||
        updated.canDelete;
      if (!anyAccessFlag) updated.isRestricted = false;
      return { ...prev, [key]: updated };
    });
    setPermsDirty(true);
  };

  const onFormSubmit = async (data: EditRoleFormData) => {
    setIsSaving(true);
    try {
      const meta: UpdateRolePayload = {
        displayName: data.displayName,
        description: data.description || undefined,
        adminAccess: data.adminAccess,
        cmsAccess: data.cmsAccess,
        mobileAccess: data.mobileAccess,
      };
      await rolesService.update(role.id, meta);

      // Save permissions for custom roles, and also for system roles when the
      // current user is a Super Admin (isSuperAdmin). The permission pickers are
      // enabled for Super Admins on system roles — skipping setPermissions here
      // would silently discard their changes while showing a success toast.
      if (!role.isSystem || isSuperAdmin) {
        await rolesService.setPermissions(role.id, permissionMapToPayload(permMap));
        // If the admin just saved their OWN role's permissions, refresh the local
        // permission map immediately so the UI reflects the change without re-login.
        const currentUser = useAuthStore.getState().user;
        if (currentUser?.roleId === role.id) {
          void useAuthStore.getState().loadPermissions(currentUser.roleId);
        }
      }

      addToast({
        type: 'success',
        title: 'Role saved',
        message: `"${data.displayName}" updated successfully.`,
      });
      // Reset RHF dirty tracking to the just-saved values
      reset(data);
      setPermsDirty(false);
      onSaved();
    } catch (err) {
      addToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await rolesService.remove(role.id);
      addToast({
        type: 'success',
        title: 'Role deleted',
        message: `"${role.displayName}" was deleted.`,
      });
      setShowDelete(false);
      onDeleted();
    } catch (err) {
      addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) });
    } finally {
      setIsDeleting(false);
    }
  };

  const visibleCmsModules = watchCmsAccess ? CMS_MODULES : [];
  const visibleMobileModules = watchMobileAccess ? MOBILE_MODULES : [];

  return (
    <>
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit(onFormSubmit, onValidationError)}
        className="flex h-full flex-col overflow-hidden"
      >
        {/* ── Sticky header ── */}
        <div className="flex shrink-0 items-center justify-between border-b border-secondary-200 bg-ivory px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {/* Back button — mobile only */}
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex shrink-0 items-center gap-1 rounded-lg p-1.5 text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700 lg:hidden"
                aria-label="Back to role list"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h3 className="text-base font-semibold text-secondary-900 sm:text-lg">
                  {role.displayName}
                </h3>
                <Badge variant={ROLE_BADGE_COLOR[role.name] ?? 'secondary'} size="sm">
                  {role.name}
                </Badge>
                {role.isSystem && (
                  <Badge variant="secondary" size="sm">
                    System
                  </Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-secondary-400">
                {role.description ?? 'No description'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {canDelete && !role.isSystem && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowDelete(true)}
                className="border-danger-200 text-danger-600 hover:bg-danger-50"
              >
                Delete
              </Button>
            )}
            <Button
              type="submit"
              isLoading={isSaving}
              loadingText="Saving…"
              disabled={!isDirty && !isSaving}
              size="sm"
            >
              {isDirty ? 'Save Changes' : 'Saved'}
            </Button>
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 space-y-8 overflow-y-auto px-4 py-6 sm:px-6">
          {/* Identity */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Display Name"
              required
              {...register('displayName')}
              placeholder="Human-readable label"
              error={errors.displayName?.message}
            />
            <Textarea
              label="Description"
              {...register('description')}
              placeholder="Responsibilities and scope…"
              rows={2}
              textareaSize="sm"
              error={errors.description?.message}
            />
          </div>

          {/* Platform access */}
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-secondary-400">
              Platform Access
            </h4>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <PlatformToggle
                label="Admin Panel"
                description="System administration"
                checked={watchAdminAccess}
                onChange={(v) => setValue('adminAccess', v, { shouldDirty: true })}
              />
              <PlatformToggle
                label="CMS Web Portal"
                description="Case management portal"
                checked={watchCmsAccess}
                onChange={(v) => setValue('cmsAccess', v, { shouldDirty: true })}
              />
              <PlatformToggle
                label="Mobile App"
                description="Client mobile application"
                checked={watchMobileAccess}
                onChange={(v) => setValue('mobileAccess', v, { shouldDirty: true })}
              />
            </div>
          </div>

          {/* Legend */}
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-secondary-400">
              Module Permissions
            </h4>
            {role.isSystem && !isSuperAdmin && (
              <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-700">
                ⚠️ This is a system-defined role. Only Super Administrators are authorized to modify
                its permissions.
              </p>
            )}

            {/* Legend row */}
            <div className="mb-4 flex flex-wrap gap-2">
              {FLAG_COLUMNS.map(({ key, label, title, color }) => (
                <span
                  key={key}
                  title={title}
                  className="inline-flex items-center gap-1.5 rounded-full border border-secondary-200 bg-secondary-50 px-2.5 py-0.5 text-xs font-semibold text-secondary-600"
                >
                  <span className={cn('font-bold', color)}>{label}</span>
                  <span className="opacity-50">—</span>
                  <span>{title.split('—')[1]?.trim() ?? label}</span>
                </span>
              ))}
            </div>

            {!permsLoaded ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-10 animate-pulse rounded-xl bg-secondary-100" />
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {visibleCmsModules.length > 0 && (
                  <ModuleGroup
                    title="CMS Portal Modules"
                    modules={visibleCmsModules}
                    permMap={permMap}
                    onChange={handlePermChange}
                    disabled={role.isSystem && !isSuperAdmin}
                  />
                )}
                {visibleMobileModules.length > 0 && (
                  <ModuleGroup
                    title="Mobile App Modules"
                    modules={visibleMobileModules}
                    permMap={permMap}
                    onChange={handlePermChange}
                    disabled={role.isSystem && !isSuperAdmin}
                  />
                )}
                {!watchCmsAccess && !watchMobileAccess && (
                  <div className="rounded-xl border border-secondary-200 bg-secondary-50 px-6 py-10 text-center">
                    <p className="text-sm text-secondary-400">
                      Please enable CMS or Mobile platform access above to configure module
                      permissions.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </form>

      {showDelete && (
        <DeleteConfirm
          role={role}
          onConfirm={handleDelete}
          onCancel={() => setShowDelete(false)}
          isLoading={isDeleting}
        />
      )}
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function RolesPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const { user, can } = useAuthStore();
  // TC-7.3: Only users with adminAccess can view role management.
  // Redirect anyone who navigates here directly without sufficient permissions.
  // `user === null` means auth has resolved and the user is definitely not logged in.
  // `user === undefined` (initial/loading state) must NOT trigger the redirect — doing
  // so would bounce authenticated admins before the store hydrates.
  const isAdminUser = user?.roleEntity?.adminAccess === true;
  // Only privileged system-admin roles (Super_Admin, InformationSystems_Admin,
  // SystemsMaintenance_Admin) have the user_role_security:update permission in the DB.
  // AccountManagement_Admin has adminAccess=true but must not edit system role permissions
  // (TC-7.3 / auth bug fix). Using can() reads from the DB-sourced permission map,
  // so no hardcoded role list is needed.
  // false until modulePermissions hydrate from the store — safe: restrictive default
  const isSuperAdmin = can('user_role_security', 'update');
  useEffect(() => {
    if (user !== null && !isAdminUser) {
      router.replace('/dashboard/settings');
    }
  }, [user, isAdminUser, router]);

  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedId) ?? null;

  // ── Load roles ──────────────────────────────────────────────────────────────
  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const res = await rolesService.list();
      const list: Role[] = res.data.data ?? [];
      setRoles(list);
      // Auto-select first role if none selected or selected is gone
      if (list.length > 0) {
        setSelectedId((prev) =>
          prev && list.find((r) => r.id === prev) ? prev : (list[0]?.id ?? null),
        );
      }
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  // ── Create ──────────────────────────────────────────────────────────────────
  const handleCreate = async (payload: CreateRolePayload) => {
    setIsCreating(true);
    try {
      const res = await rolesService.create(payload);
      const created: Role = res.data.data;
      addToast({
        type: 'success',
        title: 'Role created',
        message: `"${payload.displayName}" created.`,
      });
      setShowCreate(false);

      // Optimistically add the new role to the list immediately.
      // The global CacheInterceptor caches GET /roles for 5 minutes — without this,
      // the subsequent loadRoles() might return a stale list that doesn't include the
      // newly created role, making it appear as if the role was not saved.
      setRoles((prev) => {
        if (prev.find((r) => r.id === created.id)) return prev;
        return [...prev, created].sort((a, b) => a.name.localeCompare(b.name));
      });
      setSelectedId(created.id);

      // Reload in background to sync server state (backend busts the cache on
      // mutations, so this should return fresh data). After reload, guard against the
      // rare case where a stale-cache response on an old pod returned a list that
      // doesn't include the new role yet — if so, merge the optimistic entry back.
      void loadRoles().then(() => {
        setRoles((prev) => {
          if (prev.find((r) => r.id === created.id)) return prev;
          // Stale response didn't include the new role — keep the optimistic copy
          return [...prev, created].sort((a, b) => a.name.localeCompare(b.name));
        });
        // Re-select the created role — loadRoles auto-selects list[0] when the
        // previous selection is not found in the returned list.
        setSelectedId(created.id);
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) });
    } finally {
      setIsCreating(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col overflow-hidden">
      <div className="shrink-0 px-6 pb-4 pt-2">
        <PageHeader
          title="Role Management"
          description="Configure system roles, platform access, and module-level permissions."
          breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Roles' }]}
          actions={
            isAdminUser ? (
              <Button onClick={() => setShowCreate(true)} size="sm">
                <svg
                  className="mr-1.5 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Create Role
              </Button>
            ) : undefined
          }
        />
      </div>

      {/* Design System exception: Roles uses a split-panel master-detail layout.
          Card wrapper intentionally omitted — wrapping in <Card> would break
          the full-height sidebar + editor visual hierarchy. The create-role
          modal form (CreateRoleModal component) is fully pattern-compliant:
          formRef, noValidate, handleSubmit(onModalSubmit, onValidationError),
          error= props on all required fields. */}
      <div className="flex flex-1 overflow-hidden border-t border-secondary-200">
        {/* ── Left panel: role list ──
            Mobile: full-width, hidden when a role is selected (editor takes over).
            Desktop (lg+): fixed 288px sidebar, always visible. */}
        <aside
          className={cn(
            'flex shrink-0 flex-col border-r border-secondary-200 bg-secondary-50/50',
            'w-full lg:w-72',
            // On mobile, hide the list once a role is selected so the editor fills the screen.
            selectedId ? 'hidden lg:flex' : 'flex',
          )}
        >
          <div className="border-b border-secondary-200 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-secondary-400">
              {roles.length} Role{roles.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="flex-1 overflow-y-auto py-2">
            {isLoading && (
              <div className="space-y-2 px-3 py-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-14 animate-pulse rounded-xl bg-secondary-200" />
                ))}
              </div>
            )}

            {loadError && (
              <div className="p-4 text-center">
                <p className="mb-3 text-sm text-danger-600">{loadError}</p>
                <Button variant="outline" size="sm" onClick={loadRoles}>
                  Retry
                </Button>
              </div>
            )}

            {!isLoading &&
              !loadError &&
              roles.map((role) => {
                const isSelected = role.id === selectedId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedId(role.id)}
                    className={cn(
                      'mx-2 my-0.5 flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition-all',
                      'max-w-[calc(100%-16px)]',
                      isSelected
                        ? 'border border-secondary-200 bg-ivory text-secondary-900 shadow-sm'
                        : 'text-secondary-700 hover:bg-ivory/60',
                    )}
                  >
                    {/* Color dot */}
                    <div
                      className={cn(
                        'mt-1 h-2 w-2 shrink-0 rounded-full',
                        role.isSystem ? 'bg-primary-500' : 'bg-secondary-400',
                      )}
                    />
                    <div className="min-w-0">
                      <p
                        className={cn(
                          'truncate text-sm font-medium',
                          isSelected && 'text-primary-700',
                        )}
                      >
                        {role.displayName}
                      </p>
                      <p className="truncate text-xs text-secondary-400">{role.name}</p>
                      {/* Platform badges */}
                      <div className="mt-1 flex gap-1">
                        {role.adminAccess && (
                          <span className="rounded bg-danger-100 px-1 py-0 text-[10px] font-semibold text-danger-700">
                            ADM
                          </span>
                        )}
                        {role.cmsAccess && (
                          <span className="rounded bg-blue-100 px-1 py-0 text-[10px] font-semibold text-blue-700">
                            CMS
                          </span>
                        )}
                        {role.mobileAccess && (
                          <span className="rounded bg-green-100 px-1 py-0 text-[10px] font-semibold text-green-700">
                            MOB
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
          </div>
        </aside>

        {/* ── Right panel: role editor ──
            Mobile: full-width, shown only when a role is selected.
            Desktop (lg+): flex-1 remainder, always visible. */}
        <main
          className={cn(
            'flex-1 overflow-hidden bg-ivory',
            // On mobile, only show the editor when a role is selected.
            selectedId ? 'flex flex-col' : 'hidden lg:flex lg:flex-col',
          )}
        >
          {selectedRole ? (
            <RoleEditor
              key={selectedRole.id}
              role={selectedRole}
              canDelete={isAdminUser}
              isSuperAdmin={isSuperAdmin}
              onBack={() => setSelectedId(null)}
              onSaved={loadRoles}
              onDeleted={() => {
                setSelectedId(null);
                void loadRoles();
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-100">
                  <svg
                    className="h-7 w-7 text-secondary-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                </div>
                <p className="font-medium text-secondary-600">
                  Please select a role to begin configuration.
                </p>
                <p className="mt-1 text-sm text-secondary-400">
                  Kindly choose a role from the list on the left to continue.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── Create role modal ── */}
      {showCreate && (
        <CreateRoleModal
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
          isSaving={isCreating}
        />
      )}
    </div>
  );
}
