import api, { PaginatedResponse } from '@/lib/api';

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface AuditLogParams {
  page?: number;
  pageSize?: number;
  userId?: string;
  action?: string;
  resourceType?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const auditLogsService = {
  list: (params?: AuditLogParams) =>
    api.get<PaginatedResponse<AuditLog>>('/api/v1/audit-logs', { params }),
};
