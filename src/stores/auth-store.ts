import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, User, getErrorMessage } from '@/lib/api';
import {
  rolesService,
  buildPermissionMap,
  hasAtLeastLevel,
  canPerformAction,
  isOwnOnly as checkRestricted,
  type PermissionMap,
  type LegacyAccessLevel,
  type PermissionAction,
} from '@/lib/services/roles';
import { settingsService } from '@/lib/services/settings';
import { appInsightsService } from '@/lib/services/appInsights';

// Per requirements workshop (TC-9.1, TC-9.4, TC-9.6):
// - Admin/Super Admin: 15 min inactivity timeout (configurable via /settings/session-timeout)
// - All other roles: 30 min inactivity timeout (configurable via /settings/session-timeout)
// - Warning shown 2 minutes before timeout (TC-9.1)
// - Absolute session limit: 8 hours regardless of activity
const ADMIN_TIMEOUT_MIN = 15;
const DEFAULT_TIMEOUT_MIN = 30;
const WARNING_BEFORE_MIN = 2;
const ABSOLUTE_SESSION_HOURS = 8;

export const COUNSELOR_ROLES = ['EAPCounseling_Counselor', 'EAPCounseling_Manager'];
export const INTAKE_ROLES = ['EAPIntakeSupport_Manager', 'EAPIntakeSupport_Staff'];
export const TRAINING_ROLES = ['TrainingServices_Manager', 'TrainingServices_Staff'];
export const ACCOUNTING_ROLES = ['Accounting_Manager', 'Accounting_Staff'];
export const ADMIN_ROLES = ['Super_Admin', 'InformationSystems_Admin', 'SystemsMaintenance_Admin'];

export const MANAGER_ROLES = [
  'EAPCounseling_Manager',
  'EAPIntakeSupport_Manager',
  'TrainingServices_Manager',
  'Accounting_Manager',
  'AccountManagement_Manager',
];

/**
 * Normalise a raw permissionsVersion value from the API to a numeric timestamp.
 * The backend may return an ISO date string or a numeric ms timestamp; both are
 * converted to `number` so that `checkPermissionsVersion`'s numeric comparison
 * works correctly regardless of which auth path was used (login, OTP, etc.).
 */
const normalizePermVersion = (v: unknown): number | null => {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return v;
  const ms = new Date(v as string).getTime();
  return isNaN(ms) ? null : ms;
};

