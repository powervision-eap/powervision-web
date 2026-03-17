import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface ProblemCategory {
  id: string;
  name: string;
  code: string;
  description: string | null;
  categorySetId: string | null;
  parentCategoryId: string | null;
  type: string | null;
  sequence: number;
  isActive: boolean;
  categorySet?: { id: string; name: string; code: string } | null;
  createdAt: string;
  updatedAt: string;
}

export const problemCategoriesService = {
  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<ProblemCategory>>('/api/v1/problem-categories', { params, signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: ProblemCategory }>(`/api/v1/problem-categories/${id}`, { signal }),

  create: (data: Partial<ProblemCategory>) =>
    api.post<{ data: ProblemCategory }>('/api/v1/problem-categories', data),

  update: (id: string, data: Partial<ProblemCategory>) =>
    api.patch<{ data: ProblemCategory }>(`/api/v1/problem-categories/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/problem-categories/${id}`),
};
