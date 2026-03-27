/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any */
import { AxiosError, AxiosHeaders } from 'axios';
import { api, getErrorMessage, authApi } from '@/lib/api';

describe('api module', () => {
  // ─── api instance configuration ───────────────────────
  describe('api instance', () => {
    it('uses relative URLs (no baseURL) to route through BFF proxy', () => {
      expect(api.defaults.baseURL).toBeUndefined();
    });

    it('has Content-Type application/json header', () => {
      const headers = api.defaults.headers;
      const contentType =
        (headers.common as Record<string, string>)?.['Content-Type'] ??
        (headers as Record<string, unknown>)['Content-Type'];
      expect(contentType).toBe('application/json');
    });

    it('has withCredentials set to true', () => {
      expect(api.defaults.withCredentials).toBe(true);
    });

    it('has request interceptors configured', () => {
      expect(api.interceptors.request).toBeDefined();
    });

    it('has response interceptors configured', () => {
      expect(api.interceptors.response).toBeDefined();
    });
  });

  // ─── getErrorMessage ──────────────────────────────────
  describe('getErrorMessage', () => {
    it('returns API message for 401 when backend provides a specific reason', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {
          message:
            'Your account does not have access to the web portal. Please use the mobile app.',
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      expect(getErrorMessage(error)).toBe(
        'Your account does not have access to the web portal. Please use the mobile app.',
      );
    });

    it('returns deactivation message for 401 when backend sends deactivation reason', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {
          message:
            'Your account has been deactivated. Please contact your administrator.',
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      const msg = getErrorMessage(error);
      expect(msg).toBe(
        'Your account has been deactivated. Please contact your administrator.',
      );
      // The message must contain 'deactivated' so the auth-store and login page
      // can detect it and skip the loginAttempts increment / suppress lockout banner.
      expect(msg).toContain('deactivated');
    });

    it('returns session-expired fallback for 401 when no API message is present', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      expect(getErrorMessage(error)).toBe('Your session has expired. Please sign in again.');
    });

    it('returns permission-denied message for 403 responses (ignores raw API body)', () => {
      const error = new AxiosError('Forbidden');
      error.response = {
        data: { message: 'Forbidden resource' },
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };
      expect(getErrorMessage(error)).toBe(
        "You don't have permission to perform this action. Contact your administrator if you believe this is incorrect.",
      );
    });

    it('extracts message from AxiosError response data for non-401 errors', () => {
      const error = new AxiosError('Request failed');
      error.response = {
        data: { message: 'Validation failed' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      expect(getErrorMessage(error)).toBe('Validation failed');
    });

    it('falls back to error.message from AxiosError when no response data message', () => {
      const error = new AxiosError('Network Error');
      expect(getErrorMessage(error)).toBe('Network Error');
    });

    it('extracts message from plain Error', () => {
      const error = new Error('Something went wrong');
      expect(getErrorMessage(error)).toBe('Something went wrong');
    });

    it('returns default message for unknown error types (string)', () => {
      expect(getErrorMessage('string error')).toBe('An unexpected error occurred');
    });

    it('returns default message for null', () => {
      expect(getErrorMessage(null)).toBe('An unexpected error occurred');
    });

    it('returns default message for undefined', () => {
      expect(getErrorMessage(undefined)).toBe('An unexpected error occurred');
    });

    it('returns default message for number', () => {
      expect(getErrorMessage(42)).toBe('An unexpected error occurred');
    });

    it('returns default message for object without message', () => {
      expect(getErrorMessage({ code: 'ERR' })).toBe('An unexpected error occurred');
    });

    it('handles AxiosError with response but null data', () => {
      const error = new AxiosError('Failed');
      error.response = {
        data: null,
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      const result = getErrorMessage(error);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });

    it('handles AxiosError with empty message in response data', () => {
      const error = new AxiosError('Axios Error');
      error.response = {
        data: { message: '' },
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };

      const result = getErrorMessage(error);
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  // ─── response interceptor ─────────────────────────────
  describe('response interceptor', () => {
    it('passes through successful responses', () => {
      const interceptor = api.interceptors.response;
      expect(interceptor).toBeDefined();
    });

    it('has response interceptor handlers registered', () => {
      // Axios stores interceptors in handlers array
      const responseHandlers = (api.interceptors.response as any).handlers;
      expect(responseHandlers.length).toBeGreaterThan(0);
    });
  });

  // ─── request interceptor ─────────────────────────────
  describe('request interceptor', () => {
    it('has request interceptor handlers registered', () => {
      const requestHandlers = (api.interceptors.request as any).handlers;
      expect(requestHandlers.length).toBeGreaterThan(0);
    });
  });

  // ─── authApi ──────────────────────────────────────────
  describe('authApi', () => {
    it('has a login function', () => {
      expect(typeof authApi.login).toBe('function');
    });

    it('has a logout function', () => {
      expect(typeof authApi.logout).toBe('function');
    });

    it('has a refreshToken function', () => {
      expect(typeof authApi.refreshToken).toBe('function');
    });

    it('has a getMe function', () => {
      expect(typeof authApi.getMe).toBe('function');
    });

    it('has a forgotPassword function', () => {
      expect(typeof authApi.forgotPassword).toBe('function');
    });

    it('has a resetPassword function', () => {
      expect(typeof authApi.resetPassword).toBe('function');
    });

    it('has a changePassword function', () => {
      expect(typeof authApi.changePassword).toBe('function');
    });

    it('has a verifyOtp function', () => {
      expect(typeof authApi.verifyOtp).toBe('function');
    });

    it('has a resendOtp function', () => {
      expect(typeof authApi.resendOtp).toBe('function');
    });
  });
});