// Uses the DB-sourced adminAccess flag — no hardcoded role list needed.
function getRoleTimeoutMinutes(
  adminAccess?: boolean,
  adminMin = ADMIN_TIMEOUT_MIN,
  defaultMin = DEFAULT_TIMEOUT_MIN,
): number {
  return adminAccess === true ? adminMin : defaultMin;
}

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  /** Dynamic module permission map loaded from the DB after login */
  modulePermissions: PermissionMap;

  /** Permissions version timestamp for cache invalidation */
  permissionsVersion: number | null;

  /**
   * Check if the current user can perform an action or has a legacy level on a module.
   * Supports both action-based checks (e.g., 'read', 'update') and legacy level checks (e.g., 'write', 'full').
   */
  can: (module: string, actionOrLevel: PermissionAction | LegacyAccessLevel) => boolean;

  /**
   * Check if a module permission is restricted to own records only.
   */
  isRestricted: (module: string) => boolean;

  // OTP flow state
  pendingEmail: string | null;
  otpRequired: boolean;
  tempToken: string | null;

  // First login flow
  firstLoginTempToken: string | null;
  firstLoginRequired: boolean;

  // Login attempts (for lockout warning at 3 failures)
  loginAttempts: number;

  // Session
  lastActivity: number;
  sessionStartTime: number;
  sessionTimeoutMinutes: number;
  showSessionWarning: boolean;

  /** Configured inactivity timeouts (fetched from /settings/session-timeout at login).
   *  Fall back to compile-time constants if the API is unreachable.  */
  configuredAdminTimeoutMinutes: number;
  configuredDefaultTimeoutMinutes: number;

  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  verifyOtp: (otp: string) => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (token: string, password: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  setInitialPassword: (newPassword: string) => Promise<boolean>;
  fetchUser: (options?: { silent?: boolean }) => Promise<void>;
  /** Load module permissions for the authenticated user's role */
  loadPermissions: (roleId: string) => Promise<void>;
  /** Check if permissions have changed on server and reload if needed */
  checkPermissionsVersion: (serverVersion: number) => void;
  clearError: () => void;
  updateLastActivity: () => void;
  checkSessionTimeout: () => boolean;
  extendSession: () => void;
  setUser: (user: User | null) => void;
  /** Update configured session timeouts (called by the Session Timeout settings page after saving). */
  updateSessionTimeoutConfig: (adminMin: number, defaultMin: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      pendingEmail: null,
      otpRequired: false,
      tempToken: null,
      firstLoginTempToken: null,
      firstLoginRequired: false,
      loginAttempts: 0,
      lastActivity: Date.now(),
      sessionStartTime: Date.now(),
      sessionTimeoutMinutes: DEFAULT_TIMEOUT_MIN,
      showSessionWarning: false,
      configuredAdminTimeoutMinutes: ADMIN_TIMEOUT_MIN,
      configuredDefaultTimeoutMinutes: DEFAULT_TIMEOUT_MIN,
      modulePermissions: {},
      permissionsVersion: null,

      // Dynamic permission check — supports both action-based and legacy level checks
      can: (module: string, actionOrLevel: PermissionAction | LegacyAccessLevel) => {
        const { modulePermissions } = get();
        const perm = modulePermissions[module];

        // If it's an action, check the specific flag
        if (['navigate', 'read', 'create', 'update', 'delete'].includes(actionOrLevel)) {
          return canPerformAction(perm, actionOrLevel as PermissionAction);
        }

        // Otherwise, treat as legacy level
        return hasAtLeastLevel(perm?.accessLevel, actionOrLevel as LegacyAccessLevel);
      },

      // Check if a module has restricted scope
      isRestricted: (module: string) => {
        const { modulePermissions } = get();
        return checkRestricted(modulePermissions[module]);
      },

      // Login - Step 1
      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login(email, password);
          const responseData = response.data;

          // Check if OTP is required
          if (responseData.requiresOtp) {
            set({
              isLoading: false,
              pendingEmail: email,
              otpRequired: true,
              tempToken: responseData.tempToken ?? null,
            });
            return true;
          }

          // First login — must change password before real tokens are issued
          if (responseData.requiresPasswordChange) {
            set({
              isLoading: false,
              firstLoginTempToken: responseData.tempToken ?? null,
              firstLoginRequired: true,
            });
            return true;
          }

          // MFA disabled — backend returns tokens + user directly
          if (responseData.data?.user) {
            const user = responseData.data.user;
            set({
              isLoading: false,
              user,
              isAuthenticated: true,
              loginAttempts: 0,
              lastActivity: Date.now(),
              sessionStartTime: Date.now(),
              sessionTimeoutMinutes: getRoleTimeoutMinutes(user.roleEntity?.adminAccess),
              showSessionWarning: false,
              permissionsVersion: normalizePermVersion(user.roleEntity?.permissionsVersion),
            });
            // Fetch full profile (including roleEntity) to populate admin UI correctly.
            // silent=true skips the isLoading:true set to avoid a secondary loading flash
            // immediately after the login flow has already cleared isLoading.
            // fetchUser awaits loadPermissions internally — no duplicate call needed here.
            void get().fetchUser({ silent: true });
            return true;
          }

          // OTP required path — reset attempts on successful credential check
          set({ isLoading: false, loginAttempts: 0 });
          return true;
        } catch (error) {
          set((prev) => ({
            isLoading: false,
            error: getErrorMessage(error),
            loginAttempts: prev.loginAttempts + 1,
          }));
          return false;
        }
      },

      // Verify OTP - Step 2
      verifyOtp: async (code: string) => {
        const { tempToken } = get();
        if (!tempToken) {
          set({ error: 'No pending login. Please start over.' });
          return false;
        }

        set({ isLoading: true, error: null });
        try {
          const response = await authApi.verifyOtp(tempToken, code);
          const responseData = response.data.data;

          // First login — backend returns requiresPasswordChange instead of user+tokens
          if ('requiresPasswordChange' in responseData && responseData.requiresPasswordChange) {
            set({
              isLoading: false,
              firstLoginTempToken: responseData.tempToken ?? null,
              firstLoginRequired: true,
              otpRequired: false,
              tempToken: null,
              pendingEmail: null,
            });
            return true;
          }

          const user = (responseData as { user: User }).user;

          set({
            isLoading: false,
            user,
            isAuthenticated: true,
            pendingEmail: null,
            otpRequired: false,
            tempToken: null,
            lastActivity: Date.now(),
            sessionStartTime: Date.now(),
            sessionTimeoutMinutes: getRoleTimeoutMinutes(user.roleEntity?.adminAccess),
            showSessionWarning: false,
            permissionsVersion: normalizePermVersion(user.roleEntity?.permissionsVersion),
          });
          // Fetch full profile (including roleEntity) to populate admin UI correctly.
          // silent=true skips the isLoading:true set to avoid a secondary loading flash.
          // fetchUser awaits loadPermissions internally — no duplicate call needed here.
          void get().fetchUser({ silent: true });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
          });
          return false;
        }
      },

      // Resend OTP
      resendOtp: async () => {
        const { pendingEmail } = get();
        if (!pendingEmail) {
          set({ error: 'No pending login. Please start over.' });
          return false;
        }

        set({ isLoading: true, error: null });
        try {
          await authApi.resendOtp(pendingEmail);
          set({ isLoading: false });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
          });
          return false;
        }
      },

      // Logout
      logout: async () => {
        set({ isLoading: true });
        try {
          await authApi.logout();
        } catch {
          // Ignore errors - clear local state anyway
        }
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          pendingEmail: null,
          otpRequired: false,
          tempToken: null,
          firstLoginTempToken: null,
          firstLoginRequired: false,
          loginAttempts: 0,
          error: null,
          showSessionWarning: false,
          sessionStartTime: Date.now(),
          modulePermissions: {},
        });
      },

      // Forgot password
      forgotPassword: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          await authApi.forgotPassword(email);
          set({ isLoading: false });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
          });
          return false;
        }
      },

      // Reset password
      resetPassword: async (token: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          await authApi.resetPassword(token, password);
          set({ isLoading: false });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
          });
          return false;
        }
      },

      // Change password (logged in)
      changePassword: async (currentPassword: string, newPassword: string) => {
        set({ isLoading: true, error: null });
        try {
          await authApi.changePassword(currentPassword, newPassword);
          set({ isLoading: false });
          return true;
        } catch (error) {
          set({
            isLoading: false,
            error: getErrorMessage(error),
          });
          return false;
        }
      },

      // Set initial password (first login)
      setInitialPassword: async (newPassword: string) => {
        const { firstLoginTempToken } = get();
        if (!firstLoginTempToken) {
          set({ error: 'Your session has expired. Please sign in again to continue.' });
          return false;
        }
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.setInitialPassword(firstLoginTempToken, newPassword);
          const user = response.data.data.user;
          set({
            isLoading: false,
            user,
            isAuthenticated: true,
            firstLoginTempToken: null,
            firstLoginRequired: false,
            lastActivity: Date.now(),
            sessionStartTime: Date.now(),
            sessionTimeoutMinutes: getRoleTimeoutMinutes(user.roleEntity?.adminAccess),
            showSessionWarning: false,
            permissionsVersion: normalizePermVersion(user.roleEntity?.permissionsVersion),
          });
          // Fetch full profile (including roleEntity) to populate admin UI correctly.
          // silent=true skips the isLoading:true set to avoid a secondary loading flash.
          // fetchUser awaits loadPermissions internally — no duplicate call needed here.
          void get().fetchUser({ silent: true });
          return true;
        } catch (error) {
          set({ isLoading: false, error: getErrorMessage(error) });
          return false;
        }
      },

      // Load module permissions for a given roleId
      // Load module permissions for the current user's own role.
      // Uses GET /roles/my-permissions (accessible to ALL authenticated users) rather
      // than GET /roles/:id/permissions which requires user_role_security:read (admin-only).
      // Non-admin users (e.g. Accounting Manager) were silently getting 403 from the
      // id-based endpoint, causing modulePermissions to stay {} and can() to always
      // return false — hiding sidebar links and Available Now dashboard cards.
      loadPermissions: async (roleId: string) => {
        try {
          const res = await rolesService.getMyPermissions();
          const perms = res.data.data;
          // The API returns RolePermission[], convert to PermissionMap
          const permList = Array.isArray(perms) ? perms : [];
          if (permList.length === 0) {
            if (process.env.NEXT_PUBLIC_APP_ENV === 'development') {
              console.warn(
                '[loadPermissions] API returned empty permissions array for roleId:',
                roleId,
              ); // eslint-disable-line no-console
            } else {
              // Track in production telemetry — empty permissions is diagnostically significant
              appInsightsService.trackEvent('loadPermissions_empty_array', { roleId });
            }
          }
          set({ modulePermissions: buildPermissionMap(permList) });
        } catch (error) {
          if (process.env.NEXT_PUBLIC_APP_ENV === 'development') {
            console.error('[loadPermissions] FAILED for roleId:', roleId, error); // eslint-disable-line no-console
          }
          appInsightsService.trackException(
            error instanceof Error ? error : new Error(String(error)),
            { source: 'auth-store:loadPermissions', roleId },
          );
          set({ modulePermissions: {} });
        }
      },

      // Check if permissions version has changed on server and reload if needed
      checkPermissionsVersion: (serverVersion: number) => {
        const currentVersion = get().permissionsVersion;
        if (currentVersion && serverVersion > currentVersion) {
          // Permissions changed on server — reload
          const roleId = get().user?.roleId;
          if (roleId) {
            void get().loadPermissions(roleId);
          }
        }
        // Only advance the stored version — never let a stale pod response
        // (serverVersion < currentVersion) silently downgrade the local version,
        // which would prevent a newer version from triggering a reload until the
        // next request arrives from a non-stale pod.
        if (currentVersion === null || serverVersion >= currentVersion) {
          set({ permissionsVersion: serverVersion });
        }
      },

      // Fetch current user
      fetchUser: async ({ silent = false } = {}) => {
        if (!silent) set({ isLoading: true });
        try {
          const response = await authApi.getMe();
          const user = response.data.data;

          // Fetch session timeout configuration — silently fall back to compile-time defaults
          let adminMin = ADMIN_TIMEOUT_MIN;
          let defaultMin = DEFAULT_TIMEOUT_MIN;
          try {
            const timeoutRes = await settingsService.getSessionTimeout();
            adminMin = timeoutRes.data.data.adminTimeoutMinutes;
            defaultMin = timeoutRes.data.data.defaultTimeoutMinutes;
          } catch (e) {
            // API unreachable — use hardcoded defaults
            if (process.env.NEXT_PUBLIC_APP_ENV === 'development') {
              console.warn('[auth-store] Session timeout config API unreachable, using defaults:', {
                adminMin,
                defaultMin,
              }); // eslint-disable-line no-console
            }
            // Track in production telemetry — security-relevant config fetch failure must be observable
            appInsightsService.trackException(e, { source: 'auth-store:fetchSessionTimeout' });
          }

          set({
            user,
            isAuthenticated: true,
            ...(silent ? {} : { isLoading: false }),
            lastActivity: Date.now(),
            sessionTimeoutMinutes: getRoleTimeoutMinutes(
              user.roleEntity?.adminAccess,
              adminMin,
              defaultMin,
            ),
            configuredAdminTimeoutMinutes: adminMin,
            configuredDefaultTimeoutMinutes: defaultMin,
            permissionsVersion: normalizePermVersion(user.roleEntity?.permissionsVersion),
          });
          // Load dynamic permissions if the user has a roleId.
          // Awaited so modulePermissions is populated before fetchUser completes —
          // callers (layout, dashboard) see correct permissions on first render.
          if (user.roleId) {
            await get().loadPermissions(user.roleId);
          }
        } catch {
          set({
            user: null,
            isAuthenticated: false,
            ...(silent ? {} : { isLoading: false }),
          });
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

      // Update last activity (call on user interactions)
      updateLastActivity: () => set({ lastActivity: Date.now(), showSessionWarning: false }),

      // Check if session has timed out or is about to expire
      // Returns true if session has expired (caller should redirect to login)
      checkSessionTimeout: () => {
        const {
          lastActivity,
          sessionStartTime,
          sessionTimeoutMinutes,
          isAuthenticated,
          showSessionWarning,
        } = get();
        if (!isAuthenticated) return false;

        const now = Date.now();
        const timeoutMs = sessionTimeoutMinutes * 60 * 1000;
        const absoluteLimitMs = ABSOLUTE_SESSION_HOURS * 60 * 60 * 1000;
        const warningMs = WARNING_BEFORE_MIN * 60 * 1000;

        // Absolute session limit (8 hours)
        if (now - sessionStartTime > absoluteLimitMs) {
          void get().logout();
          return true;
        }

        // Inactivity timeout
        if (now - lastActivity > timeoutMs) {
          void get().logout();
          return true;
        }

        // Show warning WARNING_BEFORE_MIN (2) minutes before timeout
        const timeUntilTimeout = timeoutMs - (now - lastActivity);
        if (timeUntilTimeout <= warningMs && !showSessionWarning) {
          set({ showSessionWarning: true });
        } else if (timeUntilTimeout > warningMs && showSessionWarning) {
          set({ showSessionWarning: false });
        }

        return false;
      },

      // Extend session (user clicked "Stay Logged In")
      extendSession: () => {
        set({ lastActivity: Date.now(), showSessionWarning: false });
      },

      // Set user (for SSR/initial load)
      setUser: (user: User | null) =>
        set({
          user,
          isAuthenticated: !!user,
          lastActivity: Date.now(),
          sessionTimeoutMinutes: getRoleTimeoutMinutes(
            user?.roleEntity?.adminAccess,
            get().configuredAdminTimeoutMinutes,
            get().configuredDefaultTimeoutMinutes,
          ),
        }),

      // Update configured session timeouts (called by Session Timeout settings page after saving).
      // Immediately recalculates the current session's timeout so the active session also benefits.
      updateSessionTimeoutConfig: (adminMin: number, defaultMin: number) => {
        const { user } = get();
        set({
          configuredAdminTimeoutMinutes: adminMin,
          configuredDefaultTimeoutMinutes: defaultMin,
          sessionTimeoutMinutes: getRoleTimeoutMinutes(
            user?.roleEntity?.adminAccess,
            adminMin,
            defaultMin,
          ),
        });
      },
    }),
    {
      name: 'powervision-auth',
      partialize: (state) => ({
        // Only persist these fields
        lastActivity: state.lastActivity,
        sessionStartTime: state.sessionStartTime,
      }),
    },
  ),
);
