import { providersService } from '@/lib/services/providers';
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

describe('providersService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/providers with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await providersService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/providers', {
      params: { page: 1, limit: 10 },
    });
  });

  it('create calls POST /api/v1/providers', async () => {
    const payload = { userId: 'user-1', licenseNumber: 'LIC-001', specializations: ['anxiety'] };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await providersService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/providers', payload);
  });

  it('getById calls GET /api/v1/providers/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await providersService.getById('prov-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/providers/prov-123', { signal: undefined });
  });

  it('getActive calls GET /api/v1/providers/active', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await providersService.getActive({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/providers/active', {
      params: { page: 1, limit: 10 },
    });
  });

  it('update calls PATCH /api/v1/providers/:id', async () => {
    const payload = { bio: 'Updated bio' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await providersService.update('prov-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/providers/prov-123', payload);
  });

  it('archive calls DELETE /api/v1/providers/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await providersService.archive('prov-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/providers/prov-123');
  });

  it('getByUser calls GET /api/v1/providers/user/:userId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await providersService.getByUser('user-456');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/providers/user/user-456', {
      signal: undefined,
    });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Forbidden'));
    await expect(providersService.list()).rejects.toThrow('Forbidden');
  });
});
