import {
  APP_NAME,
  APP_VERSION,
  SESSION_TIMEOUT_MINUTES,
  SESSION_TIMEOUT_MS,
  SESSION_WARNING_MS,
  TOKEN_REFRESH_INTERVAL_MS,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  MAX_FILE_SIZE,
  PAGE_SIZE_OPTIONS,
  CASE_TYPES,
  CASE_PRIORITIES,
  CASE_STATUSES,
  RISK_LEVELS,
  USER_ROLES,
  API_ENDPOINTS,
  ERROR_MESSAGES,
  DATE_FORMAT,
  TIME_FORMAT,
  API_DATE_FORMAT,
} from '@/lib/constants';

describe('constants', () => {
  describe('app metadata', () => {
    it('has correct APP_NAME', () => {
      expect(APP_NAME).toBe('PowerVision CMS');
    });

    it('has correct APP_VERSION', () => {
      expect(APP_VERSION).toBe('2.0.0');
    });
  });

  describe('session constants', () => {
    it('has SESSION_TIMEOUT_MINUTES = 15', () => {
      expect(SESSION_TIMEOUT_MINUTES).toBe(15);
    });

    it('has SESSION_TIMEOUT_MS = 900000', () => {
      expect(SESSION_TIMEOUT_MS).toBe(900000);
    });

    it('SESSION_TIMEOUT_MS equals SESSION_TIMEOUT_MINUTES * 60 * 1000', () => {
      expect(SESSION_TIMEOUT_MS).toBe(SESSION_TIMEOUT_MINUTES * 60 * 1000);
    });

    it('has SESSION_WARNING_MS = 300000 (5 minutes)', () => {
      expect(SESSION_WARNING_MS).toBe(300000);
    });

    it('has TOKEN_REFRESH_INTERVAL_MS = 600000 (10 minutes)', () => {
      expect(TOKEN_REFRESH_INTERVAL_MS).toBe(600000);
    });
  });

  describe('pagination constants', () => {
    it('has DEFAULT_PAGE_SIZE = 20', () => {
      expect(DEFAULT_PAGE_SIZE).toBe(20);
    });

    it('has MAX_PAGE_SIZE = 100', () => {
      expect(MAX_PAGE_SIZE).toBe(100);
    });

    it('has PAGE_SIZE_OPTIONS as [10, 20, 50, 100]', () => {
      expect(PAGE_SIZE_OPTIONS).toEqual([10, 20, 50, 100]);
    });
  });

  describe('file constants', () => {
    it('has MAX_FILE_SIZE = 10485760 (10MB)', () => {
      expect(MAX_FILE_SIZE).toBe(10485760);
    });
  });

  describe('domain enums', () => {
    it('CASE_TYPES has 5 items', () => {
      expect(CASE_TYPES).toHaveLength(5);
    });

    it('CASE_PRIORITIES has 4 items', () => {
      expect(CASE_PRIORITIES).toHaveLength(4);
    });

    it('CASE_STATUSES has 5 items', () => {
      expect(CASE_STATUSES).toHaveLength(5);
    });

    it('RISK_LEVELS has 5 items', () => {
      expect(RISK_LEVELS).toHaveLength(5);
    });

    it('USER_ROLES has 6 items', () => {
      expect(USER_ROLES).toHaveLength(6);
    });
  });

  describe('API_ENDPOINTS', () => {
    it('has auth endpoints', () => {
      expect(API_ENDPOINTS.auth).toBeDefined();
      expect(API_ENDPOINTS.auth.login).toBeDefined();
      expect(API_ENDPOINTS.auth.logout).toBeDefined();
      expect(API_ENDPOINTS.auth.refresh).toBeDefined();
      expect(API_ENDPOINTS.auth.me).toBeDefined();
      expect(API_ENDPOINTS.auth.otpVerify).toBeDefined();
      expect(API_ENDPOINTS.auth.otpResend).toBeDefined();
      expect(API_ENDPOINTS.auth.forgotPassword).toBeDefined();
      expect(API_ENDPOINTS.auth.resetPassword).toBeDefined();
      expect(API_ENDPOINTS.auth.changePassword).toBeDefined();
    });

    it('auth endpoints are strings', () => {
      Object.values(API_ENDPOINTS.auth).forEach((endpoint) => {
        expect(typeof endpoint).toBe('string');
      });
    });
  });

  describe('ERROR_MESSAGES', () => {
    it('is defined and has keys', () => {
      expect(ERROR_MESSAGES).toBeDefined();
      expect(typeof ERROR_MESSAGES).toBe('object');
      expect(Object.keys(ERROR_MESSAGES).length).toBeGreaterThan(0);
    });

    it('all values are strings', () => {
      Object.values(ERROR_MESSAGES).forEach((message) => {
        expect(typeof message).toBe('string');
      });
    });
  });

  describe('date format constants', () => {
    it('DATE_FORMAT is defined', () => {
      expect(DATE_FORMAT).toBeDefined();
      expect(typeof DATE_FORMAT).toBe('string');
    });

    it('TIME_FORMAT is defined', () => {
      expect(TIME_FORMAT).toBeDefined();
      expect(typeof TIME_FORMAT).toBe('string');
    });

    it('API_DATE_FORMAT is defined', () => {
      expect(API_DATE_FORMAT).toBeDefined();
      expect(typeof API_DATE_FORMAT).toBe('string');
    });
  });
});
