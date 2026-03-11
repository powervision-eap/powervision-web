import { serviceCodesService } from '@/lib/services/service-codes';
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

describe('serviceCodesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/service-codes with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await serviceCodesService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-codes', {
      params: { page: 1, limit: 10 },
    });
  });

  it('list calls GET /api/v1/service-codes without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await serviceCodesService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-codes', { params: undefined });
  });

  it('getById calls GET /api/v1/service-codes/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await serviceCodesService.getById('sc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-codes/sc-123', {
      signal: undefined,
    });
  });

  it('create calls POST /api/v1/service-codes', async () => {
    const payload = {
      code: 'SC001',
      name: 'Individual Counseling',
      category: 'counseling',
      isBillable: true,
      isActive: true,
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await serviceCodesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/service-codes', payload);
  });

  it('update calls PATCH /api/v1/service-codes/:id', async () => {
    const payload = { name: 'Updated Counseling' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await serviceCodesService.update('sc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/service-codes/sc-123', payload);
  });

  it('archive calls DELETE /api/v1/service-codes/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await serviceCodesService.archive('sc-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/service-codes/sc-123');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(serviceCodesService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
