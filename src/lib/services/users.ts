import api, { PaginatedResponse, UsersListParams, User } from '@/lib/api';

export const usersService = {
  list: (params?: UsersListParams, signal?: AbortSignal) =>
    api.get<PaginatedResponse<User>>('/api/v1/users', { params, signal }),

  create: (data: Partial<User> & { password?: string }) =>
    api.post<{ data: User }>('/api/v1/users', data),

  getById: (id: string, signal?: AbortSignal) =>
    api.get<{ data: User }>(`/api/v1/users/${id}`, { signal }),

  update: (id: string, data: Partial<User>) =>
    api.patch<{ data: User }>(`/api/v1/users/${id}`, data),

  archive: (id: string) => api.delete(`/api/v1/users/${id}`),

  unlock: (id: string) => api.post<{ data: User }>(`/api/v1/users/${id}/unlock`),

  uploadProfilePhoto: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    // Content-Type must be undefined so Axios/browser sets multipart/form-data
    // with the correct boundary string automatically. Setting it manually
    // (without the boundary) causes the server to reject the request.
    return api.post<{ data: { avatarUrl: string } }>('/api/v1/auth/profile/photo', formData, {
      headers: { 'Content-Type': undefined },
    });
  },

  removeProfilePhoto: () => api.delete<{ data: { message: string } }>('/api/v1/auth/profile/photo'),
};
