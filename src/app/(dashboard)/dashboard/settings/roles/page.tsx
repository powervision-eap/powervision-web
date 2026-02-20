'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { useAuthStore } from '@/stores';
import { rolesService, Role, Permission } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// Modules visible in the permission matrix
const MODULES = [
  { key: 'users', label: 'Users' },
  { key: 'accounts', label: 'Accounts' },
  { key: 'employees', label: 'Employees' },
  { key: 'cases', label: 'Cases' },
  { key: 'critical-cases', label: 'Critical Cases' },
  { key: 'sessions', label: 'Sessions' },
  { key: 'providers', label: 'Providers' },
  { key: 'hotline', label: 'Hotline' },
  { key: 'reports', label: 'Reports' },
  { key: 'assessments', label: 'Assessments' },
  { key: 'content', label: 'Content' },
  { key: 'audit-logs', label: 'Audit Logs' },
  { key: 'email-templates', label: 'Email Templates' },
] as const;

const ACTIONS = ['read', 'create', 'update', 'delete'] as const;
type ActionType = (typeof ACTIONS)[number];

const ACTION_LABELS: Record<ActionType, string> = {
  read: 'View',
  create: 'Create',
  update: 'Edit',
  delete: 'Delete',
};

// Permission matrix: roleId → resource → action → boolean
type PermissionMatrix = Record<string, Record<string, Record<ActionType, boolean>>>;

function buildMatrix(
  roleId: string,
  permissions: Permission[],
): Record<string, Record<ActionType, boolean>> {
  const matrix: Record<string, Record<ActionType, boolean>> = {};
  for (const mod of MODULES) {
    matrix[mod.key] = { read: false, create: false, update: false, delete: false };
  }
  for (const perm of permissions) {
    const row = matrix[perm.resource];
    if (!row) continue;
    if (perm.roleId === roleId && ACTIONS.includes(perm.action as ActionType)) {
      row[perm.action as ActionType] = true;
    }
    // 'manage' grants all actions
    if (perm.roleId === roleId && perm.action === 'manage') {
      for (const action of ACTIONS) {
        row[action] = true;
      }
    }
  }
  return matrix;
}

export default function RolesPage() {
  const { addToast } = useToast();
  const { user } = useAuthStore();
  const [roles, setRoles] = useState<Role[]>([]);
  const [matrix, setMatrix] = useState<PermissionMatrix>({});
  const [isLoading, setIsLoading] = useState(true);
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isSuperAdmin = user?.role === 'super_admin';

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const rolesRes = await rolesService.list({ limit: 50 });
        const fetchedRoles = rolesRes.data.data;
        setRoles(fetchedRoles);

        const newMatrix: PermissionMatrix = {};
        await Promise.all(
          fetchedRoles.map(async (role) => {
            const permRes = await rolesService.getPermissions(role.id);
            newMatrix[role.id] = buildMatrix(role.id, permRes.data.data);
          }),
        );
        setMatrix(newMatrix);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    }
    void load();
  }, []);

  const handleToggle = (roleId: string, resource: string, action: ActionType) => {
    if (!isSuperAdmin) return;
    setMatrix((prev) => {
      const currentRole = prev[roleId] ?? {};
      const currentResource: Record<ActionType, boolean> = currentRole[resource] ?? {
        read: false,
        create: false,
        update: false,
        delete: false,
      };
      return {
        ...prev,
        [roleId]: {
          ...currentRole,
          [resource]: {
            ...currentResource,
            [action]: !currentResource[action],
          },
        },
      };
    });
  };

  const handleSaveRole = async (roleId: string) => {
    setSavingRoleId(roleId);
    try {
      const roleMatrix = matrix[roleId] ?? {};
      const permissions: Partial<Permission>[] = [];
      for (const [resource, actions] of Object.entries(roleMatrix)) {
        for (const action of ACTIONS) {
          if (actions[action]) {
            permissions.push({ resource, action, roleId });
          }
        }
      }
      await rolesService.setPermissions(roleId, { permissions });
      addToast({
        type: 'success',
        title: 'Permissions saved',
        message: 'Role permissions have been updated.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Save failed',
        message: getErrorMessage(err),
      });
    } finally {
      setSavingRoleId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role Permissions"
        description="Configure access rights for each role. Changes take effect immediately."
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Role Permissions' },
        ]}
      />

      {!isSuperAdmin && (
        <div className="flex items-center gap-3 rounded-xl border-2 border-amber-200 bg-amber-50 p-4">
          <svg
            className="h-5 w-5 flex-shrink-0 text-amber-600"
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
          <p className="text-sm text-amber-800">
            View only. Only Super Admins can modify role permissions.
          </p>
        </div>
      )}

      {roles.map((role) => {
        const roleMatrix = matrix[role.id] ?? {};
        return (
          <Card key={role.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CardTitle>{role.name}</CardTitle>
                  {role.isSystem && (
                    <Badge variant="secondary" size="sm">
                      System
                    </Badge>
                  )}
                </div>
                {isSuperAdmin && (
                  <Button
                    size="sm"
                    onClick={() => handleSaveRole(role.id)}
                    isLoading={savingRoleId === role.id}
                    loadingText="Saving..."
                  >
                    Save Changes
                  </Button>
                )}
              </div>
              {role.description && (
                <p className="mt-1 text-sm text-secondary-500">{role.description}</p>
              )}
            </CardHeader>
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-[700px]">
                <thead className="bg-secondary-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-secondary-600">
                      Module
                    </th>
                    {ACTIONS.map((action) => (
                      <th
                        key={action}
                        className="px-4 py-3 text-center text-xs font-semibold uppercase text-secondary-600"
                      >
                        {ACTION_LABELS[action]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {MODULES.map((mod) => (
                    <tr key={mod.key} className="hover:bg-secondary-50/50">
                      <td className="px-6 py-3 text-sm font-medium text-secondary-900">
                        {mod.label}
                      </td>
                      {ACTIONS.map((action) => {
                        const granted = roleMatrix[mod.key]?.[action] ?? false;
                        return (
                          <td key={action} className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleToggle(role.id, mod.key, action)}
                              disabled={!isSuperAdmin}
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-all duration-150 ${
                                granted
                                  ? 'border-primary-600 bg-primary-600 text-ivory'
                                  : 'border-secondary-300 bg-white text-transparent'
                              } ${isSuperAdmin ? 'cursor-pointer hover:scale-110' : 'cursor-not-allowed opacity-70'}`}
                              aria-label={`${granted ? 'Revoke' : 'Grant'} ${ACTION_LABELS[action]} on ${mod.label}`}
                            >
                              {granted && (
                                <svg
                                  className="h-3.5 w-3.5"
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
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
