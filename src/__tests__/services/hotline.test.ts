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
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/lookup-employee', {
      params: searchParams,
    });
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
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/hotline-123', { signal: undefined });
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

  it('getLateLogs calls GET /api/v1/hotline/late-logs', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await hotlineService.getLateLogs({ page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/late-logs', { params: { page: 1 } });
  });

  it('getCallHistory calls GET /api/v1/hotline/call-history/:employeeId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await hotlineService.getCallHistory('emp-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/call-history/emp-1', {
      params: { page: 1 },
    });
  });

  it('getByAccount calls GET /api/v1/hotline/account/:accountId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await hotlineService.getByAccount('acc-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/hotline/account/acc-1', {
      params: { page: 1 },
    });
  });

  it('quickRegister calls POST /api/v1/hotline/:id/quick-register', async () => {
    const data = { firstName: 'Jane', lastName: 'Doe', email: 'jane@test.com', accountId: 'acc-1' };
    mockApi.post.mockResolvedValue({ data: { data: { employeeId: 'emp-1' } } });
    await hotlineService.quickRegister('h1', data);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/hotline/h1/quick-register', data);
  });

  it('bookSession calls POST /api/v1/hotline/:id/book-session', async () => {
    const data = {
      providerId: 'prov-1',
      scheduledDate: '2026-03-01',
      scheduledTime: '10:00',
      mode: 'video',
    };
    mockApi.post.mockResolvedValue({ data: { data: { sessionId: 's1' } } });
    await hotlineService.bookSession('h1', data);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/hotline/h1/book-session', data);
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Service unavailable'));
    await expect(hotlineService.list()).rejects.toThrow('Service unavailable');
  });
});
