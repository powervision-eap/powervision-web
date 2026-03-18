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
});
