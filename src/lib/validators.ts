import { z } from 'zod';

// ===========================================
// SHARED EMAIL RULE
// ===========================================

/**
 * Email sub-addressing (+) is only permitted for @powervisioneap.com addresses.
 * e.g. mikee.quimson+admin@powervisioneap.com  → valid
 *      user+tag@gmail.com                       → invalid
 */
const SUBADDRESS_ALLOWED_DOMAIN = 'powervisioneap.com';

function isSubaddressAllowed(email: string): boolean {
  const lower = email.toLowerCase();
  const atIndex = lower.lastIndexOf('@');
  if (atIndex === -1) return false;
  const localPart = lower.slice(0, atIndex);
  const domain = lower.slice(atIndex + 1);
  if (!localPart.includes('+')) return true;
  return domain === SUBADDRESS_ALLOWED_DOMAIN;
}

export const emailField = (label = 'email address') =>
  z
    .string()
    .email(`Please enter a valid ${label}`)
    .refine(isSubaddressAllowed, {
      message: `Email sub-addressing (+) is only permitted for @${SUBADDRESS_ALLOWED_DOMAIN} addresses`,
    });

// ===========================================
// SHARED PASSWORD RULES
// ===========================================

/**
 * Reusable strong-password Zod field.
 * Used in: resetPasswordSchema, changePasswordSchema, inviteUserSchema
 * Rules: 12–128 chars, uppercase, lowercase, number, special char (@$!%*?&#)
 */
export const strongPasswordField = z
  .string()
  .min(12, 'Password must be at least 12 characters')
  .max(128, 'Password must not exceed 128 characters')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]+$/,
    'For your security, your password must include at least one uppercase letter, one lowercase letter, one number, and one special character.',
  );

/**
 * Returns live password strength check results for a given password string.
 * Use in any form that shows the strength checklist UI.
 */
