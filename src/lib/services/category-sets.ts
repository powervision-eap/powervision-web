import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface CategorySet {
  id: string;
  name: string;
  description: string | null;
  categories: Category[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  code: string;
  name: string;
  subcategories: { code: string; name: string }[];
}

export const categorySetsService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<CategorySet>>('/api/v1/category-sets', { params }),

  create: (data: Partial<CategorySet>) =>
    api.post<{ data: CategorySet }>('/api/v1/category-sets', data),

  getById: (id: string) =>
    api.get<{ data: CategorySet }>(`/api/v1/category-sets/${id}`),

  update: (id: string, data: Partial<CategorySet>) =>
    api.patch<{ data: CategorySet }>(`/api/v1/category-sets/${id}`, data),

  archive: (id: string) =>
    api.delete(`/api/v1/category-sets/${id}`),
};
