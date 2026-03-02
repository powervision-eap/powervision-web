// ===========================================
// USER & AUTH TYPES
// ===========================================

/**
 * PV system security role names — match the seed and PV Account Matrix.
 * String fallback keeps it open to custom roles created via the admin UI.
 */
export type UserRole =
  | 'Super_Admin'
  | 'InformationSystems_Admin'
  | 'SystemsMaintenance_Admin'
  | 'AccountManagement_Admin'
  | 'EAPCounseling_Manager'
  | 'EAPCounseling_Counselor'
  | 'EAPIntakeSupport_Manager'
  | 'EAPIntakeSupport_Staff'
  | 'AccountManagement_Manager'
  | 'AccountManagement_Staff'
  | 'TrainingServices_Manager'
  | 'TrainingServices_Staff'
  | 'Accounting_Manager'
  | 'Accounting_Staff'
  | 'Regular_User'
  | 'consultant' // DEPRECATED: Legacy role from pre-RBAC system, kept for backward compatibility with old JWTs
  | (string & Record<string, never>); // allow custom roles without losing autocomplete

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  /** UUID of the linked Role entity — used to load dynamic module permissions */
  roleId?: string | null;
  /** Not in the backend user entity yet; kept optional for future use */
  avatarUrl?: string | null;
  /** Not in the backend user entity; kept optional for future use */
  accountId?: string | null;
  /** Backend: users.is_active */
  isActive?: boolean;
  /** Backend: users.is_first_login */
  isFirstLogin?: boolean;
  /** Backend: users.mfa_enabled */
  mfaEnabled?: boolean;
  /** Backend: users.locked_until (ISO-8601 string when serialised) */
  lockedUntil?: string | null;
  /** Not tracked in backend user entity; kept optional for future use */
  lastLoginAt?: string;
  createdAt: string;
  /** Backend BaseEntity.updatedAt — optional since some list endpoints may omit it */
  updatedAt?: string;

  /**
   * @deprecated Never populated by the backend profile endpoint — the backend returns these
   * flags nested inside `roleEntity`, not at the top level of the user object.
   * Use `user.roleEntity?.adminAccess` / `cmsAccess` / `mobileAccess` instead.
   * Kept here only for backward-compatibility with old JWT payload shapes.
   */
  adminAccess?: boolean;
  /** @deprecated See adminAccess deprecation note above. Use `roleEntity?.cmsAccess`. */
  cmsAccess?: boolean;
  /** @deprecated See adminAccess deprecation note above. Use `roleEntity?.mobileAccess`. */
  mobileAccess?: boolean;

  // Full role entity data
  roleEntity?: {
    name: string;
    displayName: string;
    adminAccess: boolean;
    cmsAccess: boolean;
    mobileAccess: boolean;
    permissionsVersion: number;
  } | null;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

// ===========================================
// ACCOUNT TYPES
// ===========================================

export type AccountStatus = 'active' | 'inactive' | 'pending' | 'suspended';

export interface Account {
  id: string;
  name: string;
  companyCode: string;
  industry: string;
  logoUrl: string | null;
  secondaryLogoUrl: string | null;
  faviconUrl: string | null;
  brandColor: string | null;
  headcount: number;
  vatStatus: string | null;
  tin: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string;
  zipCode: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  inceptionDate: string | null;
  terminationDate: string | null;
  accountType: string | null;
  alias: string | null;
  primaryOffice: string | null;
  managerId: string | null;
  parentAccountId: string | null;
  billingAddress: string | null;
  billingCity: string | null;
  billingState: string | null;
  billingZipCode: string | null;
  billingCountry: string | null;
  billingSameAsMailing: boolean;
  infomercialsFormat: string | null;
}

