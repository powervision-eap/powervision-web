import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, User, getErrorMessage } from '@/lib/api';

// Per requirements workshop:
// - Admin/Super Admin: 15 min inactivity timeout
// - All other roles: 30 min inactivity timeout
// - Warning shown 2 minutes before timeout
// - Absolute session limit: 8 hours regardless of activity
const ADMIN_TIMEOUT_MIN = 15;
const DEFAULT_TIMEOUT_MIN = 30;
const WARNING_BEFORE_MIN = 5;
const ABSOLUTE_SESSION_HOURS = 8;

function getRoleTimeoutMinutes(role?: string): number {
  return role === 'admin' || role === 'super_admin' ? ADMIN_TIMEOUT_MIN : DEFAULT_TIMEOUT_MIN;
}

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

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

  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  verifyOtp: (otp: string) => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (token: string, password: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  setInitialPassword: (newPassword: string) => Promise<boolean>;
  fetchUser: () => Promise<void>;
  clearError: () => void;
  updateLastActivity: () => void;
  checkSessionTimeout: () => boolean;
  extendSession: () => void;
  setUser: (user: User | null) => void;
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
              sessionTimeoutMinutes: getRoleTimeoutMinutes(user.role),
              showSessionWarning: false,
            });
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
          const user = response.data.data.user;

          set({
            isLoading: false,
            user,
            isAuthenticated: true,
            pendingEmail: null,
            otpRequired: false,
            tempToken: null,
            lastActivity: Date.now(),
            sessionStartTime: Date.now(),
            sessionTimeoutMinutes: getRoleTimeoutMinutes(user.role),
            showSessionWarning: false,
          });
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
          set({ error: 'Session expired. Please log in again.' });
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
            sessionTimeoutMinutes: getRoleTimeoutMinutes(user.role),
            showSessionWarning: false,
          });
          return true;
        } catch (error) {
          set({ isLoading: false, error: getErrorMessage(error) });
          return false;
        }
      },

      // Fetch current user
      fetchUser: async () => {
        set({ isLoading: true });
        try {
          const response = await authApi.getMe();
          const user = response.data.data;
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            lastActivity: Date.now(),
            sessionTimeoutMinutes: getRoleTimeoutMinutes(user.role),
          });
        } catch {
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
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

        // Show warning 2 minutes before timeout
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
          sessionTimeoutMinutes: getRoleTimeoutMinutes(user?.role),
        }),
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
