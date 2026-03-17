import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface ServiceCode {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category: string;
  requestProcessorEmail: string | null;
  isBillable: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceCodesListParams extends PaginationParams {
  /** Free-text search against name and code */
  search?: string;
  /** Comma-separated category values, e.g. `individual,organizational` */
  categories?: string;
}

export const serviceCodesService = {
  list: (params?: ServiceCodesListParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<ServiceCode>>('/api/v1/service-codes', { params, signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: ServiceCode }>(`/api/v1/service-codes/${id}`, { signal }),

  create: (data: Partial<ServiceCode>) =>
    api.post<{ data: ServiceCode }>('/api/v1/service-codes', data),

  update: (id: string, data: Partial<ServiceCode>) =>
    api.patch<{ data: ServiceCode }>(`/api/v1/service-codes/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/service-codes/${id}`),
};
