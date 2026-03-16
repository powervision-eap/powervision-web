import api, { PaginatedResponse, UsersListParams, User } from '@/lib/api';

// Arbitrary cap for the provider-linking dropdown.
// Revisit if the number of provider-flagged users ever approaches this limit.
const PROVIDER_DROPDOWN_LIMIT = 100;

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

  /** Fetch users flagged as providers — for the provider-linking dropdown. */
  listProviderUsers: (signal?: AbortSignal) =>
    api.get<PaginatedResponse<User>>('/api/v1/users', {
      params: { isProvider: true, unlinked: true, limit: PROVIDER_DROPDOWN_LIMIT },
      signal,
    }),

  /** Fetch users flagged as HR Points of Contact who are not yet linked to any account POC.
   *  Used in the account creation form to avoid showing already-assigned HR POC users. */
  listHrPocUsers: (signal?: AbortSignal) =>
    api.get<PaginatedResponse<User>>('/api/v1/users', {
      params: { isHrPoc: true, unlinked: true, limit: PROVIDER_DROPDOWN_LIMIT },
      signal,
    }),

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