export interface Contract {
  id: string;
  accountId: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  sessionLimit: number;
  sessionsUsed: number;
  status: string;
  programType: string | null;
  dependentsIncluded: boolean;
  postEmploymentDays: number;
  description: string | null;
  contractType: string | null;
  clientType: string | null;
  currency: string;
  rate: number | null;
  rateType: string | null;
  dataDestructionRequired: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface POC {
  id: string;
  accountId: string;
  code: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  designation: string | null;
  authorizations: string[] | null;
  isActive: boolean;
  jobTitle: string | null;
  contactLevel: string | null;
  address: string | null;
  department: string | null;
  createdAt: string;
  updatedAt: string;
}

// ===========================================
// EMPLOYEE TYPES
// ===========================================

export type EmployeeStatus = 'active' | 'inactive' | 'pending' | 'separated';

export interface Employee {
  id: string;
  accountId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  department?: string;
  status: EmployeeStatus;
  eligibleDate: string;
  createdAt: string;
  updatedAt: string;
}

// ===========================================
// CASE TYPES
// ===========================================

export type CaseStatus = 'open' | 'in_progress' | 'pending_review' | 'closed' | 'cancelled';
export type CasePriority = 'low' | 'medium' | 'high' | 'urgent';
export type CaseType = 'individual' | 'couples' | 'family' | 'crisis' | 'manager_consultation';

export interface Case {
  id: string;
  employeeId: string;
  providerId?: string;
  accountId: string;
  type: CaseType;
  status: CaseStatus;
  priority: CasePriority;
  presentingIssue: string;
  sessionsAuthorized: number;
  sessionsUsed: number;
  openedAt: string;
  closedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseNote {
  id: string;
  caseId: string;
  authorId: string;
  content: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

// ===========================================
// PROVIDER TYPES
// ===========================================

export type ProviderStatus = 'available' | 'busy' | 'offline' | 'on_leave';

export interface Provider {
  id: string;
  userId: string;
  name: string;
  credentials: string;
  specialty: string[];
  status: ProviderStatus;
  rating: number;
  caseLoad: number;
  maxCaseLoad: number;
  hourlyRate: number;
  createdAt: string;
  updatedAt: string;
}

// ===========================================
// SESSION TYPES
// ===========================================

export type SessionStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
export type SessionType = 'in_person' | 'video' | 'phone';

export interface Session {
  id: string;
  caseId: string;
  providerId: string;
  employeeId: string;
  type: SessionType;
  status: SessionStatus;
  scheduledAt: string;
  duration: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===========================================
// CRITICAL CASE TYPES
// ===========================================

export type RiskLevel = 'low' | 'medium' | 'high' | 'imminent';

export interface CriticalCase {
  id: string;
  caseId: string;
  riskLevel: RiskLevel;
  category: string;
  description: string;
  protectiveFactors?: string;
  actionsTaken: string;
  reportedBy: string;
  reportedAt: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RiskAssessment {
  id: string;
  criticalCaseId: string;
  assessorId: string;
  riskLevel: RiskLevel;
  notes: string;
  actions: string[];
  nextFollowUp?: string;
  createdAt: string;
}

// ===========================================
// SERVICE ORDER TYPES
// ===========================================

export type ServiceOrderStatus = 'pending' | 'processing' | 'scheduled' | 'completed' | 'cancelled';

export interface ServiceOrder {
  id: string;
  accountId: string;
  service: string;
  quantity: number;
  status: ServiceOrderStatus;
  priority: 'normal' | 'high' | 'urgent';
  requestedBy: string;
  requestedAt: string;
  scheduledDate?: string;
  completedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ===========================================
// HOTLINE TYPES
// ===========================================

export type CallStatus = 'in_progress' | 'completed' | 'transferred' | 'abandoned';

export interface HotlineCall {
  id: string;
  employeeId?: string;
  callerId: string;
  callerName: string;
  callerPhone: string;
  reason: string;
  status: CallStatus;
  duration: number;
  notes?: string;
  linkedCaseId?: string;
  handledBy: string;
  startedAt: string;
  endedAt?: string;
  createdAt: string;
}

// ===========================================
// REPORT TYPES
// ===========================================

export interface UtilizationReport {
  period: string;
  totalEligible: number;
  totalUtilized: number;
  utilizationRate: number;
  byService: { service: string; count: number; percentage: number }[];
  byMonth: { month: string; utilized: number; rate: number }[];
}

// ===========================================
// NOTIFICATION TYPES
// ===========================================

export type NotificationType =
  | 'critical'
  | 'case'
  | 'schedule'
  | 'service'
  | 'system'
  | 'employee'
  | 'report';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

// ===========================================
// API TYPES
// ===========================================

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// Note: PaginatedResponse and ApiError are canonical in @/lib/api.
// Do NOT redefine them here — import from '@/lib/api' directly.
