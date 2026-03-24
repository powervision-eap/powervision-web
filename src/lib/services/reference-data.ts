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
  /** null = global item; uuid = account-scoped item */
  accountId: string | null;
  createdAt: string;
  updatedAt: string;
}

export const referenceDataService = {
  /**
   * Returns active reference items for a category.
   * When accountId is supplied, returns account-scoped + global items merged.
   * When omitted, returns all active items (admin UI / non-scoped dropdowns).
   */
  getByCategory: (
    category: string,
    accountId?: string,
    signal?: AbortSignal,
    options?: { includeInactive?: boolean },
  ) =>
    api.get<{ data: ReferenceItem[] }>(`/api/v1/reference-data/category/${category}`, {
      params: {
        ...(accountId ? { accountId } : {}),
        ...(options?.includeInactive ? { includeInactive: 'true' } : {}),
      },
      signal,
    }),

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
