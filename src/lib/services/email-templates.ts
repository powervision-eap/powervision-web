import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: string;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const emailTemplatesService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<EmailTemplate>>('/api/v1/email-templates', { params }),

  create: (data: Partial<EmailTemplate>) =>
    api.post<{ data: EmailTemplate }>('/api/v1/email-templates', data),

  getById: (id: string) =>
    api.get<{ data: EmailTemplate }>(`/api/v1/email-templates/${id}`),

  update: (id: string, data: Partial<EmailTemplate>) =>
    api.patch<{ data: EmailTemplate }>(`/api/v1/email-templates/${id}`, data),

  archive: (id: string) =>
    api.delete(`/api/v1/email-templates/${id}`),
};
