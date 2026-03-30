import { casesService } from '@/lib/services/cases';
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

describe('casesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/cases with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await casesService.list({ page: 1, limit: 20 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/cases', { params: { page: 1, limit: 20 } });
  });

  it('create calls POST /api/v1/cases', async () => {
    const payload = { summary: 'New case', employeeId: 'emp-1', accountId: 'acc-1' };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await casesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/cases', payload);
  });

  it('getById calls GET /api/v1/cases/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await casesService.getById('case-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/cases/case-123', { signal: undefined });
  });

  it('update calls PATCH /api/v1/cases/:id', async () => {
    const payload = { status: 'closed' as const };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await casesService.update('case-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/cases/case-123', payload);
  });

  it('getNotes calls GET /api/v1/cases/:id/notes', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await casesService.getNotes('case-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/cases/case-123/notes', {
      signal: undefined,
    });
  });

  it('createNote calls POST /api/v1/cases/:id/notes', async () => {
    const noteData = { content: 'Follow-up note', isConfidential: false };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await casesService.createNote('case-123', noteData);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/cases/case-123/notes', noteData);
  });

  it('archive calls DELETE /api/v1/cases/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await casesService.archive('case-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/cases/case-123');
  });

  it('getByAccount calls GET /api/v1/cases/account/:accountId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await casesService.getByAccount('acc-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/cases/account/acc-1', {
      params: { page: 1 },
    });
  });

  it('getByEmployee calls GET /api/v1/cases/employee/:employeeId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await casesService.getByEmployee('emp-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/cases/employee/emp-1', {
      params: { page: 1 },
    });
  });

  it('updateNote calls PATCH /api/v1/cases/:caseId/notes/:noteId', async () => {
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await casesService.updateNote('case-1', 'note-1', { content: 'updated' });
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/cases/case-1/notes/note-1', {
      content: 'updated',
    });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Server error'));
    await expect(casesService.list()).rejects.toThrow('Server error');
  });
});
