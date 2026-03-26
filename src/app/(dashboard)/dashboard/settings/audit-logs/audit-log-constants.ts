// All 20 audit action types from backend AuditAction enum.
// Shared between page.tsx (table badge) and audit-log-detail-modal.tsx.
export const ACTION_CONFIG: Record<
  string,
  { label: string; variant: 'success' | 'info' | 'danger' | 'warning' | 'secondary' | 'default' }
> = {
  CREATE: { label: 'Create', variant: 'success' },
  UPDATE: { label: 'Update', variant: 'info' },
  DELETE: { label: 'Delete', variant: 'danger' },
  VIEW: { label: 'View', variant: 'secondary' },
  LOGIN: { label: 'Login', variant: 'default' },
  LOGOUT: { label: 'Logout', variant: 'secondary' },
  LOGIN_MFA_REQUIRED: { label: 'MFA Required', variant: 'warning' },
  LOGIN_MFA_VERIFIED: { label: 'MFA Verified', variant: 'success' },
  LOGIN_ENTRA_ID: { label: 'Entra ID Login', variant: 'info' },
  PASSWORD_CHANGED: { label: 'Password Changed', variant: 'info' },
  INITIAL_PASSWORD_SET: { label: 'Password Set', variant: 'success' },
  PASSWORD_RESET_REQUESTED: { label: 'Reset Requested', variant: 'warning' },
  PASSWORD_RESET_COMPLETED: { label: 'Reset Completed', variant: 'success' },
  MOBILE_REGISTER: { label: 'Mobile Register', variant: 'info' },
  MOBILE_LOGIN: { label: 'Mobile Login', variant: 'default' },
  MOBILE_LOGIN_MFA_REQUIRED: { label: 'Mobile MFA', variant: 'warning' },
  USER_UNLOCKED: { label: 'User Unlocked', variant: 'success' },
  ACCOUNT_LOCKED: { label: 'Account Locked', variant: 'danger' },
  LOGIN_FAILED: { label: 'Login Failed', variant: 'danger' },
  USER_REGISTERED: { label: 'Registered', variant: 'success' },
};
