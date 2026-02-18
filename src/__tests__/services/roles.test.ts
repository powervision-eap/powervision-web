import { rolesService } from '@/lib/services/roles';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('rolesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/roles with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await rolesService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles', { params: { page: 1, limit: 10 } });
  });

  it('list calls GET /api/v1/roles without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await rolesService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles', { params: undefined });
  });

  it('getById calls GET /api/v1/roles/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await rolesService.getById('role-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles/role-123');
  });

  it('create calls POST /api/v1/roles', async () => {
    const payload = {
      name: 'Manager',
      description: 'Manager role with limited permissions',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await rolesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/roles', payload);
  });

  it('update calls PATCH /api/v1/roles/:id', async () => {
    const payload = {
      name: 'Senior Manager',
      description: 'Senior manager with additional permissions',
    };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await rolesService.update('role-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/roles/role-123', payload);
  });

  it('archive calls DELETE /api/v1/roles/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await rolesService.archive('role-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/roles/role-123');
  });

  it('getPermissions calls GET /api/v1/roles/:roleId/permissions', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await rolesService.getPermissions('role-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/roles/role-123/permissions');
  });

  it('setPermissions calls POST /api/v1/roles/:roleId/permissions', async () => {
    const payload = {
      permissions: [
        { resource: 'accounts', action: 'read' as const },
        { resource: 'accounts', action: 'create' as const },
      ],
    };
    mockApi.post.mockResolvedValue({ data: { data: [] } });
    await rolesService.setPermissions('role-123', payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/roles/role-123/permissions', payload);
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(rolesService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
