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

  it('contains /dashboard/employees mapped to employee_bulk_upload and account_management', () => {
    const val = ROUTE_MODULE_MAP['/dashboard/employees'];
    expect(Array.isArray(val)).toBe(true);
    expect(val).toContain('employee_bulk_upload');
    expect(val).toContain('account_management');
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

  it('contains /dashboard/reports/utilization mapped to utilization_reports', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports/utilization']).toBe('utilization_reports');
  });

  it('contains /dashboard/counselor-availability mapped to counselor_availability', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/counselor-availability']).toBe('counselor_availability');
  });

  it('contains /dashboard/hotline/session-log mapped to hotline_session_log', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/hotline/session-log']).toBe('hotline_session_log');
  });

  it('contains /dashboard/service-orders mapped to org_services_portal', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/service-orders']).toBe('org_services_portal');
  });

  it('contains /dashboard/service-orders/session-log mapped to org_services_log', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/service-orders/session-log']).toBe('org_services_log');
  });

  it('contains /dashboard/reports/provider-audit mapped to provider_audit', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports/provider-audit']).toBe('provider_audit');
  });

  it('contains /dashboard/reports/hotline-audit mapped to hotline_audit', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/reports/hotline-audit']).toBe('hotline_audit');
  });

  it('contains /dashboard/content-pages mapped to content_pages', () => {
    expect(ROUTE_MODULE_MAP['/dashboard/content-pages']).toBe('content_pages');
  });
});

describe('getRequiredModules', () => {
  describe('exact matches', () => {
    it('returns multi-module array for /dashboard/employees', () => {
      const result = getRequiredModules('/dashboard/employees');
      expect(result).toContain('employee_bulk_upload');
      expect(result).toContain('account_management');
      expect(result).toHaveLength(2);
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

    it('returns [user_role_security] for /dashboard/users', () => {
      expect(getRequiredModules('/dashboard/users')).toEqual(['user_role_security']);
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
