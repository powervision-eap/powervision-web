import {
  isAuthenticated,
  getSession,
  getCurrentUser,
  getAccessToken,
  setSession,
  clearSession,
  hasRole,
  isAdmin,
  isProvider,
  getRoleDefaultPath,
} from '@/lib/auth';

// Mock sessionStorage
const mockSessionStorage = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] ?? null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
    get length() {
      return Object.keys(store).length;
    },
    key: jest.fn((i: number) => Object.keys(store)[i] ?? null),
    _store: store,
    _reset: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'sessionStorage', {
  value: mockSessionStorage,
});

const createSession = (overrides: Record<string, unknown> = {}) => ({
  user: {
    id: 'user-1',
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    ...((overrides.user as Record<string, unknown>) ?? {}),
  },
  accessToken: 'access-token-123',
  refreshToken: 'refresh-token-456',
  expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
  ...overrides,
});

describe('auth utilities', () => {
  beforeEach(() => {
    mockSessionStorage._reset();
    mockSessionStorage.getItem.mockClear();
    mockSessionStorage.setItem.mockClear();
    mockSessionStorage.removeItem.mockClear();
  });

  // ─── isAuthenticated ──────────────────────────────────
  describe('isAuthenticated', () => {
    it('returns false when no session exists', () => {
      expect(isAuthenticated()).toBe(false);
    });

    it('returns false when session is expired', () => {
      const expired = createSession({
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      });
      sessionStorage.setItem('pv_session', JSON.stringify(expired));
      expect(isAuthenticated()).toBe(false);
    });

    it('returns true when valid session exists', () => {
      const session = createSession();
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(isAuthenticated()).toBe(true);
    });
  });

  // ─── getSession ───────────────────────────────────────
  describe('getSession', () => {
    it('returns null when no session data exists', () => {
      expect(getSession()).toBeNull();
    });

    it('returns null on invalid JSON', () => {
      sessionStorage.setItem('pv_session', 'not-json');
      expect(getSession()).toBeNull();
    });

    it('returns parsed session when valid data exists', () => {
      const session = createSession();
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      const result = getSession();
      expect(result).toBeDefined();
      expect(result?.user.email).toBe('admin@example.com');
      expect(result?.accessToken).toBe('access-token-123');
    });
  });

  // ─── getCurrentUser ───────────────────────────────────
  describe('getCurrentUser', () => {
    it('returns null when no session exists', () => {
      expect(getCurrentUser()).toBeNull();
    });

    it('returns user from session', () => {
      const session = createSession();
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      const user = getCurrentUser();
      expect(user).toBeDefined();
      expect(user?.email).toBe('admin@example.com');
      expect(user?.role).toBe('admin');
    });
  });

  // ─── setSession ───────────────────────────────────────
  describe('setSession', () => {
    it('stores session in sessionStorage under pv_session', () => {
      const session = createSession();
      setSession(session as Parameters<typeof setSession>[0]);
      expect(sessionStorage.setItem).toHaveBeenCalledWith('pv_session', expect.any(String));
    });

    it('stores refresh token separately under pv_refresh', () => {
      const session = createSession();
      setSession(session as Parameters<typeof setSession>[0]);
      expect(sessionStorage.setItem).toHaveBeenCalledWith('pv_refresh', 'refresh-token-456');
    });
  });

  // ─── clearSession ─────────────────────────────────────
  describe('clearSession', () => {
    it('removes pv_session from sessionStorage', () => {
      sessionStorage.setItem('pv_session', 'data');
      clearSession();
      expect(sessionStorage.removeItem).toHaveBeenCalledWith('pv_session');
    });

    it('removes pv_refresh from sessionStorage', () => {
      sessionStorage.setItem('pv_refresh', 'token');
      clearSession();
      expect(sessionStorage.removeItem).toHaveBeenCalledWith('pv_refresh');
    });
  });

  // ─── hasRole ──────────────────────────────────────────
  describe('hasRole', () => {
    it('returns false when no user session exists', () => {
      expect(hasRole('admin')).toBe(false);
    });

    it('returns true when user has the specified role (string)', () => {
      const session = createSession({ user: { role: 'admin' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(hasRole('admin')).toBe(true);
    });

    it('returns false when user does not have the specified role', () => {
      const session = createSession({ user: { role: 'provider' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(hasRole('admin')).toBe(false);
    });

    it('returns true when user role is in array of roles', () => {
      const session = createSession({ user: { role: 'manager' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(hasRole(['admin', 'manager'])).toBe(true);
    });

    it('returns false when user role is not in array of roles', () => {
      const session = createSession({ user: { role: 'hr_poc' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(hasRole(['admin', 'manager'])).toBe(false);
    });
  });

  // ─── isAdmin / isProvider ─────────────────────────────
  describe('isAdmin', () => {
    it('returns true for admin role', () => {
      const session = createSession({ user: { role: 'admin' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(isAdmin()).toBe(true);
    });

    it('returns false for non-admin role', () => {
      const session = createSession({ user: { role: 'provider' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(isAdmin()).toBe(false);
    });
  });

  describe('isProvider', () => {
    it('returns true for provider role', () => {
      const session = createSession({ user: { role: 'provider' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(isProvider()).toBe(true);
    });

    it('returns false for non-provider role', () => {
      const session = createSession({ user: { role: 'admin' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(isProvider()).toBe(false);
    });
  });

  // ─── getAccessToken ────────────────────────────────────
  describe('getAccessToken', () => {
    it('returns null when no session exists', () => {
      expect(getAccessToken()).toBeNull();
    });

    it('returns access token from session', () => {
      const session = createSession();
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(getAccessToken()).toBe('access-token-123');
    });
  });

  // hasPermission() has been removed - tests deleted as functionality moved to useAuthStore().can()

  // ─── getRoleDefaultPath ───────────────────────────────
  describe('getRoleDefaultPath', () => {
    // Admin roles
    it('returns /dashboard for Super_Admin', () => {
      expect(getRoleDefaultPath('Super_Admin')).toBe('/dashboard');
    });

    it('returns /dashboard for InformationSystems_Admin', () => {
      expect(getRoleDefaultPath('InformationSystems_Admin')).toBe('/dashboard');
    });

    it('returns /dashboard for SystemsMaintenance_Admin', () => {
      expect(getRoleDefaultPath('SystemsMaintenance_Admin')).toBe('/dashboard');
    });

    // EAP Counseling
    it('returns /dashboard for EAPCounseling_Manager', () => {
      expect(getRoleDefaultPath('EAPCounseling_Manager')).toBe('/dashboard');
    });

    it('returns /dashboard for EAPCounseling_Counselor', () => {
      expect(getRoleDefaultPath('EAPCounseling_Counselor')).toBe('/dashboard');
    });

    // EAP Hotline
    it('returns /dashboard for EAPIntakeSupport_Manager', () => {
      expect(getRoleDefaultPath('EAPIntakeSupport_Manager')).toBe('/dashboard');
    });

    it('returns /dashboard for EAPIntakeSupport_Staff', () => {
      expect(getRoleDefaultPath('EAPIntakeSupport_Staff')).toBe('/dashboard');
    });

    // Account Management
    it('returns /dashboard for AccountManagement_Admin', () => {
      expect(getRoleDefaultPath('AccountManagement_Admin')).toBe('/dashboard');
    });

    it('returns /dashboard for AccountManagement_Manager', () => {
      expect(getRoleDefaultPath('AccountManagement_Manager')).toBe('/dashboard');
    });

    it('returns /dashboard for AccountManagement_Staff', () => {
      expect(getRoleDefaultPath('AccountManagement_Staff')).toBe('/dashboard');
    });

    // Training
    it('returns /dashboard for TrainingServices_Manager', () => {
      expect(getRoleDefaultPath('TrainingServices_Manager')).toBe('/dashboard');
    });

    it('returns /dashboard for TrainingServices_Staff', () => {
      expect(getRoleDefaultPath('TrainingServices_Staff')).toBe('/dashboard');
    });

    // Accounting
    it('returns /dashboard for Accounting_Manager', () => {
      expect(getRoleDefaultPath('Accounting_Manager')).toBe('/dashboard');
    });

    it('returns /dashboard for Accounting_Staff', () => {
      expect(getRoleDefaultPath('Accounting_Staff')).toBe('/dashboard');
    });

    // Client
    it('returns /dashboard for Regular_User', () => {
      expect(getRoleDefaultPath('Regular_User')).toBe('/dashboard');
    });

    // Edge cases
    it('returns /dashboard for unknown role', () => {
      expect(getRoleDefaultPath('unknown' as string)).toBe('/dashboard');
    });

    it('returns /dashboard when no role argument and no user in session', () => {
      expect(getRoleDefaultPath()).toBe('/dashboard');
    });

    it('reads role from current session when no argument provided', () => {
      const session = createSession({ user: { role: 'EAPCounseling_Counselor' } });
      sessionStorage.setItem('pv_session', JSON.stringify(session));
      expect(getRoleDefaultPath()).toBe('/dashboard');
    });
  });
});
