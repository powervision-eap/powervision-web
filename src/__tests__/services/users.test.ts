import { usersService } from '@/lib/services/users';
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

describe('usersService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/users with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await usersService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/users', { params: { page: 1, limit: 10 } });
  });

  it('create calls POST /api/v1/users', async () => {
    const payload = {
      email: 'new@test.com',
      firstName: 'New',
      lastName: 'User',
      role: 'Super_Admin' as const,
      password: 'SecureP@ss1',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await usersService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/users', payload);
  });

  it('getById calls GET /api/v1/users/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await usersService.getById('user-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/users/user-123');
  });

  it('update calls PATCH /api/v1/users/:id', async () => {
    const payload = { firstName: 'Updated' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await usersService.update('user-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/users/user-123', payload);
  });

  it('archive calls DELETE /api/v1/users/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await usersService.archive('user-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/users/user-123');
  });

  it('list calls GET /api/v1/users with search param', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await usersService.list({ search: 'admin' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/users', { params: { search: 'admin' } });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Unauthorized'));
    await expect(usersService.getById('bad-id')).rejects.toThrow('Unauthorized');
  });

  it('unlock calls POST /api/v1/users/:id/unlock', async () => {
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await usersService.unlock('user-123');
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/users/user-123/unlock');
  });
});
