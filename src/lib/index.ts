/**
 * Library Exports
 * Centralized exports for all lib utilities
 */

// API client and utilities
export { api, authApi, getErrorMessage } from './api';
export type { ApiError, User } from './api';

// Auth utilities
export {
  isAuthenticated,
  getSession,
  getCurrentUser,
  getAccessToken,
  setSession,
  clearSession,
  hasRole,
  isAdmin,
  isProvider,
  hasPermission,
  getRoleDefaultPath,
} from './auth';

// Session management
export {
  initSessionManagement,
  cleanupSessionManagement,
  refreshSession,
  getSessionTimeRemaining,
  isSessionExpiringSoon,
  extendSessionIfNeeded,
} from './session';

// Validators
export * from './validators';

// Utilities
export { cn } from './cn';

// Constants
export * from './constants';
