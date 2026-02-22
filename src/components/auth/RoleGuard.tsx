'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { UserRole } from '@/types';

interface RoleGuardProps {
  /**
   * Required role(s) to view the children
   * If array, user must have ANY of the roles
   */
  allowedRoles: UserRole | UserRole[];
  /**
   * Content to show when user has required role
   */
  children: ReactNode;
  /**
   * Optional fallback when user doesn't have required role
   * If not provided, nothing is rendered
   */
  fallback?: ReactNode;
}

/**
 * Component-level role-based access control
 *
 * @example
 * // Single role
 * <RoleGuard allowedRoles="admin">
 *   <AdminPanel />
 * </RoleGuard>
 *
 * @example
 * // Multiple roles
 * <RoleGuard allowedRoles={['admin', 'manager']} fallback={<AccessDenied />}>
 *   <SensitiveData />
 * </RoleGuard>
 */
export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const hasAccess = roles.includes(user.role as UserRole);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface PermissionGuardProps {
  /**
   * Resource to check permission for
   */
  resource: string;
  /**
   * Action to check (read, write, delete)
   */
  action: 'read' | 'write' | 'delete';
  /**
   * Content to show when user has permission
   */
  children: ReactNode;
  /**
   * Optional fallback when user doesn't have permission
   */
  fallback?: ReactNode;
}

/**
 * Component-level permission-based access control
 *
 * @example
 * <PermissionGuard resource="cases" action="write">
 *   <EditCaseButton />
 * </PermissionGuard>
 */
export function PermissionGuard({
  resource,
  action,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  // Admin and super_admin have all permissions
  if (user.role === 'admin' || user.role === 'super_admin') {
    return <>{children}</>;
  }

  // Permission matrix by role
  const permissions: Record<string, Record<string, string[]>> = {
    manager: {
      cases: ['read', 'write'],
      employees: ['read', 'write'],
      providers: ['read'],
      reports: ['read'],
      accounts: ['read'],
    },
    coordinator: {
      cases: ['read', 'write'],
      employees: ['read', 'write'],
      scheduling: ['read', 'write'],
      providers: ['read'],
    },
    provider: {
      cases: ['read', 'write'],
      sessions: ['read', 'write'],
    },
    hotline: {
      cases: ['read', 'write'],
      employees: ['read', 'write'],
      calls: ['read', 'write'],
    },
    hr_poc: {
      employees: ['read'],
      reports: ['read'],
    },
  };

  const rolePermissions = permissions[user.role];
  if (!rolePermissions) {
    return <>{fallback}</>;
  }

  const resourcePermissions = rolePermissions[resource];
  if (!resourcePermissions || !resourcePermissions.includes(action)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
