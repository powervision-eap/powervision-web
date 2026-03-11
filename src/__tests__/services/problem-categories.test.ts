import { problemCategoriesService } from '@/lib/services/problem-categories';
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

describe('problemCategoriesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/problem-categories with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await problemCategoriesService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/problem-categories', {
      params: { page: 1, limit: 10 },
    });
  });

  it('list calls GET /api/v1/problem-categories without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await problemCategoriesService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/problem-categories', { params: undefined });
  });

  it('getById calls GET /api/v1/problem-categories/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await problemCategoriesService.getById('pc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/problem-categories/pc-123', {
      signal: undefined,
    });
  });

  it('create calls POST /api/v1/problem-categories', async () => {
    const payload = { name: 'Anxiety', code: 'ANX', type: 'personal', sequence: 1, isActive: true };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await problemCategoriesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/problem-categories', payload);
  });

  it('update calls PATCH /api/v1/problem-categories/:id', async () => {
    const payload = { name: 'Updated Anxiety' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await problemCategoriesService.update('pc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/problem-categories/pc-123', payload);
  });

  it('archive calls DELETE /api/v1/problem-categories/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await problemCategoriesService.archive('pc-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/problem-categories/pc-123');
  });

  it('getSubcategories calls GET /api/v1/problem-categories/:categoryId/subcategories', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await problemCategoriesService.getSubcategories('pc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/problem-categories/pc-123/subcategories', {
      signal: undefined,
    });
  });

  it('createSubcategory calls POST /api/v1/problem-categories/:categoryId/subcategories', async () => {
    const payload = { name: 'Panic Disorder', code: 'PD', isActive: true };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await problemCategoriesService.createSubcategory('pc-123', payload);
    expect(mockApi.post).toHaveBeenCalledWith(
      '/api/v1/problem-categories/pc-123/subcategories',
      payload,
    );
  });

  it('updateSubcategory calls PATCH /api/v1/problem-categories/subcategories/:subId', async () => {
    const payload = { name: 'Updated Panic Disorder' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await problemCategoriesService.updateSubcategory('sub-456', payload);
    expect(mockApi.patch).toHaveBeenCalledWith(
      '/api/v1/problem-categories/subcategories/sub-456',
      payload,
    );
  });

  it('deleteSubcategory calls DELETE /api/v1/problem-categories/subcategories/:subId', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await problemCategoriesService.deleteSubcategory('sub-456');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/problem-categories/subcategories/sub-456');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(problemCategoriesService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
