/**
 * Auth Components
 * Role-based and permission-based access control components
 *
 * Three guard levels:
 *   RoleGuard      — coarse: checks user.role string
 *   PermissionGuard — fine:  checks dynamic module accessLevel from DB
 *   PlatformGuard  — surface: checks cms/mobile/admin platform access
 */

export { RoleGuard, PermissionGuard, PlatformGuard } from './RoleGuard';
