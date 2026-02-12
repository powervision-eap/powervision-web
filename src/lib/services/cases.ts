import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Case {
  id: string;
  caseNumber: string;
  employeeId: string;
  accountId: string;
  categorySetId: string | null;
  categoryCode: string | null;
  subcategoryCode: string | null;
  status: 'open' | 'in_progress' | 'closed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  description: string | null;
  assignedProviderId: string | null;
  sessionsUsed: number;
  sessionLimit: number;
  openedAt: string;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CaseNote {
  id: string;
  caseId: string;
  authorId: string;
  content: string;
  isConfidential: boolean;
  createdAt: string;
  updatedAt: string;
}

export const casesService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Case>>('/api/v1/cases', { params }),

  create: (data: Partial<Case>) =>
    api.post<{ data: Case }>('/api/v1/cases', data),

  getByAccount: (accountId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<Case>>(`/api/v1/cases/account/${accountId}`, { params }),

  getByEmployee: (employeeId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<Case>>(`/api/v1/cases/employee/${employeeId}`, { params }),

  getById: (id: string) =>
    api.get<{ data: Case }>(`/api/v1/cases/${id}`),

  update: (id: string, data: Partial<Case>) =>
    api.patch<{ data: Case }>(`/api/v1/cases/${id}`, data),

  archive: (id: string) =>
    api.delete(`/api/v1/cases/${id}`),

  getNotes: (caseId: string) =>
    api.get<{ data: CaseNote[] }>(`/api/v1/cases/${caseId}/notes`),

  createNote: (caseId: string, data: Partial<CaseNote>) =>
    api.post<{ data: CaseNote }>(`/api/v1/cases/${caseId}/notes`, data),

  updateNote: (caseId: string, noteId: string, data: Partial<CaseNote>) =>
    api.patch<{ data: CaseNote }>(`/api/v1/cases/${caseId}/notes/${noteId}`, data),
};
