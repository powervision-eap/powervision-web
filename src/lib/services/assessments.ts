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
  getTemplates: () => api.get<{ data: AssessmentTemplate[] }>('/api/v1/assessments/templates'),

  getTemplate: (id: string) =>
    api.get<{ data: AssessmentTemplate }>(`/api/v1/assessments/templates/${id}`),

  submit: (data: {
    templateId: string;
    employeeId: string;
    caseId?: string;
    answers: { questionId: string; answer: string | number }[];
  }) => api.post<{ data: AssessmentResult }>('/api/v1/assessments/submit', data),

  getResultsByEmployee: (employeeId: string) =>
    api.get<{ data: AssessmentResult[] }>(`/api/v1/assessments/results/${employeeId}`),

  getResultsByCase: (caseId: string) =>
    api.get<{ data: AssessmentResult[] }>(`/api/v1/assessments/results/case/${caseId}`),

  getConfig: (accountId: string) =>
    api.get<{ data: AssessmentConfig }>(`/api/v1/assessments/account/${accountId}/config`),

  updateConfig: (accountId: string, data: Partial<AssessmentConfig>) =>
    api.put<{ data: AssessmentConfig }>(`/api/v1/assessments/account/${accountId}/config`, data),
};
