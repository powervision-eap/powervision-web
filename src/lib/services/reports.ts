import api from '@/lib/api';

export interface DashboardReport {
  totalAccounts: number;
  totalEmployees: number;
  totalCases: number;
  totalSessions: number;
  activeCases: number;
  criticalCases: number;
  utilizationRate: number;
  casesByStatus: { status: string; count: number }[];
  sessionsByMonth: { month: string; count: number }[];
  topAccounts: { accountId: string; accountName: string; caseCount: number }[];
}

export interface UtilizationReport {
  accountId: string;
  accountName: string;
  headcount: number;
  sessionLimit: number;
  sessionsUsed: number;
  utilizationRate: number;
  activeCases: number;
}

export interface UtilizationDetailed {
  accountId: string;
  accountName: string;
  byProgramType: { programType: string; sessionsUsed: number; sessionLimit: number }[];
  byMonth: { month: string; sessionsUsed: number }[];
  byProvider: { providerId: string; providerName: string; sessionsCompleted: number }[];
}

export interface AccountReport {
  id: string;
  name: string;
  headcount: number;
  activeCases: number;
  sessionsUsed: number;
  utilizationRate: number;
  contractEndDate: string;
}

/**
 * Shape returned by GET /api/v1/reports/accounts/listing
 * Matches the backend getAccountsListing() response exactly.
 */
export interface AccountsListingItem {
  id: string;
  name: string;
  headcount: number;
  employeeCount: number;
  caseCount: number;
  activeContract: {
    contractNumber: string;
    endDate: string;
    sessionLimit: number;
    sessionsUsed: number;
  } | null;
}

export interface HrDashboard {
  accountId: string;
  totalEmployees: number;
  activeCases: number;
  utilizationRate: number;
  sessionsByMonth: { month: string; count: number }[];
  casesByCategory: { category: string; count: number }[];
}

export interface EngagementReport {
  totalCalls: number;
  totalSessions: number;
  avgSessionsPerCase: number;
  satisfactionScore: number;
  byMonth: { month: string; calls: number; sessions: number }[];
}

export interface UserSummaryReport {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
}

export interface AccountSummaryReport {
  id: string;
  name: string;
  headcount: number;
  isActive: boolean;
  companyCode: string | null;
}

export const reportsService = {
  getDashboard: () => api.get<{ data: DashboardReport }>('/api/v1/reports/dashboard'),

  getUtilization: (params?: { accountId?: string; period?: string }) =>
    api.get<{ data: UtilizationReport[] }>('/api/v1/reports/utilization', { params }),

  getUtilizationDetailed: (params?: { accountId?: string; period?: string }) =>
    api.get<{ data: UtilizationDetailed }>('/api/v1/reports/utilization/detailed', { params }),

  getAccountsListing: (params?: { search?: string; sortBy?: string; order?: 'asc' | 'desc' }) =>
    api.get<{ data: AccountsListingItem[] }>('/api/v1/reports/accounts/listing', { params }),

  getAccountReport: (accountId: string, params?: { period?: string }) =>
    api.get<{ data: AccountReport }>(`/api/v1/reports/account/${accountId}`, { params }),

  getHrDashboard: (accountId: string, params?: { period?: string }) =>
    api.get<{ data: HrDashboard }>(`/api/v1/reports/hr-dashboard/${accountId}`, { params }),

  getEngagement: (params?: { period?: string; accountId?: string }) =>
    api.get<{ data: EngagementReport }>('/api/v1/reports/engagement', { params }),

  exportReport: (data: {
    type: string;
    format: 'csv' | 'xlsx' | 'pdf';
    filters?: Record<string, string>;
  }) => api.post<{ data: { jobId: string } }>('/api/v1/reports/export', data),

  getUserSummary: () => api.get<{ data: UserSummaryReport }>('/api/v1/reports/user-summary'),

  getAccountSummary: (params?: { search?: string; status?: string }) =>
    api.get<{ data: AccountSummaryReport[] }>('/api/v1/reports/account-summary', { params }),
};
