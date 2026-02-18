import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, User, getErrorMessage } from '@/lib/api';

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // OTP flow state
  pendingEmail: string | null;
  otpRequired: boolean;

  // Session
  lastActivity: number;
  sessionTimeoutMinutes: number;

  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  verifyOtp: (otp: string) => Promise<boolean>;
  resendOtp: () => Promise<boolean>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (token: string, password: string) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  fetchUser: () => Promise<void>;
  clearError: () => void;
  updateLastActivity: () => void;
  checkSessionTimeout: () => boolean;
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
      lastActivity: Date.now(),
      sessionTimeoutMinutes: 15, // HIPAA requirement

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
            });
            return true;
          }

          // MFA disabled — backend returns tokens + user directly
          if (responseData.data?.user) {
            set({
              isLoading: false,
              user: responseData.data.user,
              isAuthenticated: true,
              lastActivity: Date.now(),
            });
            return true;
          }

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

      // Verify OTP - Step 2
      verifyOtp: async (otp: string) => {
        const { pendingEmail } = get();
        if (!pendingEmail) {
          set({ error: 'No pending login. Please start over.' });
          return false;
        }

        set({ isLoading: true, error: null });
        try {
          const response = await authApi.verifyOtp(pendingEmail, otp);

          set({
            isLoading: false,
            user: response.data.data.user,
            isAuthenticated: true,
            pendingEmail: null,
            otpRequired: false,
            lastActivity: Date.now(),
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
          error: null,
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

      // Fetch current user
      fetchUser: async () => {
        set({ isLoading: true });
        try {
          const response = await authApi.getMe();
          set({
            user: response.data.data,
            isAuthenticated: true,
            isLoading: false,
            lastActivity: Date.now(),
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
      updateLastActivity: () => set({ lastActivity: Date.now() }),

      // Check if session has timed out
      checkSessionTimeout: () => {
        const { lastActivity, sessionTimeoutMinutes, isAuthenticated } = get();
        if (!isAuthenticated) return false;

        const timeoutMs = sessionTimeoutMinutes * 60 * 1000;
        const isTimedOut = Date.now() - lastActivity > timeoutMs;

        if (isTimedOut) {
          void get().logout();
          return true;
        }
        return false;
      },

      // Set user (for SSR/initial load)
      setUser: (user: User | null) =>
        set({
          user,
          isAuthenticated: !!user,
          lastActivity: Date.now(),
        }),
    }),
    {
      name: 'powervision-auth',
      partialize: (state) => ({
        // Only persist these fields
        lastActivity: state.lastActivity,
      }),
    },
  ),
);
