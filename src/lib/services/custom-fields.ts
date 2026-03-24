import api from '@/lib/api';

export interface CustomFieldDefinition {
  id: string;
  accountId: string | null;
  formTarget: string;
  fieldKey: string;
  label: string;
  fieldType: 'text' | 'select';
  isActive: boolean;
  isSystem: boolean;
  sortOrder: number;
  mappedColumn: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FieldUsageCounts {
  fields: Record<string, number>;
  options: Record<string, number>;
}

export const customFieldsService = {
  getByAccount: (
    accountId: string,
    formTarget = 'employee',
    options?: { includeInactive?: boolean },
    signal?: AbortSignal,
  ) =>
    api.get<CustomFieldDefinition[]>('/api/v1/custom-fields', {
      params: {
        accountId,
        formTarget,
        ...(options?.includeInactive ? { includeInactive: 'true' } : {}),
      },
      signal,
    }),

  create: (data: {
    accountId: string;
    label: string;
    fieldType: 'text' | 'select';
    formTarget?: string;
    sortOrder?: number;
  }) => api.post<CustomFieldDefinition>('/api/v1/custom-fields', data),

  update: (
    id: string,
    data: Partial<{ label: string; isActive: boolean; fieldType: string; sortOrder: number }>,
  ) => api.patch<CustomFieldDefinition>(`/api/v1/custom-fields/${id}`, data),

  remove: (id: string) => api.delete(`/api/v1/custom-fields/${id}`),

  getUsage: (accountId: string, formTarget = 'employee', signal?: AbortSignal) =>
    api.get<FieldUsageCounts>('/api/v1/custom-fields/usage', {
      params: { accountId, formTarget },
      signal,
    }),
};
