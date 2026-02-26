import api, { PaginatedResponse, PaginationParams } from '@/lib/api';
import { EmployeeStatus } from '@/types';

export interface Employee {
  id: string;
  accountId: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  civilStatus: string | null;
  location: string | null;
  status: EmployeeStatus;
  approvalStatus: 'pending' | 'approved' | 'rejected';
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
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Employee>>('/api/v1/employees', { params }),

  create: (data: Partial<Employee>) => api.post<{ data: Employee }>('/api/v1/employees', data),

  getPending: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Employee>>('/api/v1/employees/pending', { params }),

  getByAccount: (accountId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<Employee>>(`/api/v1/employees/account/${accountId}`, { params }),

  getById: (id: string) => api.get<{ data: Employee }>(`/api/v1/employees/${id}`),

  update: (id: string, data: Partial<Employee>) =>
    api.patch<{ data: Employee }>(`/api/v1/employees/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/employees/${id}`),

  approve: (id: string) => api.patch<{ data: Employee }>(`/api/v1/employees/${id}/approve`),

  importEmployees: (file: File, accountId: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('accountId', accountId);
    return api.post<{ data: ImportJob }>('/api/v1/import/employees', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  getImportJobs: (params?: PaginationParams) =>
    api.get<PaginatedResponse<ImportJob>>('/api/v1/import/jobs', { params }),

  getImportJob: (id: string) => api.get<{ data: ImportJob }>(`/api/v1/import/jobs/${id}`),

  exportEmployees: (params?: { accountId?: string; format?: 'csv' | 'xlsx' }) =>
    api.get('/api/v1/export/employees', { params, responseType: 'blob' }),
};
