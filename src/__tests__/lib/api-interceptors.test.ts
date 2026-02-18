/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-explicit-any, @typescript-eslint/no-floating-promises */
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

    it('verifyOtp sends email and otp', () => {
      const spy = jest.spyOn(api, 'post').mockResolvedValueOnce({ data: {} });
      void authApi.verifyOtp('test@test.com', '123456');
      expect(spy).toHaveBeenCalledWith('/api/auth/otp/verify', {
        email: 'test@test.com',
        otp: '123456',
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
        password: 'newpass',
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
