import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface ReferenceItem {
  id: string;
  category: string;
  value: string;
  label: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  isSystem: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export const referenceDataService = {
  getByCategory: (category: string, signal?: AbortSignal) =>
    api.get<{ data: ReferenceItem[] }>(`/api/v1/reference-data/category/${category}`, { signal }),

  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<ReferenceItem>>('/api/v1/reference-data', { params, signal }),

  create: (data: Partial<ReferenceItem>) =>
    api.post<{ data: ReferenceItem }>('/api/v1/reference-data', data),

  update: (id: string, data: Partial<ReferenceItem>) =>
    api.patch<{ data: ReferenceItem }>(`/api/v1/reference-data/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/reference-data/${id}`),

  reorder: (items: { id: string; sortOrder: number }[]) =>
    api.patch('/api/v1/reference-data/reorder', { items }),
};
