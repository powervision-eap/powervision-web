import api, { PaginatedResponse, PaginationParams } from '@/lib/api';

export interface RolePermission {
  id: string;
  roleId: string;
  module: string;
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export interface Role {
  id: string;
  name: string; // system key e.g. 'super_admin'
  displayName: string; // e.g. 'Super Admin'
  description: string | null;
  isSystem: boolean;
  isActive: boolean;
  permissions?: RolePermission[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRolePayload {
  name: string;
  displayName: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateRolePayload {
  displayName?: string;
  description?: string;
  isActive?: boolean;
}

export interface SetPermissionsPayload {
  permissions: Array<{
    module: string;
    canCreate: boolean;
    canRead: boolean;
    canUpdate: boolean;
    canDelete: boolean;
  }>;
}

export const rolesService = {
  list: (params?: PaginationParams) =>
    api.get<PaginatedResponse<Role>>('/api/v1/roles', { params }),

  getById: (id: string) => api.get<{ data: Role }>(`/api/v1/roles/${id}`),

  create: (data: CreateRolePayload) => api.post<{ data: Role }>('/api/v1/roles', data),

  update: (id: string, data: UpdateRolePayload) =>
    api.patch<{ data: Role }>(`/api/v1/roles/${id}`, data),

  remove: (id: string) => api.delete(`/api/v1/roles/${id}`),

  getPermissions: (roleId: string) =>
    api.get<{ data: RolePermission[] }>(`/api/v1/roles/${roleId}/permissions`),

  setPermissions: (roleId: string, data: SetPermissionsPayload) =>
    api.post<{ data: RolePermission[] }>(`/api/v1/roles/${roleId}/permissions`, data),
};
