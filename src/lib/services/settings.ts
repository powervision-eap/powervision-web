import api from '@/lib/api';

export interface SessionTimeoutConfig {
  adminTimeoutMinutes: number;
  defaultTimeoutMinutes: number;
}

export const settingsService = {
  getSessionTimeout: (signal?: AbortSignal) =>
    api.get<{ data: SessionTimeoutConfig }>('/api/v1/settings/session-timeout', { signal }),

  updateSessionTimeout: (data: { adminTimeoutMinutes: number; defaultTimeoutMinutes: number }) =>
    api.patch<{ data: SessionTimeoutConfig }>('/api/v1/settings/session-timeout', data),
};
