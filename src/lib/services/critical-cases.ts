import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface CriticalCase {
  id: string;
  caseId: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskType: string;
  assessmentNotes: string | null;
  actionTaken: string | null;
  assessedBy: string;
  status: string;
  notifiedAt: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  resolutionNotes: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface RiskFactor {
  id: string;
  criticalCaseId: string;
  factor: string;
  severity: 'low' | 'medium' | 'high';
  notes: string | null;
  createdAt: string;
}

export interface SafetyPlan {
  id: string;
  criticalCaseId: string;
  warningSignals: string[];
  copingStrategies: string[];
  supportContacts: { name: string; phone: string; relationship: string }[];
  professionalContacts: { name: string; phone: string; role: string }[];
  environmentSafety: string[];
  reasonsForLiving: string[];
  createdById: string;
  createdAt: string;
  updatedAt: string;
}

export interface CriticalCaseDashboard {
  totalOpen: number;
  totalUnderReview: number;
  totalResolved: number;
  byRiskLevel: { riskLevel: string; count: number }[];
  recentCases: CriticalCase[];
}

export const criticalCasesService = {
  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<CriticalCase>>('/api/v1/critical-cases', { params, signal }),

  create: (data: Partial<CriticalCase>) =>
    api.post<{ data: CriticalCase }>('/api/v1/critical-cases', data),

  getDashboard: (signal?: AbortSignal) =>
    api.get<{ data: CriticalCaseDashboard }>('/api/v1/critical-cases/dashboard', { signal }),

  getByRiskLevel: (riskLevel: string, params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<CriticalCase>>(`/api/v1/critical-cases/risk/${riskLevel}`, {
      params,
      signal,
    }),

  getByCase: (caseId: string, signal?: AbortSignal) =>
    api.get<{ data: CriticalCase }>(`/api/v1/critical-cases/case/${caseId}`, { signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: CriticalCase }>(`/api/v1/critical-cases/${id}`, { signal }),

  update: (id: string, data: Partial<CriticalCase>) =>
    api.patch<{ data: CriticalCase }>(`/api/v1/critical-cases/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/critical-cases/${id}`),

  getRiskFactors: (id: string, signal?: AbortSignal) =>
    api.get<{ data: RiskFactor[] }>(`/api/v1/critical-cases/${id}/risk-factors`, { signal }),

  createRiskFactor: (id: string, data: Partial<RiskFactor>) =>
    api.post<{ data: RiskFactor }>(`/api/v1/critical-cases/${id}/risk-factors`, data),

  getSafetyPlan: (id: string, signal?: AbortSignal) =>
    api.get<{ data: SafetyPlan }>(`/api/v1/critical-cases/${id}/safety-plan`, { signal }),

  createSafetyPlan: (id: string, data: Partial<SafetyPlan>) =>
    api.post<{ data: SafetyPlan }>(`/api/v1/critical-cases/${id}/safety-plan`, data),

  notify: (id: string, data: { recipientIds: string[]; message: string }) =>
    api.post<{ data: { notified: number } }>(`/api/v1/critical-cases/${id}/notify`, data),

  review: (id: string, data: { resolutionNotes?: string }) =>
    api.patch<{ data: CriticalCase }>(`/api/v1/critical-cases/${id}/review`, data),

  resolve: (id: string, data: { resolution: string }) =>
    api.patch<{ data: CriticalCase }>(`/api/v1/critical-cases/${id}/resolve`, data),
};
