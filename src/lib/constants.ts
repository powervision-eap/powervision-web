/**
 * Application Constants
 * Centralized values used throughout the app
 */

// ===========================================
// APP METADATA
// ===========================================

export const APP_NAME = 'PowerVision CMS';
export const APP_DESCRIPTION = 'Employee Assistance Program Case Management System';
export const APP_VERSION = '2.0.0';

// ===========================================
// SESSION & SECURITY (HIPAA Compliant)
// ===========================================

/** Session timeout in minutes (HIPAA requirement: 15 min) */
export const SESSION_TIMEOUT_MINUTES = 15;

/** Session timeout in milliseconds */
export const SESSION_TIMEOUT_MS = SESSION_TIMEOUT_MINUTES * 60 * 1000;

/** Warning before session expires (5 minutes) */
export const SESSION_WARNING_MS = 5 * 60 * 1000;

/** Token refresh interval (10 minutes) */
export const TOKEN_REFRESH_INTERVAL_MS = 10 * 60 * 1000;

// ===========================================
// PAGINATION
// ===========================================

export const DEFAULT_PAGE_SIZE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
export const MAX_PAGE_SIZE = 100;

// ===========================================
// FILE UPLOADS
// ===========================================

/** Maximum file size in bytes (10MB) */
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Allowed file types for bulk upload */
export const ALLOWED_UPLOAD_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
] as const;

/** Allowed image types */
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
] as const;

// ===========================================
// CASE MANAGEMENT
// ===========================================

export const CASE_TYPES = [
  { value: 'individual', label: 'Individual Counseling' },
  { value: 'couples', label: 'Couples Counseling' },
  { value: 'family', label: 'Family Counseling' },
  { value: 'crisis', label: 'Crisis Intervention' },
  { value: 'manager_consultation', label: 'Manager Consultation' },
] as const;

export const CASE_PRIORITIES = [
  { value: 'low', label: 'Low', color: 'secondary' },
  { value: 'medium', label: 'Medium', color: 'info' },
  { value: 'high', label: 'High', color: 'warning' },
  { value: 'urgent', label: 'Urgent', color: 'danger' },
] as const;

export const CASE_STATUSES = [
  { value: 'open', label: 'Open', color: 'info' },
  { value: 'in_progress', label: 'In Progress', color: 'warning' },
  { value: 'pending_review', label: 'Pending Review', color: 'secondary' },
  { value: 'closed', label: 'Closed', color: 'success' },
  { value: 'cancelled', label: 'Cancelled', color: 'danger' },
] as const;

// ===========================================
// RISK LEVELS (Critical Cases)
// ===========================================

export const RISK_LEVELS = [
  { value: 'low', label: 'Low', color: 'success' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'high', label: 'High', color: 'danger' },
  { value: 'imminent', label: 'Imminent', color: 'danger' },
  { value: 'resolved', label: 'Resolved', color: 'secondary' },
] as const;

// ===========================================
// SESSION TYPES
// ===========================================

export const SESSION_TYPES = [
  { value: 'in_person', label: 'In Person' },
  { value: 'video', label: 'Video Call' },
  { value: 'phone', label: 'Phone Call' },
] as const;

export const SESSION_DURATIONS = [
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '60 minutes' },
  { value: 90, label: '90 minutes' },
] as const;

// ===========================================
// USER ROLES
// ===========================================

export const USER_ROLES = [
  { value: 'admin', label: 'Administrator', description: 'Full system access' },
  { value: 'manager', label: 'Manager', description: 'Team and case oversight' },
  { value: 'coordinator', label: 'Coordinator', description: 'Scheduling and intake' },
  { value: 'provider', label: 'Provider', description: 'Counseling services' },
  { value: 'hotline', label: 'Hotline', description: 'Call center operations' },
  { value: 'hr_poc', label: 'HR POC', description: 'Account representative' },
] as const;

// ===========================================
// CONTRACT TYPES
// ===========================================

export const CONTRACT_TYPES = [
  { value: 'per_capita', label: 'Per Capita' },
  { value: 'fee_for_service', label: 'Fee for Service' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'retainer', label: 'Retainer' },
] as const;

// ===========================================
// INDUSTRIES
// ===========================================

export const INDUSTRIES = [
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'technology', label: 'Technology' },
  { value: 'finance', label: 'Finance & Banking' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'retail', label: 'Retail' },
  { value: 'education', label: 'Education' },
  { value: 'government', label: 'Government' },
  { value: 'nonprofit', label: 'Non-Profit' },
  { value: 'hospitality', label: 'Hospitality' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'other', label: 'Other' },
] as const;

// ===========================================
// DATE FORMATS
// ===========================================

export const DATE_FORMAT = 'MMM d, yyyy';
export const DATE_TIME_FORMAT = 'MMM d, yyyy h:mm a';
export const TIME_FORMAT = 'h:mm a';
export const API_DATE_FORMAT = 'yyyy-MM-dd';

// ===========================================
// API ENDPOINTS (relative to BACKEND_API_URL)
// ===========================================

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    refresh: '/auth/refresh',
    me: '/auth/me',
    otpVerify: '/auth/otp/verify',
    otpResend: '/auth/otp/resend',
    forgotPassword: '/auth/password/forgot',
    resetPassword: '/auth/password/reset',
    changePassword: '/auth/password/change',
  },
  accounts: '/accounts',
  employees: '/employees',
  cases: '/cases',
  providers: '/providers',
  sessions: '/sessions',
  criticalCases: '/critical-cases',
  serviceOrders: '/service-orders',
  reports: '/reports',
  users: '/users',
  notifications: '/notifications',
} as const;

// ===========================================
// ERROR MESSAGES
// ===========================================

export const ERROR_MESSAGES = {
  generic: 'An unexpected error occurred. Please try again.',
  network: 'Unable to connect to the server. Please check your connection.',
  unauthorized: 'Your session has expired. Please log in again.',
  forbidden: 'You do not have permission to perform this action.',
  notFound: 'The requested resource was not found.',
  validation: 'Please check the form for errors.',
  serverError: 'Server error. Please try again later.',
} as const;
