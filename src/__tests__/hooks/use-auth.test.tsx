/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/require-await */
import { renderHook, act } from '@testing-library/react';
import { useAuth } from '@/hooks/use-auth';

const mockPush = jest.fn();
const mockStoreLogout = jest.fn();
const mockSetUser = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: jest.fn((selector) => {
    const state = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      logout: mockStoreLogout,
      setUser: mockSetUser,
    };
    if (typeof selector === 'function') return selector(state);
    return state;
  }),
}));

jest.mock('@/lib/auth', () => ({
  setSession: jest.fn(),
  clearSession: jest.fn(),
  getSession: jest.fn(),
  getRoleDefaultPath: jest.fn(() => '/dashboard'),
}));

const { setSession, clearSession } = jest.requireMock('@/lib/auth');

// Mock global fetch
const mockFetch = jest.fn();
global.fetch = mockFetch;

beforeEach(() => {
  jest.clearAllMocks();
  mockFetch.mockReset();
});

describe('useAuth', () => {
  describe('login', () => {
    it('should call fetch with correct params on login', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ user: { id: '1', email: 'test@test.com' } }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.login('test@test.com', 'password123');
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@test.com', password: 'password123' }),
      });

      expect(response).toEqual(expect.objectContaining({ success: true }));
    });

    it('should return requiresOtp when OTP is required', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ requiresOtp: true }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.login('test@test.com', 'password123');
      });

      expect(response).toEqual(expect.objectContaining({ success: true, requiresOtp: true }));
    });

    it('should store session and redirect on successful login without OTP', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ user: { id: '1', email: 'test@test.com' }, token: 'abc' }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.login('test@test.com', 'password123');
      });

      expect(setSession).toHaveBeenCalled();
    });

    it('should return error when response is not ok', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Invalid credentials' }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.login('test@test.com', 'wrong');
      });

      expect(response).toEqual(expect.objectContaining({ success: false }));
    });

    it('should return error on network failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.login('test@test.com', 'password');
      });

      expect(response).toEqual(expect.objectContaining({ success: false }));
    });
  });

  describe('verifyOtp', () => {
    it('should call fetch to verify OTP', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ user: { id: '1' }, token: 'abc' }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.verifyOtp('123456');
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: '123456' }),
      });
    });

    it('should store session and redirect on successful OTP verification', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ user: { id: '1' }, token: 'abc' }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.verifyOtp('123456');
      });

      expect(setSession).toHaveBeenCalled();
    });

    it('should return error when OTP verification response is not ok', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => ({ message: 'Invalid code' }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.verifyOtp('000000');
      });

      expect(response).toEqual(expect.objectContaining({ success: false, error: 'Invalid code' }));
    });

    it('should return fallback error when OTP response has no message', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => ({}),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.verifyOtp('000000');
      });

      expect(response).toEqual(expect.objectContaining({ success: false, error: 'Invalid code' }));
    });

    it('should return error on network failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.verifyOtp('123456');
      });

      expect(response).toEqual(
        expect.objectContaining({ success: false, error: 'An unexpected error occurred' }),
      );
    });
  });

  describe('logout', () => {
    it('should call fetch, clear session, call store logout, and redirect', async () => {
      mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.logout();
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/logout', {
        method: 'POST',
      });
      expect(clearSession).toHaveBeenCalled();
      expect(mockStoreLogout).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/login');
    });

    it('should still clear session and redirect even if fetch fails', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.logout();
      });

      expect(clearSession).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  describe('forgotPassword', () => {
    it('should call fetch with email', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.forgotPassword('user@example.com');
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'user@example.com' }),
      });
    });

    it('should return success result', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ message: 'Email sent' }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.forgotPassword('user@example.com');
      });

      expect(response).toEqual(expect.objectContaining({ success: true }));
    });

    it('should return error on failure', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'User not found' }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.forgotPassword('unknown@example.com');
      });

      expect(response).toEqual(expect.objectContaining({ success: false }));
    });

    it('should return error on network failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.forgotPassword('user@example.com');
      });

      expect(response).toEqual(
        expect.objectContaining({ success: false, error: 'An unexpected error occurred' }),
      );
    });
  });

  describe('resetPassword', () => {
    it('should call fetch with token and password', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });

      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await result.current.resetPassword('token123', 'newPassword!');
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'token123', password: 'newPassword!' }),
      });
    });

    it('should return success on valid reset', async () => {
      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => ({ success: true }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.resetPassword('token', 'pass');
      });

      expect(response).toEqual(expect.objectContaining({ success: true }));
    });

    it('should return error for expired token', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Token expired' }),
      });

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.resetPassword('expired', 'pass');
      });

      expect(response).toEqual(expect.objectContaining({ success: false }));
    });

    it('should return error on network failure', async () => {
      mockFetch.mockRejectedValue(new Error('Network error'));

      const { result } = renderHook(() => useAuth());

      let response: unknown;
      await act(async () => {
        response = await result.current.resetPassword('token', 'pass');
      });

      expect(response).toEqual(
        expect.objectContaining({ success: false, error: 'An unexpected error occurred' }),
      );
    });
  });
});
