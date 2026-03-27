import { useAuthStore } from '@/stores/auth-store';
import { PermissionAction } from '@/lib/services/roles';

/**
 * Hook to check if the current user can perform a specific action on a module.
 *
 * @example
 * const canEdit = usePermission('scheduler_portal', 'update');
 */
export function usePermission(module: string, action: PermissionAction): boolean {
  return useAuthStore((state) => state.can(module, action));
}

/**
 * Hook to check if a module permission is restricted to own records only.
 *
 * @example
 * const restricted = useIsRestricted('provider_portal');
 */
export function useIsRestricted(module: string): boolean {
  return useAuthStore((state) => state.isRestricted(module));
}

/**
 * Per-module permission flags for gating action buttons in module pages.
 *
 * TC-7.2: Module pages must hide/show Add, Edit, Delete buttons based on the
 * granular CRUD flags configured in Role Management. Admin users (adminAccess=true)
 * bypass all checks and always see every action button.
 *
 * @example
 * const { canCreate, canUpdate, canDelete } = useModulePermissions('account_management');
 * // "Add Account" button: {canCreate && <Button>Add Account</Button>}
 * // "Edit" button:       {canUpdate && <Button>Edit</Button>}
 */
export interface ModulePermissions {
  canNavigate: boolean;
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  isRestricted: boolean;
  /** true if user has adminAccess on their role — bypasses all module checks */
  isAdmin: boolean;
}

export function useModulePermissions(module: string): ModulePermissions {
  const isAdmin = useAuthStore((state) => state.user?.roleEntity?.adminAccess === true);
  const canNavigate = useAuthStore((state) => state.can(module, 'navigate'));
  const canRead = useAuthStore((state) => state.can(module, 'read'));
  const canCreate = useAuthStore((state) => state.can(module, 'create'));
  const canUpdate = useAuthStore((state) => state.can(module, 'update'));
  const canDelete = useAuthStore((state) => state.can(module, 'delete'));
  const isRestrictedFlag = useAuthStore((state) => state.isRestricted(module));

  // Admin users bypass all module-level permission checks.
  // All useAuthStore selectors above are called unconditionally (Rules of Hooks).
  if (isAdmin) {
    return {
      canNavigate: true,
      canRead: true,
      canCreate: true,
      canUpdate: true,
      canDelete: true,
      isRestricted: false,
      isAdmin: true,
    };
  }

  return {
    canNavigate,
    canRead,
    canCreate,
    canUpdate,
    canDelete,
    isRestricted: isRestrictedFlag,
    isAdmin: false,
  };
}
