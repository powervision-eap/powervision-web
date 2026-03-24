import api, { PaginatedResponse, PaginationParams, ProvidersListParams } from '@/lib/api';

export interface ProviderAvailability {
  id: string;
  providerId: string;
  dayOfWeek: number | null;
  startTime: string;
  endTime: string;
  isRecurring: boolean;
  specificDate: string | null;
  isBlocked: boolean;
  reason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceAssignment {
  id: string;
  providerId: string;
  accountId: string;
  serviceCodeId: string | null;
  isPrimary: boolean;
  startDate: string;
  endDate: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Provider {
  id: string;
  userId: string;
  licenseNumber: string | null;
  specializations: string[] | null;
  specializationNotes: string | null;
  licenseTypeValue?: string | null;
  licenses?: { licenseNumber?: string; licenseType?: string; licenseExpiration?: string }[] | null;
  providerTypeValue?: string | null;
  languages?: string[] | null;
  dialects?: string[] | null;
  sessionModes?: string[];
  location?: string | null;
  bio: string | null;
  maxCaseload: number;
  activeCaseload?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string | null;
  phone: string | null;
  workPhone: string | null;
  personnelId: string | null;
  team: string | null;
  activities: string[] | null;
  serviceTypes: string[] | null;
  startDate: string | null;
  endDate: string | null;
  providerStatus: string;
  educations:
    | { degree?: string; institution?: string; fieldOfStudy?: string; yearGraduated?: string }[]
    | null;
  certifications:
    | {
        certificationName?: string;
        issuingOrganization?: string;
        certificationNumber?: string;
        issueDate?: string;
        expiryDate?: string;
      }[]
    | null;
}

export interface OutlookEvent {
  subject: string;
  start: { dateTime: string; timeZone: string };
  end: { dateTime: string; timeZone: string };
  isOnlineMeeting: boolean;
  showAs: string;
  categories: string[];
}

export interface ProviderSuggestion {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  licenseNumber: string | null;
  specializations: string[] | null;
}

export const providersService = {
  list: (params?: ProvidersListParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<Provider>>('/api/v1/providers', { params, signal }),

  /** Autocomplete suggestions — max 8 active providers matching the query. */
  suggest: (q: string, signal?: AbortSignal) =>
    api.get<ProviderSuggestion[]>('/api/v1/providers/suggest', { params: { q }, signal }),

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

  // Availability
  getAvailabilities: (providerId: string, signal?: AbortSignal) =>
    api.get<{ data: ProviderAvailability[] }>(`/api/v1/providers/${providerId}/availabilities`, {
      signal,
    }),

  createAvailability: (providerId: string, data: Partial<ProviderAvailability>) =>
    api.post<{ data: ProviderAvailability }>(
      `/api/v1/providers/${providerId}/availabilities`,
      data,
    ),

  updateAvailability: (id: string, data: Partial<ProviderAvailability>) =>
    api.patch<{ data: ProviderAvailability }>(`/api/v1/providers/availabilities/${id}`, data),

  deleteAvailability: (id: string) => api.delete(`/api/v1/providers/availabilities/${id}`),

  // Service Assignments
  getServiceAssignments: (providerId: string, signal?: AbortSignal) =>
    api.get<{ data: ServiceAssignment[] }>(`/api/v1/providers/${providerId}/service-assignments`, {
      signal,
    }),

  createServiceAssignment: (data: Partial<ServiceAssignment>) =>
    api.post<{ data: ServiceAssignment }>('/api/v1/providers/service-assignments', data),

  deleteServiceAssignment: (id: string) =>
    api.delete(`/api/v1/providers/service-assignments/${id}`),

  getCalendar: (
    providerId: string,
    params?: { start?: string; end?: string },
    signal?: AbortSignal,
  ) =>
    api.get<{ data: OutlookEvent[] }>(`/api/v1/providers/${providerId}/calendar`, {
      params,
      signal,
    }),
};
