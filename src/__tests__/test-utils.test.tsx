/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call */
import React from 'react';
import { screen } from '@testing-library/react';
import {
  createMockUser,
  createMockSession,
  renderWithProviders,
  mockFetch,
  resetAllStores,
} from './test-utils';

describe('test-utils', () => {
  describe('createMockUser', () => {
    it('creates a default user', () => {
      const user = createMockUser();
      expect(user.id).toBe('user-1');
      expect(user.email).toBe('test@powervision.com');
      expect(user.role).toBe('Super_Admin');
    });

    it('accepts overrides', () => {
      const user = createMockUser({ role: 'EAPCounseling_Counselor', email: 'provider@test.com' });
      expect(user.role).toBe('EAPCounseling_Counselor');
      expect(user.email).toBe('provider@test.com');
      expect(user.firstName).toBe('John'); // default preserved
    });
  });

  describe('createMockSession', () => {
    it('creates a default session', () => {
      const session = createMockSession();
      expect(session.accessToken).toBe('mock-access-token');
      expect(session.refreshToken).toBe('mock-refresh-token');
      expect(session.user.id).toBe('user-1');
    });

    it('accepts overrides', () => {
      const session = createMockSession({ accessToken: 'custom-token' });
      expect(session.accessToken).toBe('custom-token');
    });
  });

  describe('renderWithProviders', () => {
    it('renders a component with QueryClientProvider', () => {
      const { queryClient } = renderWithProviders(<div>Hello</div>);
      expect(screen.getByText('Hello')).toBeInTheDocument();
      expect(queryClient).toBeDefined();
    });
  });

  describe('mockFetch', () => {
    it('creates a mock fetch that returns data', async () => {
      const fetchFn = mockFetch({ data: 'test' });
      const response = await fetchFn('/api/test');
      const data = await response.json();
      expect(data).toEqual({ data: 'test' });
      expect(response.ok).toBe(true);
      expect(response.status).toBe(200);
    });

    it('supports custom status and ok', async () => {
      const fetchFn = mockFetch({ error: 'Not Found' }, { ok: false, status: 404 });
      const response = await fetchFn('/api/test');
      expect(response.ok).toBe(false);
      expect(response.status).toBe(404);
    });
  });

  describe('resetAllStores', () => {
    it('executes without error', () => {
      expect(() => resetAllStores()).not.toThrow();
    });
  });
});
