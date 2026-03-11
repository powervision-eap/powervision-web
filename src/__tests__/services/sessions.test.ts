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
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions', {
      params: { page: 1, limit: 10 },
    });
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
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/unscheduled', {
      params: { page: 1, limit: 10 },
    });
  });

  it('assign calls PATCH /api/v1/sessions/:id/assign', async () => {
    const assignData = {
      providerId: 'prov-1',
      scheduledDate: '2026-03-01',
      scheduledTime: '10:00',
    };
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
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/sess-123', { signal: undefined });
  });

  it('archive calls DELETE /api/v1/sessions/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await sessionsService.archive('sess-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/sessions/sess-123');
  });

  it('getByCase calls GET /api/v1/sessions/case/:caseId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await sessionsService.getByCase('case-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/case/case-1', {
      params: { page: 1 },
    });
  });

  it('getSessionLimit calls GET /api/v1/sessions/case/:caseId/session-limit', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await sessionsService.getSessionLimit('case-1');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/case/case-1/session-limit', {
      signal: undefined,
    });
  });

  it('getByProvider calls GET /api/v1/sessions/provider/:providerId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await sessionsService.getByProvider('prov-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/provider/prov-1', {
      params: { page: 1 },
    });
  });

  it('getProviderSchedule calls GET /api/v1/sessions/provider/:providerId/schedule', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await sessionsService.getProviderSchedule('prov-1', { date: '2026-03-01' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/sessions/provider/prov-1/schedule', {
      params: { date: '2026-03-01' },
    });
  });

  it('update calls PATCH /api/v1/sessions/:id', async () => {
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await sessionsService.update('sess-1', { notes: 'updated' });
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/sessions/sess-1', { notes: 'updated' });
  });

  it('updateAttendance calls PATCH /api/v1/sessions/:id/attendance', async () => {
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await sessionsService.updateAttendance('sess-1', { attendanceStatus: 'present' });
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/sessions/sess-1/attendance', {
      attendanceStatus: 'present',
    });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Timeout'));
    await expect(sessionsService.getById('bad-id')).rejects.toThrow('Timeout');
  });
});
