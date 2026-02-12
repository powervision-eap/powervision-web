import { sessionsService } from '@/lib/services/sessions';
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

describe('sessionsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/sessions with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await sessionsService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions', { params: { page: 1, limit: 10 } });
  });

  it('create calls POST /api/v1/sessions', async () => {
    const payload = { caseId: 'case-1', type: 'individual' as const, mode: 'video' as const };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await sessionsService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/sessions', payload);
  });

  it('getUnscheduled calls GET /api/v1/sessions/unscheduled', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await sessionsService.getUnscheduled({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/unscheduled', { params: { page: 1, limit: 10 } });
  });

  it('assign calls PATCH /api/v1/sessions/:id/assign', async () => {
    const assignData = { providerId: 'prov-1', scheduledDate: '2026-03-01', scheduledTime: '10:00' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await sessionsService.assign('sess-123', assignData);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/sessions/sess-123/assign', assignData);
  });

  it('complete calls PATCH /api/v1/sessions/:id/complete', async () => {
    const completeData = { notes: 'Session went well', duration: 60 };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await sessionsService.complete('sess-123', completeData);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/sessions/sess-123/complete', completeData);
  });

  it('getById calls GET /api/v1/sessions/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await sessionsService.getById('sess-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/sess-123');
  });

  it('archive calls DELETE /api/v1/sessions/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await sessionsService.archive('sess-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/sessions/sess-123');
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Timeout'));
    await expect(sessionsService.getById('bad-id')).rejects.toThrow('Timeout');
  });
});
