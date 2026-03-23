import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface EmailTemplate {
  id: string;
  accountId: string | null;
  code: string; // unique template identifier e.g. 'welcome_email', 'otp_code'
  name: string;
  subject: string;
  bodyHtml: string; // HTML email body (was wrongly 'body')
  bodyText?: string; // plain-text fallback
  headerHtml?: string | null; // custom header override
  footerHtml?: string | null; // custom footer override (disclaimer, unsubscribe text)
  variables: string[] | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const emailTemplatesService = {
  list: (params?: PaginationParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<EmailTemplate>>('/api/v1/email-templates', { params, signal }),

  create: (data: Partial<EmailTemplate>) =>
    api.post<{ data: EmailTemplate }>('/api/v1/email-templates', data),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: EmailTemplate }>(`/api/v1/email-templates/${id}`, { signal }),

  update: (id: string, data: Partial<EmailTemplate>) =>
    api.patch<{ data: EmailTemplate }>(`/api/v1/email-templates/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/email-templates/${id}`),

  preview: (id: string, variables: Record<string, string> = {}) =>
    api.post<{ data: { html: string } }>(`/api/v1/email-templates/${id}/preview`, { variables }),
};
