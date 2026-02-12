import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface Role {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  roleId: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
  createdAt: string;
}

export const rolesService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Role>>('/api/v1/roles', { params }),

  create: (data: Partial<Role>) =>
    api.post<{ data: Role }>('/api/v1/roles', data),

  getById: (id: string) =>
    api.get<{ data: Role }>(`/api/v1/roles/${id}`),

  update: (id: string, data: Partial<Role>) =>
    api.patch<{ data: Role }>(`/api/v1/roles/${id}`, data),

  archive: (id: string) =>
    api.delete(`/api/v1/roles/${id}`),

  getPermissions: (roleId: string) =>
    api.get<{ data: Permission[] }>(`/api/v1/roles/${roleId}/permissions`),

  setPermissions: (roleId: string, data: { permissions: Partial<Permission>[] }) =>
    api.post<{ data: Permission[] }>(`/api/v1/roles/${roleId}/permissions`, data),
};
