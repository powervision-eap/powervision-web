import { getRoleGroup, type RoleGroup } from '@/lib/dashboard-role-utils';

describe('getRoleGroup', () => {
  const cases: [string | undefined, RoleGroup][] = [
    // Admin group
    ['Super_Admin', 'admin'],
    ['InformationSystems_Admin', 'admin'],
    ['SystemsMaintenance_Admin', 'admin'],
    // Counseling group
    ['EAPCounseling_Manager', 'counseling'],
    ['EAPCounseling_Counselor', 'counseling'],
    // Hotline group
    ['EAPIntakeSupport_Manager', 'hotline'],
    ['EAPIntakeSupport_Staff', 'hotline'],
    // Account group
    ['AccountManagement_Admin', 'account'],
    ['AccountManagement_Manager', 'account'],
    ['AccountManagement_Staff', 'account'],
    // Training group
    ['TrainingServices_Manager', 'training'],
    ['TrainingServices_Staff', 'training'],
    // Accounting group
    ['Accounting_Manager', 'accounting'],
    ['Accounting_Staff', 'accounting'],
    // Client / default group
    ['Regular_User', 'client'],
    ['Regular_User_Admin', 'client'],
    ['Unknown_Role', 'client'],
    [undefined, 'client'],
  ];

  it.each(cases)('role=%s → %s', (role, expected) => {
    expect(getRoleGroup(role)).toBe(expected);
  });

  it('returns "client" for any unrecognised role string', () => {
    expect(getRoleGroup('Some_Future_Role')).toBe('client');
  });

  it('returns "client" for an empty string', () => {
    expect(getRoleGroup('')).toBe('client');
  });

  it('explicitly covers all 16 system roles without relying on the default fallback', () => {
    // This list mirrors ROLE_DEFINITIONS in seed-role-definitions.ts.
    // If a new system role is added to UserRole, add it here too.
    const allSystemRoles: Array<[string, RoleGroup]> = [
      // admin group
      ['Super_Admin', 'admin'],
      ['InformationSystems_Admin', 'admin'],
      ['SystemsMaintenance_Admin', 'admin'],
      // counseling group
      ['EAPCounseling_Manager', 'counseling'],
      ['EAPCounseling_Counselor', 'counseling'],
      // hotline group
      ['EAPIntakeSupport_Manager', 'hotline'],
      ['EAPIntakeSupport_Staff', 'hotline'],
      // account group
      ['AccountManagement_Admin', 'account'],
      ['AccountManagement_Manager', 'account'],
      ['AccountManagement_Staff', 'account'],
      // training group
      ['TrainingServices_Manager', 'training'],
      ['TrainingServices_Staff', 'training'],
      // accounting group
      ['Accounting_Manager', 'accounting'],
      ['Accounting_Staff', 'accounting'],
      // client group — explicit cases in getRoleGroup()
      ['Regular_User', 'client'],
      ['Regular_User_Admin', 'client'],
    ];

    expect(allSystemRoles).toHaveLength(16);
    for (const [role, expected] of allSystemRoles) {
      expect(getRoleGroup(role)).toBe(expected);
    }
  });
});
