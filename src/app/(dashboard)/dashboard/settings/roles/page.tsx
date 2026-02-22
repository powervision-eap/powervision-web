'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, Badge, PageHeader, Button } from '@/components/ui';
import { cn } from '@/lib/cn';
import { rolesService, type Role, type RolePermission } from '@/lib/services/roles';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores/auth-store';

// Modules available in the system
const MODULES: { key: string; label: string }[] = [
  { key: 'users', label: 'User Management' },
  { key: 'accounts', label: 'Account Management' },
  { key: 'employees', label: 'Employee Management' },
  { key: 'cases', label: 'Cases' },
  { key: 'hotline', label: 'Hotline' },
  { key: 'providers', label: 'Providers' },
  { key: 'sessions', label: 'Scheduling' },
  { key: 'reports', label: 'Reports' },
  { key: 'settings', label: 'Settings' },
  { key: 'critical_cases', label: 'Critical Cases' },
];

const BADGE_VARIANT: Record<
  string,
  'default' | 'success' | 'warning' | 'info' | 'danger' | 'secondary'
> = {
  super_admin: 'danger',
  admin: 'danger',
  manager: 'warning',
  coordinator: 'info',
  provider: 'success',
  hotline: 'default',
  hr_poc: 'info',
  account_manager: 'warning',
  scheduler: 'default',
};

// ── Permission row helper ─────────────────────────────────────────────────────

type PermMap = Record<
  string,
  { canCreate: boolean; canRead: boolean; canUpdate: boolean; canDelete: boolean }
>;

function buildPermMap(permissions: RolePermission[]): PermMap {
  const map: PermMap = {};
  for (const p of permissions) {
    map[p.module] = {
      canCreate: p.canCreate,
      canRead: p.canRead,
      canUpdate: p.canUpdate,
      canDelete: p.canDelete,
    };
  }
  return map;
}

function permMapToPayload(map: PermMap) {
  return Object.entries(map).map(([module, perms]) => ({ module, ...perms }));
}

// ── Checkbox ─────────────────────────────────────────────────────────────────

