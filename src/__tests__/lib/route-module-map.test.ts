import { ROUTE_MODULE_MAP, getRequiredModules } from '@/lib/route-module-map';

describe('ROUTE_MODULE_MAP', () => {
  it('exports an object', () => {
    expect(typeof ROUTE_MODULE_MAP).toBe('object');
    expect(ROUTE_MODULE_MAP).not.toBeNull();
  });

  it('contains /dashboard/accounts mapped to an array of modules', () => {
    const val = ROUTE_MODULE_MAP['/dashboard/accounts'];
    expect(Array.isArray(val)).toBe(true);
    expect(val).toContain('account_management');
    expect(val).toContain('eap_contract');
  });

  it('contains /dashboard/employees', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/employees']).toBe('employee_bulk_upload');
  });

  it('contains /dashboard/providers', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/providers']).toBe('provider_portal');
  });

  it('contains /dashboard/cases', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/cases']).toBe('session_log');
  });

  it('contains /dashboard/critical-cases', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/critical-cases']).toBe('critical_case');
  });

  it('contains /dashboard/scheduling', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/scheduling']).toBe('scheduler_portal');
  });

  it('contains /dashboard/hotline', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/hotline']).toBe('hotline_portal');
  });

  it('contains /dashboard/reports', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports']).toBe('regular_reports');
  });

  it('contains /dashboard/settings/service-codes', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/settings/service-codes']).toBe('settings_management');
  });

  it('contains /dashboard/settings/problem-categories', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/settings/problem-categories']).toBe('settings_management');
  });

  it('contains /dashboard/settings/reference-data', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/settings/reference-data']).toBe('settings_management');
  });

  it('contains /dashboard/settings/source-triggers', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/settings/source-triggers']).toBe('settings_management');
  });

  it('contains /dashboard/reports/account mapped to utilization_reports', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports/account']).toBe('utilization_reports');
  });

  it('contains /dashboard/reports/user-summary mapped to regular_reports', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports/user-summary']).toBe('regular_reports');
  });

  it('contains /dashboard/reports/financial mapped to utilization_reports', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports/financial']).toBe('utilization_reports');
  });
});

describe('getRequiredModules', () => {
  describe('exact matches', () => {
    it('returns single-element array for single-module routes', () => {
      expect(getRequiredModules('/dashboard/employees')).toEqual(['employee_bulk_upload']);
    });

    it('returns array for multi-module routes (/dashboard/accounts)', () => {
      const result = getRequiredModules('/dashboard/accounts');
      expect(result).toContain('account_management');
      expect(result).toContain('eap_contract');
      expect(result).toHaveLength(2);
    });

    it('returns [regular_reports] for /dashboard/reports', () => {
      expect(getRequiredModules('/dashboard/reports')).toEqual(['regular_reports']);
    });

    it('returns [settings_management] for /dashboard/settings/service-codes', () => {
      expect(getRequiredModules('/dashboard/settings/service-codes')).toEqual([
        'settings_management',
      ]);
    });

    it('returns [settings_management] for /dashboard/settings/source-triggers', () => {
      expect(getRequiredModules('/dashboard/settings/source-triggers')).toEqual([
        'settings_management',
      ]);
    });
  });

  describe('prefix / sub-route matches', () => {
    it('inherits parent module for /dashboard/accounts/new', () => {
      const result = getRequiredModules('/dashboard/accounts/new');
      expect(result).toContain('account_management');
      expect(result).toContain('eap_contract');
    });

    it('inherits parent module for /dashboard/cases/abc-123', () => {
      expect(getRequiredModules('/dashboard/cases/abc-123')).toEqual(['session_log']);
    });

    it('inherits parent module for /dashboard/reports/user-summary/detail', () => {
      // /dashboard/reports/user-summary is an exact key → used; no further prefix needed
      expect(getRequiredModules('/dashboard/reports/user-summary/detail')).toEqual([
        'regular_reports',
      ]);
    });

    it('inherits parent module for /dashboard/settings/service-codes/edit/xyz', () => {
      expect(getRequiredModules('/dashboard/settings/service-codes/edit/xyz')).toEqual([
        'settings_management',
      ]);
    });
  });

  describe('unprotected routes', () => {
    it('returns [] for /dashboard (unprotected — no module gate)', () => {
      expect(getRequiredModules('/dashboard')).toEqual([]);
    });

    it('returns [] for /dashboard/users (admin-only via middleware, no module gate)', () => {
      expect(getRequiredModules('/dashboard/users')).toEqual([]);
    });

    it('returns [] for /dashboard/settings (generic settings page, no module gate)', () => {
      expect(getRequiredModules('/dashboard/settings')).toEqual([]);
    });

    it('returns [] for /dashboard/settings/profile (no module gate)', () => {
      expect(getRequiredModules('/dashboard/settings/profile')).toEqual([]);
    });

    it('returns [] for a completely unknown route', () => {
      expect(getRequiredModules('/dashboard/unknown-feature')).toEqual([]);
    });
  });
});
