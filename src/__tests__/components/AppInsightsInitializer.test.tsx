/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { render } from '@testing-library/react';
import { AppInsightsInitializer } from '@/components/AppInsightsInitializer';

const mockInitialize = jest.fn();
const mockSetAuthenticatedUserContext = jest.fn();
const mockTrackEvent = jest.fn();
const mockClearAuthenticatedUserContext = jest.fn();

jest.mock('@/lib/services/appInsights', () => ({
  appInsightsService: {
    initialize: (...args: any[]) => mockInitialize(...args),
    setAuthenticatedUserContext: (...args: any[]) => mockSetAuthenticatedUserContext(...args),
    trackEvent: (...args: any[]) => mockTrackEvent(...args),
    clearAuthenticatedUserContext: (...args: any[]) => mockClearAuthenticatedUserContext(...args),
  },
}));

const mockUser = {
  id: 'user-1',
  email: 'test@test.com',
  role: 'admin',
  accountId: 'acc-1',
};

let mockStoreUser: typeof mockUser | null = mockUser;
jest.mock('@/stores/auth-store', () => ({
  useAuthStore: (selector: (state: { user: typeof mockUser | null }) => unknown) =>
    selector({ user: mockStoreUser }),
}));

describe('AppInsightsInitializer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStoreUser = mockUser;
  });

  it('returns null (non-rendering component)', () => {
    const { container } = render(<AppInsightsInitializer />);
    expect(container.innerHTML).toBe('');
  });

  it('initializes Application Insights on mount', () => {
    render(<AppInsightsInitializer />);
    expect(mockInitialize).toHaveBeenCalled();
  });

  it('sets user context when user is present', () => {
    render(<AppInsightsInitializer />);
    expect(mockSetAuthenticatedUserContext).toHaveBeenCalledWith('user-1', 'acc-1', true);
    expect(mockTrackEvent).toHaveBeenCalledWith(
      'user_authenticated',
      expect.objectContaining({
        userId: 'user-1',
        role: 'admin',
      }),
    );
  });

  it('clears user context when user is null', () => {
    mockStoreUser = null;
    render(<AppInsightsInitializer />);
    expect(mockClearAuthenticatedUserContext).toHaveBeenCalled();
  });

  it('uses "none" when user has no accountId', () => {
    mockStoreUser = { id: 'user-2', email: 'test@test.com', role: 'admin', accountId: '' } as any;
    render(<AppInsightsInitializer />);
    expect(mockTrackEvent).toHaveBeenCalledWith(
      'user_authenticated',
      expect.objectContaining({
        accountId: 'none',
      }),
    );
  });
});
