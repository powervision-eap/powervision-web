import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface SourceTrigger {
  id: string;
  name: string;
  code: string;
  description: string | null;
  type: string | null;
  sequence: number;
  isActive: boolean;
  parentTriggerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const sourceTriggersService = {
  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<SourceTrigger>>('/api/v1/source-triggers', { params, signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: SourceTrigger }>(`/api/v1/source-triggers/${id}`, { signal }),

  create: (data: Partial<SourceTrigger>) =>
    api.post<{ data: SourceTrigger }>('/api/v1/source-triggers', data),

  update: (id: string, data: Partial<SourceTrigger>) =>
    api.patch<{ data: SourceTrigger }>(`/api/v1/source-triggers/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/source-triggers/${id}`),
};
