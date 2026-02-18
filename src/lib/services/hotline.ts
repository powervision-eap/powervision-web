import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface HotlineLog {
  id: string;
  callerName: string;
  callerPhone: string;
  callerEmail: string | null;
  employeeId: string | null;
  accountId: string | null;
  caseId: string | null;
  callType: 'inquiry' | 'crisis' | 'follow_up' | 'referral' | 'complaint';
  riskLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  notes: string | null;
  status: 'open' | 'resolved' | 'escalated' | 'pending';
  callDuration: number | null;
  loggedById: string;
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeLookupResult {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  accountId: string;
  accountName: string;
}

export const hotlineService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<HotlineLog>>('/api/v1/hotline', { params }),

  create: (data: Partial<HotlineLog>) => api.post<{ data: HotlineLog }>('/api/v1/hotline', data),

  lookupEmployee: (params: { search: string; accountId?: string }) =>
    api.get<{ data: EmployeeLookupResult[] }>('/api/v1/hotline/lookup-employee', { params }),

  getLateLogs: (params?: PaginationParams) =>
    api.get<PaginatedResponse<HotlineLog>>('/api/v1/hotline/late-logs', { params }),

  getCallHistory: (employeeId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<HotlineLog>>(`/api/v1/hotline/call-history/${employeeId}`, {
      params,
    }),

  getByAccount: (accountId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<HotlineLog>>(`/api/v1/hotline/account/${accountId}`, { params }),

  getById: (id: string) => api.get<{ data: HotlineLog }>(`/api/v1/hotline/${id}`),

  update: (id: string, data: Partial<HotlineLog>) =>
    api.patch<{ data: HotlineLog }>(`/api/v1/hotline/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/hotline/${id}`),

  quickRegister: (
    id: string,
    data: { firstName: string; lastName: string; email: string; accountId: string },
  ) => api.post<{ data: { employeeId: string } }>(`/api/v1/hotline/${id}/quick-register`, data),

  linkCase: (id: string, data: { caseId: string }) =>
    api.post<{ data: HotlineLog }>(`/api/v1/hotline/${id}/link-case`, data),

  bookSession: (
    id: string,
    data: { providerId: string; scheduledDate: string; scheduledTime: string; mode: string },
  ) => api.post<{ data: { sessionId: string } }>(`/api/v1/hotline/${id}/book-session`, data),
};
