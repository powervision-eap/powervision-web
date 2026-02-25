import { useAuthStore } from '@/stores/auth-store';
import { PermissionAction } from '@/lib/services/roles';
import { ReactNode } from 'react';

interface PermissionGuardProps {
  module: string;
  action: PermissionAction;
  fallback?: ReactNode;
  children: ReactNode;
}

/**
 * Declarative permission guard component.
 * Only renders children if the user has the required permission.
 *
 * @example
 * <PermissionGuard module="scheduler_portal" action="write">
 *   <EditButton />
 * </PermissionGuard>
 */
export function PermissionGuard({
  module,
  action,
  fallback = null,
  children,
}: PermissionGuardProps) {
  const can = useAuthStore((state) => state.can);

  if (!can(module, action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