export function getPasswordChecks(password: string) {
  return [
    { label: 'At least 12 characters', valid: password.length >= 12 },
    { label: 'One uppercase letter', valid: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', valid: /[a-z]/.test(password) },
    { label: 'One number', valid: /[0-9]/.test(password) },
    { label: 'One special character (@$!%*?&\u0023)', valid: /[@$!%*?&#]/.test(password) },
  ];
}

// ===========================================
// AUTH VALIDATORS
// ===========================================

export const loginSchema = z.object({
  email: emailField(),
  // Login uses 8-char minimum to support existing passwords created under old policy
  // Registration and password changes enforce 12-char minimum
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

export const otpSchema = z.object({
  code: z.string().length(6, 'Please enter a 6-digit code'),
});

export const forgotPasswordSchema = z.object({
  email: emailField(),
});

export const resetPasswordSchema = z
  .object({
    password: strongPasswordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'The passwords you entered do not match. Please try again.',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: strongPasswordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'The passwords you entered do not match. Please try again.',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

// ===========================================
// ACCOUNT VALIDATORS
// ===========================================

export const accountSchema = z.object({
  name: z.string().min(2, 'Account name must be at least 2 characters'),
  industry: z.string().min(1, 'Please select an industry'),
  headcount: z.number().min(1, 'Headcount must be at least 1'),
});

export const contractSchema = z.object({
  contractType: z.string().min(1, 'Please select a contract type'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  rate: z.number().min(0, 'Rate must be a positive number'),
  contractNumber: z.string().min(1, 'Contract number is required'),
  sessionLimit: z.number().min(0, 'Session limit must be non-negative'),
});

export const pocSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: emailField(),
  phone: z.string().min(10, 'Please enter a valid phone number').optional(),
  designation: z.string().min(1, 'Designation is required').optional(),
  jobTitle: z.string().optional(),
  contactLevel: z.string().optional(),
  department: z.string().optional(),
  code: z.string().min(1, 'POC code is required'),
});

// ===========================================
// EMPLOYEE VALIDATORS
// ===========================================

export const employeeSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailField(),
  phone: z.string().optional(),
  employeeId: z.string().min(1, 'Employee ID is required'),
  department: z.string().optional(),
  accountId: z.string().min(1, 'Please select an account'),
});

export const bulkUploadSchema = z.object({
  file: z.instanceof(File).refine((file) => file.size > 0, 'Please select a file'),
  accountId: z.string().min(1, 'Please select an account'),
});

// ===========================================
// CASE VALIDATORS
// ===========================================

export const caseSchema = z.object({
  employeeId: z.string().min(1, 'Please select an employee'),
  type: z.enum(['individual', 'couples', 'family', 'crisis', 'manager_consultation']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  presentingIssue: z.string().min(10, 'Please provide more detail about the presenting issue'),
  sessionsAuthorized: z.number().min(1).max(20),
});

export const caseNoteSchema = z.object({
  content: z.string().min(10, 'Notes must be at least 10 characters'),
  isPrivate: z.boolean().optional(),
});

// ===========================================
// SESSION VALIDATORS
// ===========================================

export const sessionSchema = z.object({
  caseId: z.string().min(1, 'Case is required'),
  providerId: z.string().min(1, 'Provider is required'),
  type: z.enum(['in_person', 'video', 'phone']),
  scheduledAt: z.string().min(1, 'Scheduled time is required'),
  duration: z.number().min(15).max(120),
});

export const sessionLogSchema = z.object({
  status: z.enum(['completed', 'cancelled', 'no_show']),
  notes: z.string().optional(),
  duration: z.number().min(1),
});

// ===========================================
// PROVIDER VALIDATORS
// ===========================================

export const providerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  credentials: z.string().min(1, 'Credentials are required'),
  specialty: z.array(z.string()).min(1, 'At least one specialty is required'),
  hourlyRate: z.number().min(0, 'Rate must be a positive number'),
  maxCaseLoad: z.number().min(1).max(100),
});

// ===========================================
// CRITICAL CASE VALIDATORS
// ===========================================

export const criticalCaseSchema = z.object({
  caseId: z.string().min(1, 'Case is required'),
  riskLevel: z.enum(['low', 'medium', 'high', 'imminent']),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(20, 'Please provide more detail'),
  protectiveFactors: z.string().optional(),
  actionsTaken: z.string().min(10, 'Please describe actions taken'),
});

export const riskAssessmentSchema = z.object({
  riskLevel: z.enum(['low', 'medium', 'high', 'imminent', 'resolved']),
  notes: z.string().min(10, 'Assessment notes are required'),
  actions: z.array(z.string()).optional(),
  nextFollowUp: z.string().optional(),
});

// ===========================================
// SERVICE ORDER VALIDATORS
// ===========================================

export const serviceOrderSchema = z.object({
  accountId: z.string().min(1, 'Please select an account'),
  service: z.string().min(1, 'Please select a service type'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  priority: z.enum(['normal', 'high', 'urgent']),
  preferredDate: z.string().optional(),
  notes: z.string().optional(),
});

// ===========================================
// USER VALIDATORS
// ===========================================

export const inviteUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailField(),
  roleId: z.string().uuid('Please select a valid role'),
  // Note: backend CreateUserDto has no 'department' field — omitted intentionally
});

export const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailField(),
  phone: z.string().optional(),
});

// ===========================================
// HOTLINE VALIDATORS
// ===========================================

export const callLogSchema = z.object({
  callerName: z.string().min(1, 'Caller name is required'),
  callerPhone: z.string().min(10, 'Please enter a valid phone number'),
  reason: z.string().min(1, 'Reason for call is required'),
  notes: z.string().optional(),
  employeeId: z.string().optional(),
});

export const quickRegisterSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  accountId: z.string().min(1, 'Please select an account'),
  employeeId: z.string().optional(),
});

// ===========================================
// TYPE EXPORTS
// ===========================================

export type LoginInput = z.infer<typeof loginSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type AccountInput = z.infer<typeof accountSchema>;
export type ContractInput = z.infer<typeof contractSchema>;
export type PocInput = z.infer<typeof pocSchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type CaseInput = z.infer<typeof caseSchema>;
export type CaseNoteInput = z.infer<typeof caseNoteSchema>;
export type SessionInput = z.infer<typeof sessionSchema>;
export type SessionLogInput = z.infer<typeof sessionLogSchema>;
export type ProviderInput = z.infer<typeof providerSchema>;
export type CriticalCaseInput = z.infer<typeof criticalCaseSchema>;
export type RiskAssessmentInput = z.infer<typeof riskAssessmentSchema>;
export type ServiceOrderInput = z.infer<typeof serviceOrderSchema>;
export type InviteUserInput = z.infer<typeof inviteUserSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type CallLogInput = z.infer<typeof callLogSchema>;
export type QuickRegisterInput = z.infer<typeof quickRegisterSchema>;
