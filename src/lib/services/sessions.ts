import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Session {
  id: string;
  caseId: string;
  providerId: string | null;
  sessionNumber: number;
  type: 'individual' | 'couple' | 'family' | 'group';
  mode: 'face_to_face' | 'video' | 'phone' | 'chat';
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show' | 'unscheduled';
  scheduledDate: string | null;
  scheduledTime: string | null;
  duration: number | null;
  location: string | null;
  notes: string | null;
  attendanceStatus: 'present' | 'absent' | 'late' | 'cancelled' | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SessionLimit {
  caseId: string;
  sessionLimit: number;
  sessionsUsed: number;
  sessionsRemaining: number;
}

export interface ProviderSchedule {
  providerId: string;
  date: string;
  slots: {
    time: string;
    isAvailable: boolean;
    sessionId: string | null;
  }[];
}

export const sessionsService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Session>>('/api/v1/sessions', { params }),

  create: (data: Partial<Session>) => api.post<{ data: Session }>('/api/v1/sessions', data),

  getUnscheduled: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Session>>('/api/v1/sessions/unscheduled', { params }),

  getByCase: (caseId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<Session>>(`/api/v1/sessions/case/${caseId}`, { params }),

  getSessionLimit: (caseId: string) =>
    api.get<{ data: SessionLimit }>(`/api/v1/sessions/case/${caseId}/session-limit`),

  getByProvider: (providerId: string, params?: PaginationParams) =>
    api.get<PaginatedResponse<Session>>(`/api/v1/sessions/provider/${providerId}`, { params }),

  getProviderSchedule: (providerId: string, params?: { date?: string; week?: string }) =>
    api.get<{ data: ProviderSchedule }>(`/api/v1/sessions/provider/${providerId}/schedule`, {
      params,
    }),

  getById: (id: string) => api.get<{ data: Session }>(`/api/v1/sessions/${id}`),

  update: (id: string, data: Partial<Session>) =>
    api.patch<{ data: Session }>(`/api/v1/sessions/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/sessions/${id}`),

  complete: (id: string, data?: { notes?: string; duration?: number }) =>
    api.patch<{ data: Session }>(`/api/v1/sessions/${id}/complete`, data),

  updateAttendance: (id: string, data: { attendanceStatus: Session['attendanceStatus'] }) =>
    api.patch<{ data: Session }>(`/api/v1/sessions/${id}/attendance`, data),

  assign: (
    id: string,
    data: { providerId: string; scheduledDate: string; scheduledTime: string },
  ) => api.patch<{ data: Session }>(`/api/v1/sessions/${id}/assign`, data),
};
