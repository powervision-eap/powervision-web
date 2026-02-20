import api, { PaginatedResponse, PaginationParams, User } from '@/lib/api';

export const usersService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<User>>('/api/v1/users', { params }),

  create: (data: Partial<User> & { password?: string }) =>
    api.post<{ data: User }>('/api/v1/users', data),

  getById: (id: string) => api.get<{ data: User }>(`/api/v1/users/${id}`),

  update: (id: string, data: Partial<User>) =>
    api.patch<{ data: User }>(`/api/v1/users/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/users/${id}`),

  unlock: (id: string) => api.post<{ data: User }>(`/api/v1/users/${id}/unlock`),
};
