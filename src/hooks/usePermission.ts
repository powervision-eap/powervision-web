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
