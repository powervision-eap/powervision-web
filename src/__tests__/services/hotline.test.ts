import { hotlineService } from '@/lib/services/hotline';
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

describe('hotlineService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/hotline with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await hotlineService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline', { params: { page: 1, limit: 10 } });
  });

  it('create calls POST /api/v1/hotline', async () => {
    const payload = {
      callerName: 'Jane Doe',
      callerPhone: '09171234567',
      callType: 'inquiry' as const,
      summary: 'Inquiry about services',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await hotlineService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/hotline', payload);
  });

  it('lookupEmployee calls GET /api/v1/hotline/lookup-employee with search params', async () => {
    const searchParams = { search: 'john', accountId: 'acc-1' };
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await hotlineService.lookupEmployee(searchParams);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/lookup-employee', { params: searchParams });
  });

  it('linkCase calls POST /api/v1/hotline/:id/link-case', async () => {
    const linkData = { caseId: 'case-456' };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await hotlineService.linkCase('hotline-123', linkData);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/hotline/hotline-123/link-case', linkData);
  });

  it('getById calls GET /api/v1/hotline/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await hotlineService.getById('hotline-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/hotline-123');
  });

  it('update calls PATCH /api/v1/hotline/:id', async () => {
    const payload = { status: 'resolved' as const };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await hotlineService.update('hotline-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/hotline/hotline-123', payload);
  });

  it('archive calls DELETE /api/v1/hotline/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await hotlineService.archive('hotline-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/hotline/hotline-123');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Service unavailable'));
    await expect(hotlineService.list()).rejects.toThrow('Service unavailable');
  });
});
