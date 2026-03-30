import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

/** Mirrors EMAIL_TEMPLATE_CATEGORIES constant on the backend entity. */
export type EmailTemplateCategory =
  | 'account'
  | 'otp'
  | 'password'
  | 'session'
  | 'contract'
  | 'license'
  | 'critical_case';

export interface EmailTemplate {
  id: string;
  accountId: string | null;
  /** Feature category this template belongs to (used for filtering). */
  category: EmailTemplateCategory;
  code: string; // unique template identifier e.g. 'welcome_email', 'otp_code'
  name: string;
  subject: string;
  bodyHtml: string; // HTML email body (was wrongly 'body')
  bodyText?: string; // plain-text fallback
  headerHtml?: string | null; // custom header override
  footerHtml?: string | null; // custom footer override (disclaimer, unsubscribe text)
  variables: string[] | null;
  isActive: boolean;
  /**
   * TipTap/Maily editor JSON (canonical design source when non-null).
   * NULL for legacy templates created via the raw HTML editor.
   * When present, @maily-to/render is used on the backend; bodyHtml is a fallback.
   */
  designJson: Record<string, unknown> | null;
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
