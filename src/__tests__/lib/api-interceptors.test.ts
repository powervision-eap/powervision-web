/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-explicit-any, @typescript-eslint/no-floating-promises, @typescript-eslint/no-unsafe-return */
import { AxiosError, AxiosHeaders, InternalAxiosRequestConfig } from 'axios';
import { api, authApi } from '@/lib/api';

describe('api interceptors internals', () => {
  describe('request interceptor', () => {
    it('has a fulfilled handler that returns config', () => {
      const handlers = (api.interceptors.request as any).handlers;
      const handler = handlers.find((h: any) => h !== null);
      expect(handler).toBeDefined();
      expect(handler.fulfilled).toBeDefined();

      // Call the fulfilled handler directly
      const config = { headers: {}, url: '/test' };
      const result = handler.fulfilled(config);
      expect(result).toBe(config);
    });

    it('has a rejected handler that rejects', async () => {
      const handlers = (api.interceptors.request as any).handlers;
      const handler = handlers.find((h: any) => h !== null);
      expect(handler.rejected).toBeDefined();

      const error = new Error('Request setup failed');
      await expect(handler.rejected(error)).rejects.toThrow('Request setup failed');
    });
  });

  describe('response interceptor', () => {
    it('has a fulfilled handler that returns response', () => {
      const handlers = (api.interceptors.response as any).handlers;
      const handler = handlers.find((h: any) => h !== null);
      expect(handler).toBeDefined();
      expect(handler.fulfilled).toBeDefined();

      const response = { data: { success: true }, status: 200 };
      const result = handler.fulfilled(response);
      expect(result).toBe(response);
    });

    it('has a rejected handler for error responses', () => {
      const handlers = (api.interceptors.response as any).handlers;
      const handler = handlers.find((h: any) => h !== null);
      expect(handler.rejected).toBeDefined();
    });

    it('rejects non-401 errors immediately', async () => {
      const handlers = (api.interceptors.response as any).handlers;
      const handler = handlers.find((h: any) => h !== null);

      const error = new AxiosError('Server Error');
      error.response = {
        data: {},
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };
      error.config = { headers: new AxiosHeaders(), url: '/test' } as InternalAxiosRequestConfig;

      await expect(handler.rejected(error)).rejects.toThrow('Server Error');
    });

    it('rejects non-401 errors without retrying', async () => {
      const handlers = (api.interceptors.response as any).handlers;
      const handler = handlers.find((h: any) => h !== null);
      const postSpy = jest.spyOn(api, 'post');

      const error = new AxiosError('Forbidden');
      error.response = {
        data: {},
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: { headers: new AxiosHeaders() },
      };
      error.config = { headers: new AxiosHeaders(), url: '/test' } as InternalAxiosRequestConfig;

      await expect(handler.rejected(error)).rejects.toThrow('Forbidden');
      expect(postSpy).not.toHaveBeenCalledWith('/api/auth/refresh');
      postSpy.mockRestore();
    });

    it('does not retry when _retry flag is already set', async () => {
      const handlers = (api.interceptors.response as any).handlers;
      const handler = handlers.find((h: any) => h !== null);

      const config = {
        headers: new AxiosHeaders(),
        url: '/api/v1/test',
        _retry: true,
      } as InternalAxiosRequestConfig & { _retry?: boolean };

      const error = new AxiosError('Unauthorized');
      error.response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      };
      error.config = config;

      const postSpy = jest.spyOn(api, 'post');
      await expect(handler.rejected(error)).rejects.toThrow('Unauthorized');
      expect(postSpy).not.toHaveBeenCalledWith('/api/auth/refresh');
      postSpy.mockRestore();
    });

    it('sets _retry flag on 401 before attempting refresh', () => {
      const handlers = (api.interceptors.response as any).handlers;
      const handler = handlers.find((h: any) => h !== null);

      const config = {
        headers: new AxiosHeaders(),
        url: '/api/v1/test',
      } as InternalAxiosRequestConfig & { _retry?: boolean };

      const error = new AxiosError('Unauthorized');
      error.response = {
        data: {},
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
      };
      error.config = config;

      // Must mock BEFORE calling the handler to prevent real network calls
      const postSpy = jest.spyOn(api, 'post');
      const refreshError = new Error('Refresh failed');
      postSpy.mockRejectedValue(refreshError);

      // Call the handler and catch the rejection
      const resultPromise = handler.rejected(error);

      // Verify _retry was set synchronously
      expect(config._retry).toBe(true);

      // Handle the rejection to prevent unhandled promise warning
      resultPromise.catch(() => {
        // Expected rejection
      });

      postSpy.mockRestore();
    });
  });

  describe('authApi method signatures', () => {
    it('login sends email and password', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.login('test@test.com', 'pass123');
      expect(spy).toHaveBeenCalledWith('/api/auth/login', {
        email: 'test@test.com',
        password: 'pass123',
      });
      spy.mockRestore();
    });

    it('verifyOtp sends tempToken and code', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.verifyOtp('temp-token-123', '123456');
      expect(spy).toHaveBeenCalledWith('/api/auth/otp/verify', {
        tempToken: 'temp-token-123',
        code: '123456',
      });
      spy.mockRestore();
    });

    it('resendOtp sends email', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.resendOtp('test@test.com');
      expect(spy).toHaveBeenCalledWith('/api/auth/otp/resend', {
        email: 'test@test.com',
      });
      spy.mockRestore();
    });

    it('forgotPassword sends email', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.forgotPassword('test@test.com');
      expect(spy).toHaveBeenCalledWith('/api/auth/password/forgot', {
        email: 'test@test.com',
      });
      spy.mockRestore();
    });

    it('resetPassword sends token and password', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.resetPassword('token123', 'newpass');
      expect(spy).toHaveBeenCalledWith('/api/auth/password/reset', {
        token: 'token123',
        newPassword: 'newpass',
      });
      spy.mockRestore();
    });

    it('changePassword sends current and new password', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.changePassword('oldpass', 'newpass');
      expect(spy).toHaveBeenCalledWith('/api/auth/password/change', {
        currentPassword: 'oldpass',
        newPassword: 'newpass',
      });
      spy.mockRestore();
    });

    it('logout posts to /api/auth/logout', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.logout();
      expect(spy).toHaveBeenCalledWith('/api/auth/logout');
      spy.mockRestore();
    });

    it('getMe gets /api/auth/me', () => {
      const spy = jest.spyOn(api, 'get').mockResolvedValueOnce({ data: {} });
      void authApi.getMe();
      expect(spy).toHaveBeenCalledWith('/api/auth/me');
      spy.mockRestore();
    });

    it('refreshToken posts to /api/auth/refresh', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.refreshToken();
      expect(spy).toHaveBeenCalledWith('/api/auth/refresh');
      spy.mockRestore();
    });
  });
});
