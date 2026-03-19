'use client';

import { ReactNode } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { type AccessLevel } from '@/lib/services/roles';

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
 * Roles with adminAccess=true always pass (covers Super_Admin, InformationSystems_Admin,
 * SystemsMaintenance_Admin, and any future admin roles without requiring a hardcoded list).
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

  // All admin roles bypass module restrictions — check via DB-sourced adminAccess flag
  // rather than a hardcoded role name list, so new admin roles work automatically.
  if (user.roleEntity?.adminAccess === true) {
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
 * Roles with adminAccess=true bypass all platform checks (they can access
 * all platform surfaces without needing individual flags set).
 */
export function PlatformGuard({ platform, children, fallback = null }: PlatformGuardProps) {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) return <>{fallback}</>;

  // Admin roles bypass platform checks — use DB-sourced flag, not hardcoded role names.
  if (user.roleEntity?.adminAccess === true) return <>{children}</>;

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
