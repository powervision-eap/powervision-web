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
  // Original required fields (preserved for backward compat / tests)
  name: z.string().min(2, 'Account name must be at least 2 characters'),
  // SYNC: matches backend INDUSTRY const in account.entity.ts (powervision-backend)
  // If backend adds/removes values, update this enum to match.
  industry: z.preprocess(
    (v) => (v === '' ? undefined : v),
    z
      .enum([
        'technology',
        'healthcare',
        'finance',
        'manufacturing',
        'retail',
        'education',
        'government',
        'nonprofit',
        'other',
      ])
      .optional(),
  ),
  // Extended optional fields
  companyCode: z.string().optional(),
  accountType: z
    .enum(['government_agency', 'ngo', 'private_company'], {
      errorMap: () => ({ message: 'Please select an account type' }),
    })
    .optional(),
  primaryOffice: z.string().optional(),
  inceptionDate: z.string().min(1, 'Inception date is required'),
  terminationDate: z.string().optional(),
  tin: z.string().min(1, 'Tax ID / TIN is required'),
  vatStatus: z.enum(['vat_registered', 'non_vat', 'vat_exempt', 'zero_rated'], {
    errorMap: () => ({ message: 'VAT status is required' }),
  }),
  alias: z.string().optional(),
  parentAccountId: z.string().uuid().optional().or(z.literal('')),
  birExemptionCertRef: z.string().optional(),
  website: z.string().optional(),
  infomercialsFormat: z.string().optional(),
  address: z.string().min(1, 'Street address is required'),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().optional(),
  contactFirstName: z.string().min(1, 'First name is required'),
  contactLastName: z.string().min(1, 'Last name is required'),
  contactDesignation: z.string().min(1, 'Designation is required'),
  contactEmail: z.string().email('Please enter a valid email').min(1, 'Email is required'),
  contactPhone: z.string().min(1, 'Phone is required'),
  billingSameAsMailing: z.boolean().optional(),
  billingAddress: z.string().optional(),
  billingCity: z.string().optional(),
  billingState: z.string().optional(),
  billingZipCode: z.string().optional(),
  billingCountry: z.string().optional(),
});

// Contact fields are omitted because they are managed exclusively through the
// POC (Point of Contact) flow post-creation. If a new contact* field is added
// to accountSchema in the future, remember to also omit it here.
export const accountEditSchema = accountSchema.omit({
  contactFirstName: true,
  contactLastName: true,
  contactDesignation: true,
  contactEmail: true,
  contactPhone: true,
});

export const contractSchema = z.object({
  contractType: z.string().min(1, 'Please select a contract type'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  rate: z.coerce.number().min(0, 'Rate must be a positive number'),
  contractNumber: z.string().min(1, 'Contract number is required'),
  sessionLimit: z.coerce.number().min(0, 'Session limit must be non-negative'),
  contractedHeadcount: z.coerce.number().int().min(0, 'Contracted headcount must be ≥ 0'),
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
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  jobTitle: z.string().optional(),
  hireDate: z.string().optional(),
  workLocation: z.string().optional(),
  eligibilityStatus: z.string().optional(),
  coverageStart: z.string().optional(),
  sessions: z.coerce.number().optional(),
  planType: z.string().optional(),
  emergencyName: z.string().optional(),
  emergencyRelation: z.string().optional(),
  emergencyPhone: z.string().optional(),
  emergencyEmail: z.string().optional(),
});

export const bulkUploadSchema = z.object({
  file: z.instanceof(File).refine((file) => file.size > 0, 'Please select a file'),
  accountId: z.string().min(1, 'Please select an account'),
});

// ===========================================
// CASE VALIDATORS
// ===========================================

export const caseSchema = z.object({
  // Original required/validated fields (preserved for backward compat / tests)
  employeeId: z.string().min(1, 'Please select an employee'),
  type: z.enum(['individual', 'couples', 'family', 'crisis', 'manager_consultation']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent', 'critical']).optional().default('medium'),
  presentingIssue: z
    .string()
    .refine((v) => !v || v.length >= 10, 'Please provide more detail about the presenting issue')
    .optional(),
  sessionsAuthorized: z.coerce.number().min(1).max(20).optional(),
  // Extended optional fields
  accountId: z.string().optional(),
  categoryCode: z.string().optional(),
  summary: z.string().optional(),
  sessionLimit: z.coerce.number().min(1).optional(),
  referralSource: z.string().optional(),
  assignedProvider: z.string().optional(),
  preferredLanguage: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  sessionType: z.string().optional(),
  specialRequirements: z.string().optional(),
});

export const caseNoteSchema = z.object({
  content: z.string().min(10, 'Notes must be at least 10 characters'),
  isPrivate: z.boolean().optional(),
});

// ===========================================
// SESSION VALIDATORS
// ===========================================

export const sessionSchema = z.object({
  // Original required/validated fields (preserved for backward compat / tests)
  caseId: z.string().min(1, 'Case is required'),
  providerId: z.string().min(1, 'Provider is required'),
  type: z
    .enum(['in_person', 'video', 'phone', 'individual', 'couple', 'family', 'group'])
    .optional(),
  scheduledAt: z.string().min(1, 'Scheduled time is required'),
  duration: z.coerce.number().min(15).max(120),
  // Extended optional fields
  mode: z.string().optional(),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional(),
  notes: z.string().optional(),
});

export const sessionLogSchema = z.object({
  status: z.enum(['completed', 'cancelled', 'no_show']),
  notes: z.string().optional(),
  duration: z.coerce.number().min(1),
});

// ===========================================
// PROVIDER VALIDATORS
// ===========================================

export const providerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  credentials: z.string().min(1, 'Credentials are required'),
  specialty: z.array(z.string()).min(1, 'At least one specialty is required'),
  hourlyRate: z.coerce.number().min(0, 'Rate must be a positive number'),
  maxCaseLoad: z.coerce.number().min(1).max(100),
});

