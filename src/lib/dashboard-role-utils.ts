import type { UserRole } from '@/types';

// ─── Role grouping ────────────────────────────────────────────────────────────

export type RoleGroup =
  | 'admin'
  | 'counseling'
  | 'hotline'
  | 'account'
  | 'training'
  | 'accounting'
  | 'client';

export function getRoleGroup(role?: string): RoleGroup {
  switch (role as UserRole) {
    case 'Super_Admin':
    case 'InformationSystems_Admin':
    case 'SystemsMaintenance_Admin':
      return 'admin';
    case 'EAPCounseling_Manager':
    case 'EAPCounseling_Counselor':
      return 'counseling';
    case 'EAPIntakeSupport_Manager':
    case 'EAPIntakeSupport_Staff':
      return 'hotline';
    case 'AccountManagement_Admin':
    case 'AccountManagement_Manager':
    case 'AccountManagement_Staff':
      return 'account';
    case 'TrainingServices_Manager':
    case 'TrainingServices_Staff':
      return 'training';
    case 'Accounting_Manager':
    case 'Accounting_Staff':
      return 'accounting';
    default:
      return 'client';
  }
}

export function getRoleDisplayName(role?: string): string {
  const map: Partial<Record<UserRole, string>> = {
    Super_Admin: 'Administrator',
    InformationSystems_Admin: 'Information Systems Admin',
    SystemsMaintenance_Admin: 'Systems Maintenance',
    AccountManagement_Admin: 'Managing Director',
    EAPCounseling_Manager: 'EAP Counseling Manager',
    EAPCounseling_Counselor: 'EAP Counselor',
    EAPIntakeSupport_Manager: 'EAP Hotline Lead',
    EAPIntakeSupport_Staff: 'EAP Hotline Specialist',
    AccountManagement_Manager: 'Account Management Manager',
    AccountManagement_Staff: 'Account Management Staff',
    TrainingServices_Manager: 'Training Services Lead',
    TrainingServices_Staff: 'Training Services Staff',
    Accounting_Manager: 'Accounting Manager',
    Accounting_Staff: 'Accounting Associate',
    Regular_User: 'Client User',
  };
  return (role && map[role as UserRole]) ?? role ?? 'User';
}
