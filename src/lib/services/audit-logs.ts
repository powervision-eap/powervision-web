import api, { PaginatedResponse } from '@/lib/api';

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  details: {
    oldValue: unknown;
    newValue: unknown;
  } | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface AuditLogParams {
  page?: number;
  limit?: number; // was pageSize
  actorId?: string; // was userId
  action?: string;
  entityType?: string; // was resourceType
  dateFrom?: string;
  dateTo?: string;
}

export const auditLogsService = {
  list: (params?: AuditLogParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<AuditLog>>('/api/v1/audit-logs', { params, signal }),
};
