import api, { PaginatedResponse, PaginationParams } from '@/lib/api';
import { EmployeeStatus } from '@/types';

export interface EmployeeCountsByStatus {
  active: number;
  separated: number;
  inactive: number;
  pending: number;
  total: number;
}

export interface Employee {
  id: string;
  accountId: string;
  employeeCode: string;
  /** Auto-populated from the linked account on creation / account change. */
  companyCode: string | null;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  department: string | null;
  /** Backend entity field: position.  Frontend maps jobTitle → designation → position. */
  designation: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  civilStatus: string | null;
  /** Backend entity field: officeLocation.  Frontend maps workLocation → location → officeLocation. */
  location: string | null;
  hireDate: string | null;
  division: string | null;
  businessUnit: string | null;
  entity: string | null;
  separationDate: string | null;
  status: EmployeeStatus;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ImportJob {
  id: string;
  accountId: string;
  fileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  totalRows: number;
  processedRows: number;
  successRows: number;
  errorRows: number;
  errors: Record<string, string>[] | null;
  createdAt: string;
  completedAt: string | null;
}

export const employeesService = {
  list: (
    params?: PaginationParams & { accountId?: string; status?: string },
    signal?: AbortSignal,
  ) => api.get<PaginatedResponse<Employee>>('/api/v1/employees', { params, signal }),

  create: (data: Partial<Employee>) => api.post<{ data: Employee }>('/api/v1/employees', data),

  getByAccount: (accountId: string, params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<Employee>>(`/api/v1/employees/account/${accountId}`, {
      params,
      signal,
    }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: Employee }>(`/api/v1/employees/${id}`, { signal }),

  update: (id: string, data: Partial<Employee>) =>
    api.patch<{ data: Employee }>(`/api/v1/employees/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/employees/${id}`),

  importEmployees: (file: File, accountId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('accountId', accountId);
    return api.post<{ data: ImportJob }>('/api/v1/import/employees', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getImportJobs: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<ImportJob>>('/api/v1/import/jobs', { params, signal }),

  getImportJob: (id: string, signal?: AbortSignal) =>
    api.get<{ data: ImportJob }>(`/api/v1/import/jobs/${id}`, { signal }),

  getCountsByAccount: (accountId: string, signal?: AbortSignal) =>
    api.get<{ data: EmployeeCountsByStatus }>(`/api/v1/employees/account/${accountId}/counts`, {
      signal,
    }),

  exportEmployees: (
    params?: { accountId?: string; status?: string; format?: 'csv' | 'xlsx' },
    signal?: AbortSignal,
  ) => api.get('/api/v1/export/employees', { params, responseType: 'blob', signal }),

  sendCredentials: (id: string) =>
    api.post<{ data: { queued: boolean } }>(`/api/v1/employees/${id}/send-credentials`),
};
