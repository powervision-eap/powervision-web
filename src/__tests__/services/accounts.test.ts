import { accountsService } from '@/lib/services/accounts';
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

describe('accountsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/accounts with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await accountsService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts', { params: { page: 1, limit: 10 } });
  });

  it('list calls GET /api/v1/accounts without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await accountsService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts', { params: undefined });
  });

  it('getById calls GET /api/v1/accounts/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await accountsService.getById('abc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/abc-123');
  });

  it('create calls POST /api/v1/accounts', async () => {
    const payload = { name: 'Test Corp', companyCode: 'TC001' };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await accountsService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/accounts', payload);
  });

  it('update calls PATCH /api/v1/accounts/:id', async () => {
    const payload = { name: 'Updated Corp' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await accountsService.update('abc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/accounts/abc-123', payload);
  });

  it('archive calls DELETE /api/v1/accounts/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await accountsService.archive('abc-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/accounts/abc-123');
  });

  it('getContracts calls GET /api/v1/accounts/:id/contracts', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await accountsService.getContracts('abc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/abc-123/contracts');
  });

  it('getPocs calls GET /api/v1/accounts/:id/pocs', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await accountsService.getPocs('abc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/abc-123/pocs');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(accountsService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
