/**
 * Auth Components
 * Role-based and permission-based access control components
 *
 * Two guard levels:
 *   PermissionGuard — fine:  checks dynamic module accessLevel from DB
 *   PlatformGuard  — surface: checks cms/mobile/admin platform access
 */

export { PermissionGuard, PlatformGuard } from './PermissionGuard';
