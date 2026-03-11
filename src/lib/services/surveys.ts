import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Survey {
  id: string;
  sessionId: string;
  employeeId: string;
  rating: number;
  feedback: string | null;
  status: 'pending' | 'completed';
  completedAt: string | null;
  createdAt: string;
}

export interface SurveyResult {
  totalSurveys: number;
  completedSurveys: number;
  averageRating: number;
  ratingDistribution: { rating: number; count: number }[];
  byProvider: { providerId: string; providerName: string; avgRating: number; count: number }[];
}

export const surveysService = {
  create: (data: { sessionId: string; employeeId: string; rating: number; feedback?: string }) =>
    api.post<{ data: Survey }>('/api/v1/surveys', data),

  getPending: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<Survey>>('/api/v1/surveys/pending', { params, signal }),

  getResults: (
    params?: { accountId?: string; providerId?: string; period?: string },
    signal?: AbortSignal,
  ) => api.get<{ data: SurveyResult }>('/api/v1/surveys/results', { params, signal }),
};
