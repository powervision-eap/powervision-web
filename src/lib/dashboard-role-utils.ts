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
    case 'Regular_User':
    case 'Regular_User_Admin':
      return 'client';
    default:
      return 'client';
  }
}
