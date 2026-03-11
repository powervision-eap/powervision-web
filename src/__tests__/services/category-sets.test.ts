import { categorySetsService } from '@/lib/services/category-sets';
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

describe('categorySetsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/category-sets with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await categorySetsService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/category-sets', {
      params: { page: 1, limit: 10 },
    });
  });

  it('list calls GET /api/v1/category-sets without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await categorySetsService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/category-sets', { params: undefined });
  });

  it('getById calls GET /api/v1/category-sets/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await categorySetsService.getById('set-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/category-sets/set-123', {
      signal: undefined,
    });
  });

  it('create calls POST /api/v1/category-sets', async () => {
    const payload = {
      name: 'Case Categories',
      description: 'Categories for case management',
      categories: [{ code: 'C001', name: 'Critical', subcategories: [] }],
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await categorySetsService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/category-sets', payload);
  });

  it('update calls PATCH /api/v1/category-sets/:id', async () => {
    const payload = { name: 'Updated Categories' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await categorySetsService.update('set-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/category-sets/set-123', payload);
  });

  it('archive calls DELETE /api/v1/category-sets/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await categorySetsService.archive('set-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/category-sets/set-123');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(categorySetsService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
