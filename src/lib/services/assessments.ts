import api from '@/lib/api';

export interface AssessmentTemplate {
  id: string;
  name: string;
  description: string | null;
  type: string;
  questions: AssessmentQuestion[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentQuestion {
  id: string;
  text: string;
  type: 'scale' | 'multiple_choice' | 'text' | 'yes_no';
  options: string[] | null;
  required: boolean;
  order: number;
}

export interface AssessmentResult {
  id: string;
  templateId: string;
  employeeId: string;
  caseId: string | null;
  score: number | null;
  riskLevel: string | null;
  answers: { questionId: string; answer: string | number }[];
  completedAt: string;
  createdAt: string;
}

export interface AssessmentConfig {
  accountId: string;
  enabledTemplates: string[];
  autoAssign: boolean;
  frequency: string | null;
  updatedAt: string;
}

export const assessmentsService = {
  getTemplates: (signal?: AbortSignal) =>
    api.get<{ data: AssessmentTemplate[] }>('/api/v1/assessments/templates', { signal }),

  getTemplate: (id: string, signal?: AbortSignal) =>
    api.get<{ data: AssessmentTemplate }>(`/api/v1/assessments/templates/${id}`, { signal }),

  submit: (data: {
    templateId: string;
    employeeId: string;
    caseId?: string;
    answers: { questionId: string; answer: string | number }[];
  }) => api.post<{ data: AssessmentResult }>('/api/v1/assessments/submit', data),

  getResultsByEmployee: (employeeId: string, signal?: AbortSignal) =>
    api.get<{ data: AssessmentResult[] }>(`/api/v1/assessments/results/${employeeId}`, { signal }),

  getResultsByCase: (caseId: string, signal?: AbortSignal) =>
    api.get<{ data: AssessmentResult[] }>(`/api/v1/assessments/results/case/${caseId}`, { signal }),

  getConfig: (accountId: string, signal?: AbortSignal) =>
    api.get<{ data: AssessmentConfig }>(`/api/v1/assessments/account/${accountId}/config`, {
      signal,
    }),

  updateConfig: (accountId: string, data: Partial<AssessmentConfig>) =>
    api.put<{ data: AssessmentConfig }>(`/api/v1/assessments/account/${accountId}/config`, data),
};
