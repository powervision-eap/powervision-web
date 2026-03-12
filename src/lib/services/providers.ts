import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Provider {
  id: string;
  userId: string;
  licenseNumber: string | null;
  specializations: string[] | null;
  specializationNotes: string | null;
  languages: string[];
  sessionModes: string[];
  location: string | null;
  bio: string | null;
  maxCaseload: number;
  activeCaseload: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  personnelId: string | null;
  team: string | null;
  activities: string[] | null;
  serviceTypes: string[] | null;
  startDate: string | null;
  endDate: string | null;
  providerStatus: string;
}

export const providersService = {
  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<Provider>>('/api/v1/providers', { params, signal }),

  create: (data: Partial<Provider>) => api.post<{ data: Provider }>('/api/v1/providers', data),

  getActive: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<Provider>>('/api/v1/providers/active', { params, signal }),

  getByUser: (userId: string, signal?: AbortSignal) =>
    api.get<{ data: Provider }>(`/api/v1/providers/user/${userId}`, { signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: Provider }>(`/api/v1/providers/${id}`, { signal }),

  update: (id: string, data: Partial<Provider>) =>
    api.patch<{ data: Provider }>(`/api/v1/providers/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/providers/${id}`),
};