function Checkbox({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={cn(
        'flex h-5 w-5 items-center justify-center rounded border-2 transition-colors',
        checked ? 'border-primary-600 bg-primary-600 text-white' : 'border-secondary-300 bg-ivory',
        disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer hover:border-primary-400',
      )}
    >
      {checked && (
        <svg
          className="h-3 w-3"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}

// ── Permission Matrix Editor ──────────────────────────────────────────────────

function PermissionEditor({
  permMap,
  onChange,
  disabled,
}: {
  permMap: PermMap;
  onChange: (map: PermMap) => void;
  disabled?: boolean;
}) {
  const actions = [
    { key: 'canRead', label: 'Read' },
    { key: 'canCreate', label: 'Create' },
    { key: 'canUpdate', label: 'Update' },
    { key: 'canDelete', label: 'Delete' },
  ] as const;

  const toggle = (module: string, action: keyof (typeof permMap)[string]) => {
    const current = permMap[module] ?? {
      canCreate: false,
      canRead: false,
      canUpdate: false,
      canDelete: false,
    };
    onChange({ ...permMap, [module]: { ...current, [action]: !current[action] } });
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-secondary-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-secondary-200 bg-secondary-50">
            <th className="min-w-[160px] px-3 py-2 text-left font-medium text-secondary-600">
              Module
            </th>
            {actions.map((a) => (
              <th key={a.key} className="w-20 px-3 py-2 text-center font-medium text-secondary-600">
                {a.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {MODULES.map((mod, i) => {
            const perms = permMap[mod.key] ?? {
              canCreate: false,
              canRead: false,
              canUpdate: false,
              canDelete: false,
            };
            return (
              <tr
                key={mod.key}
                className={cn(
                  'border-b border-secondary-100 last:border-0',
                  i % 2 === 0 ? 'bg-ivory' : 'bg-white',
                )}
              >
                <td className="px-3 py-2 font-medium text-secondary-800">{mod.label}</td>
                {actions.map((a) => (
                  <td key={a.key} className="px-3 py-2 text-center">
                    <div className="flex justify-center">
                      <Checkbox
                        checked={perms[a.key]}
                        onChange={() => toggle(mod.key, a.key)}
                        disabled={disabled}
                      />
                    </div>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────

function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex flex-shrink-0 items-center justify-between border-b border-secondary-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-secondary-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-secondary-400 transition-colors hover:text-secondary-600"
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
        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
      </div>
    </div>
  );
}

// ── Delete Confirm ────────────────────────────────────────────────────────────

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
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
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
          Are you sure you want to delete <span className="font-semibold">{role.displayName}</span>?
          This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            isLoading={isLoading}
            loadingText="Deleting..."
          >
            Delete Role
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Role Form (Create / Edit) ─────────────────────────────────────────────────

interface RoleFormState {
  name: string;
  displayName: string;
  description: string;
  permMap: PermMap;
}

function RoleForm({
  initial,
  isSystem,
  isSaving,
  onSave,
  onClose,
  mode,
}: {
  initial: RoleFormState;
  isSystem?: boolean;
  isSaving: boolean;
  onSave: (form: RoleFormState) => void;
  onClose: () => void;
  mode: 'create' | 'edit';
}) {
  const [form, setForm] = useState<RoleFormState>(initial);

  const set = (key: keyof RoleFormState, value: string | PermMap) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const valid =
    form.displayName.trim().length > 0 && (mode === 'edit' || form.name.trim().length > 0);

  const inputClass =
    'w-full px-4 py-3 bg-ivory border-2 border-secondary-200 rounded-xl text-secondary-900 placeholder:text-secondary-400 focus:outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all';

  return (
    <div className="space-y-5">
      {mode === 'create' && (
        <div>
          <label className="mb-1.5 block text-sm font-medium text-secondary-700">
            Role Key <span className="text-danger-500">*</span>
          </label>
          <input
            className={inputClass}
            placeholder="e.g. case_manager"
            value={form.name}
            onChange={(e) =>
              set(
                'name',
                e.target.value
                  .toLowerCase()
                  .replace(/\s+/g, '_')
                  .replace(/[^a-z0-9_]/g, ''),
              )
            }
          />
          <p className="mt-1 text-xs text-secondary-400">
            Lowercase letters, numbers, underscores only. Cannot be changed after creation.
          </p>
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-secondary-700">
          Display Name <span className="text-danger-500">*</span>
        </label>
        <input
          className={inputClass}
          placeholder="e.g. Case Manager"
          value={form.displayName}
          onChange={(e) => set('displayName', e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-secondary-700">Description</label>
        <textarea
          className={cn(inputClass, 'resize-none')}
          rows={2}
          placeholder="Brief description of this role's responsibilities"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-secondary-700">
          Module Permissions
        </label>
        <PermissionEditor
          permMap={form.permMap}
          onChange={(map) => set('permMap', map)}
          disabled={isSystem}
        />
        {isSystem && (
          <p className="mt-2 text-xs text-secondary-400">
            System role permissions are managed by the platform and cannot be edited.
          </p>
        )}
      </div>

      <div className="flex justify-end gap-3 border-t border-secondary-100 pt-2">
        <Button variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button
          onClick={() => onSave(form)}
          disabled={!valid}
          isLoading={isSaving}
          loadingText="Saving..."
        >
          {mode === 'create' ? 'Create Role' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function RolesPage() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === 'super_admin';

  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [showCreate, setShowCreate] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deletingRole, setDeletingRole] = useState<Role | null>(null);

  // Saving / deleting in progress
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editLoadingId, setEditLoadingId] = useState<string | null>(null);

  // Permission maps keyed by roleId (loaded on demand for edit)
  const [permMaps, setPermMaps] = useState<Record<string, PermMap>>({});

  // ── Load roles ──────────────────────────────────────────────────────────────
  const loadRoles = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await rolesService.list();
      // TransformInterceptor: { data: { data: Role[], meta: {} } }
      const list: Role[] = (res.data as unknown as { data: Role[] }).data ?? [];
      setRoles(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  // ── Load permissions for a role when editing ────────────────────────────────
  // Load permissions first, then open modal — avoids the race where the form
  // mounts with useState(initial) before the async fetch resolves.
  const openEdit = async (role: Role) => {
    setEditLoadingId(role.id);
    try {
      if (!permMaps[role.id]) {
        const res = await rolesService.getPermissions(role.id);
        const perms: RolePermission[] =
          (res.data as unknown as { data: RolePermission[] }).data ?? [];
        setPermMaps((prev) => ({ ...prev, [role.id]: buildPermMap(perms) }));
      }
    } catch {
      setPermMaps((prev) => ({ ...prev, [role.id]: {} }));
    } finally {
      setEditLoadingId(null);
      setEditingRole(role); // open modal only after perms are ready
    }
  };

  // ── Create ──────────────────────────────────────────────────────────────────
  const handleCreate = async (form: RoleFormState) => {
    setIsSaving(true);
    try {
      const res = await rolesService.create({
        name: form.name,
        displayName: form.displayName,
        description: form.description || undefined,
      });
      const created: Role = (res.data as unknown as { data: Role }).data;

      // Set permissions
      const perms = permMapToPayload(form.permMap);
      if (perms.length > 0) {
        await rolesService.setPermissions(created.id, { permissions: perms });
      }

      addToast({
        type: 'success',
        title: 'Role created',
        message: `"${form.displayName}" was created successfully.`,
      });
      setShowCreate(false);
      void loadRoles();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to create role', message: getErrorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  // ── Update ──────────────────────────────────────────────────────────────────
  const handleUpdate = async (form: RoleFormState) => {
    if (!editingRole) return;
    setIsSaving(true);
    try {
      await rolesService.update(editingRole.id, {
        displayName: form.displayName,
        description: form.description || undefined,
      });

      // Update permissions (even for system roles we skip due to UI disabled)
      if (!editingRole.isSystem) {
        const perms = permMapToPayload(form.permMap);
        await rolesService.setPermissions(editingRole.id, { permissions: perms });
        // Invalidate cached perm map
        setPermMaps((prev) => {
          const next = { ...prev };
          delete next[editingRole.id];
          return next;
        });
      }

      addToast({
        type: 'success',
        title: 'Role updated',
        message: `"${form.displayName}" was updated successfully.`,
      });
      setEditingRole(null);
      void loadRoles();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to update role', message: getErrorMessage(err) });
    } finally {
      setIsSaving(false);
    }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deletingRole) return;
    setIsDeleting(true);
    try {
      await rolesService.remove(deletingRole.id);
      addToast({
        type: 'success',
        title: 'Role deleted',
        message: `"${deletingRole.displayName}" was deleted.`,
      });
      setDeletingRole(null);
      void loadRoles();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to delete role', message: getErrorMessage(err) });
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function getModuleLabels(role: Role): string[] {
    const perms = role.permissions ?? [];
    return perms
      .filter((p) => p.canRead || p.canCreate || p.canUpdate || p.canDelete)
      .map((p) => MODULES.find((m) => m.key === p.module)?.label ?? p.module);
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8">
      <PageHeader
        title="Role Management"
        description="Manage system roles and their module permissions."
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Roles' }]}
        actions={
          isSuperAdmin ? (
            <Button onClick={() => setShowCreate(true)}>
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      {/* Loading */}
      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && !isLoading && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="mb-4 text-danger-600">{error}</p>
            <Button variant="outline" onClick={loadRoles}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Role Cards */}
      {!isLoading && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => {
            const moduleLabels = getModuleLabels(role);
            const badgeVariant = BADGE_VARIANT[role.name] ?? 'secondary';

            return (
              <Card key={role.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-6">
                  {/* Header */}
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold text-secondary-900">
                        {role.displayName}
                      </h3>
                      <Badge variant={badgeVariant} size="sm">
                        {role.displayName}
                      </Badge>
                      {role.isSystem && (
                        <Badge variant="secondary" size="sm">
                          System
                        </Badge>
                      )}
                    </div>
                    {/* Actions */}
                    {isSuperAdmin && (
                      <div className="flex flex-shrink-0 gap-1.5">
                        <button
                          onClick={() => void openEdit(role)}
                          disabled={editLoadingId === role.id}
                          className="rounded-lg p-1.5 text-secondary-400 transition-colors hover:bg-primary-50 hover:text-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Edit role"
                        >
                          {editLoadingId === role.id ? (
                            <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                              />
                            </svg>
                          ) : (
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          )}
                        </button>
                        {!role.isSystem && (
                          <button
                            onClick={() => setDeletingRole(role)}
                            className="rounded-lg p-1.5 text-secondary-400 transition-colors hover:bg-danger-50 hover:text-danger-600"
                            title="Delete role"
                          >
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <p className="mb-4 flex-1 text-sm text-secondary-500">
                    {role.description ?? (
                      <span className="italic text-secondary-300">No description</span>
                    )}
                  </p>

                  {/* Module access tags */}
                  <div>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-secondary-400">
                      Module Access
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {moduleLabels.length > 0 ? (
                        moduleLabels.map((label) => (
                          <Badge key={label} variant="secondary" size="sm">
                            {label}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-secondary-400">No module access</span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* ── Create Modal ── */}
      {showCreate && (
        <Modal title="Create Role" onClose={() => setShowCreate(false)}>
          <RoleForm
            mode="create"
            initial={{ name: '', displayName: '', description: '', permMap: {} }}
            isSaving={isSaving}
            onSave={handleCreate}
            onClose={() => setShowCreate(false)}
          />
        </Modal>
      )}

      {/* ── Edit Modal ── */}
      {editingRole && (
        <Modal
          title={`Edit Role — ${editingRole.displayName}`}
          onClose={() => setEditingRole(null)}
        >
          <RoleForm
            mode="edit"
            isSystem={editingRole.isSystem}
            initial={{
              name: editingRole.name,
              displayName: editingRole.displayName,
              description: editingRole.description ?? '',
              permMap: permMaps[editingRole.id] ?? {},
            }}
            isSaving={isSaving}
            onSave={handleUpdate}
            onClose={() => setEditingRole(null)}
          />
        </Modal>
      )}

      {/* ── Delete Confirm ── */}
      {deletingRole && (
        <DeleteConfirm
          role={deletingRole}
          onConfirm={handleDelete}
          onCancel={() => setDeletingRole(null)}
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}
