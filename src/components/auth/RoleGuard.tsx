'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { type AccessLevel } from '@/lib/services/roles';

// ── RoleGuard — coarse-grained: checks user.role string ──────────────────────

interface RoleGuardProps {
  /**
   * Role name(s) allowed to view children.
   * Matches against the user's role field (system key e.g. 'Super_Admin').
   * If array, user must have ANY of the listed roles.
   */
  allowedRoles: string | string[];
  children: ReactNode;
  /** Rendered when user doesn't have the required role. Defaults to null. */
  fallback?: ReactNode;
}

/**
 * Coarse-grained role guard — gates by role name.
 *
 * @deprecated Admin routes are now gated at the middleware level via
 * `adminOnlyRoutes` in `src/middleware.ts`, and module-level access is
 * checked via the client-side module gate in `src/app/(dashboard)/layout.tsx`.
 * Prefer `PermissionGuard` for fine-grained module permission checks, or
 * the middleware admin gate for page-level admin access control.
 * `RoleGuard` is retained for backward compatibility.
 *
 * @example
 * <RoleGuard allowedRoles={['Super_Admin', 'InformationSystems_Admin']}>
 *   <AdminPanel />
 * </RoleGuard>
 */
export function RoleGuard({ allowedRoles, children, fallback = null }: RoleGuardProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) return <>{fallback}</>;

  // Super_Admin bypasses all role restrictions
  if (user.role === 'Super_Admin') return <>{children}</>;

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  if (!roles.includes(user.role)) return <>{fallback}</>;

  return <>{children}</>;
}

// ── PermissionGuard — fine-grained: checks dynamic module permission level ────

interface PermissionGuardProps {
  /**
   * PV module key — must match one of the PV_MODULES constants.
   * e.g. 'scheduler_portal', 'provider_portal', 'mobile_dashboard'
   */
  module: string;
  /**
   * Minimum access level required.
   * Hierarchy (low → high): none < restricted < navigate < read < create < write < full
   */
  level: AccessLevel;
  children: ReactNode;
  /** Rendered when user doesn't have sufficient access. Defaults to null. */
  fallback?: ReactNode;
}

/**
 * Fine-grained permission guard — gates by dynamic module access level.
 *
 * Uses the `modulePermissions` map loaded from the DB after login.
 * Super_Admin and InformationSystems_Admin always pass.
 *
 * @example
 * // Show Edit button only if user can write to provider_portal
 * <PermissionGuard module="provider_portal" level="write">
 *   <EditButton />
 * </PermissionGuard>
 *
 * @example
 * // Show section if user can at least navigate to hotline_portal
 * <PermissionGuard module="hotline_portal" level="navigate" fallback={<Locked />}>
 *   <HotlineSection />
 * </PermissionGuard>
 */
export function PermissionGuard({
  module,
  level,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const { user, isAuthenticated, can } = useAuthStore();

  if (!isAuthenticated || !user) return <>{fallback}</>;

  // Admin roles bypass all module restrictions
  if (user.role === 'Super_Admin' || user.role === 'InformationSystems_Admin') {
    return <>{children}</>;
  }

  return can(module, level) ? <>{children}</> : <>{fallback}</>;
}

// ── PlatformGuard — checks which platform the user's role can access ──────────

interface PlatformGuardProps {
  /** Which platform surface to gate */
  platform: 'cms' | 'mobile' | 'admin';
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Gates content by platform access (cmsAccess / mobileAccess / adminAccess).
 * These flags are stored on the Role and returned with the user profile.
 *
 * Uses actual platform flags from user.roleEntity instead of heuristics.
 */
export function PlatformGuard({ platform, children, fallback = null }: PlatformGuardProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) return <>{fallback}</>;
  if (user.role === 'Super_Admin') return <>{children}</>;

  // Use actual platform flags from role entity
  const roleEntity = user.roleEntity;
  if (!roleEntity) return <>{fallback}</>; // No role entity = no access

  const allowed =
    platform === 'cms'
      ? roleEntity.cmsAccess
      : platform === 'mobile'
        ? roleEntity.mobileAccess
        : platform === 'admin'
          ? roleEntity.adminAccess
          : false;

  return allowed ? <>{children}</> : <>{fallback}</>;
}
