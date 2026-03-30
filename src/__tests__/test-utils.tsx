import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { User, AuthSession } from '@/types';

// Factory: create a mock user
export function createMockUser(overrides: Partial<User> = {}): User {
  return {
    id: 'user-1',
    email: 'test@powervision.com',
    firstName: 'John',
    lastName: 'Doe',
    role: 'Super_Admin',
    isActive: true,
    isFirstLogin: false,
    mfaEnabled: false,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

// Factory: create a mock session
export function createMockSession(overrides: Partial<AuthSession> = {}): AuthSession {
  return {
    user: createMockUser(),
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
    expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    ...overrides,
  };
}

// Render with providers
function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

export function renderWithProviders(ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) {
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...options }),
    queryClient,
  };
}

// Mock fetch helper
export function mockFetch(response: unknown, options?: { ok?: boolean; status?: number }) {
  const ok = options?.ok ?? true;
  const status = options?.status ?? 200;

  return jest.fn().mockResolvedValue({
    ok,
    status,
    json: () => Promise.resolve(response),
  });
}

// Zustand store reset helper
export function resetAllStores() {
  // Zustand stores reset by re-importing or calling setState
  // Each test should handle its own store reset
}
