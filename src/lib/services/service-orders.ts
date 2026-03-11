import api, { PaginatedResponse } from '@/lib/api';

export interface ServiceOrder {
  id: string;
  accountId: string;
  serviceCodeId: string;
  orderNumber: string;
  description: string | null;
  scheduledDate: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServiceOrderDto {
  accountId: string;
  serviceCodeId: string;
  description?: string;
  scheduledDate?: string;
  assignedTo?: string;
}

export interface UpdateServiceOrderDto {
  description?: string;
  scheduledDate?: string;
  status?: ServiceOrder['status'];
  assignedTo?: string;
}

export interface ServiceOrdersListParams {
  page?: number;
  limit?: number;
  accountId?: string;
  status?: string;
}

// NOTE(sprint-2): Backend ServiceOrder module/controller not yet implemented.
// This client is ready and will work automatically when the backend lands.
export const serviceOrdersService = {
  list: (params?: ServiceOrdersListParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<ServiceOrder>>('/api/v1/service-orders', { params, signal }),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: ServiceOrder }>(`/api/v1/service-orders/${id}`, { signal }),

  create: (data: CreateServiceOrderDto) =>
    api.post<{ data: ServiceOrder }>('/api/v1/service-orders', data),

  update: (id: string, data: UpdateServiceOrderDto) =>
    api.patch<{ data: ServiceOrder }>(`/api/v1/service-orders/${id}`, data),

  remove: (id: string) => api.delete(`/api/v1/service-orders/${id}`),
};