// ===========================================
// CRITICAL CASE VALIDATORS
// ===========================================

export const criticalCaseSchema = z.object({
  caseId: z.string().min(1, 'Case is required'),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(20, 'Please provide more detail'),
  protectiveFactors: z.string().optional(),
  actionsTaken: z.string().min(10, 'Please describe actions taken'),
});

export const riskAssessmentSchema = z.object({
  riskLevel: z.enum(['low', 'medium', 'high', 'critical', 'resolved']),
  notes: z.string().min(10, 'Screening notes are required'),
  actions: z.array(z.string()).optional(),
  nextFollowUp: z.string().optional(),
});

// ===========================================
// SERVICE ORDER VALIDATORS
// ===========================================

export const serviceOrderSchema = z.object({
  accountId: z.string().min(1, 'Please select an account'),
  service: z.string().min(1, 'Please select a service type'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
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
  // Original required fields (preserved for backward compat / tests)
  callerName: z.string().min(1, 'Caller name is required'),
  callerPhone: z.string().min(10, 'Please enter a valid phone number'),
  reason: z.string().min(1, 'Reason for call is required'),
  notes: z.string().optional(),
  employeeId: z.string().optional(),
  // Extended optional fields
  summary: z.string().optional(),
  callType: z
    .enum(['inquiry', 'crisis', 'follow_up', 'referral', 'complaint'])
    .optional()
    .default('inquiry'),
  riskLevel: z.enum(['none', 'low', 'medium', 'high', 'critical']).optional().default('none'),
});

export const quickRegisterSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  // phone is collected via local state and not sent to the API (backend DTO excludes it)
  accountId: z.string().min(1, 'Please select an account'),
  employeeId: z.string().optional(),
});

// ===========================================
// HEADCOUNT VALIDATORS
// ===========================================

export const headcountSchema = z.object({
  effectiveDate: z.string().min(1, 'Effective date is required'),
  headcount: z.coerce.number().int().min(0, 'Headcount must be ≥ 0'),
  separatedEmployees: z.coerce.number().int().min(0).optional().default(0),
  notes: z.string().optional(),
});

export const scopeEditSchema = z.object({
  mode: z.string().min(1, 'Mode is required'),
  sessionsIncluded: z.coerce.number().int().min(0, 'Must be ≥ 0'),
  ppuRate: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().min(0).nullable().optional(),
  ),
});

// scopeCreateSchema extends scopeEditSchema with the required serviceCodeId field.
// The edit schema intentionally omits serviceCodeId because it is immutable on update;
// the create schema requires it to supply it for new records.
export const scopeCreateSchema = scopeEditSchema.extend({
  serviceCodeId: z.string().uuid('Please select a service code'),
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
export type AccountEditInput = z.infer<typeof accountEditSchema>;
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

export type BulkUploadInput = z.infer<typeof bulkUploadSchema>;
export type HeadcountInput = z.infer<typeof headcountSchema>;
export type ScopeEditInput = z.infer<typeof scopeEditSchema>;
export type ScopeCreateInput = z.infer<typeof scopeCreateSchema>;
