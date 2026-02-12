import { surveysService } from '@/lib/services/surveys';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('surveysService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('create calls POST /api/v1/surveys', async () => {
    const payload = {
      sessionId: 'session-123',
      employeeId: 'emp-456',
      rating: 5,
      feedback: 'Excellent service',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await surveysService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/surveys', payload);
  });

  it('create calls POST /api/v1/surveys without feedback', async () => {
    const payload = {
      sessionId: 'session-123',
      employeeId: 'emp-456',
      rating: 4,
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await surveysService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/surveys', payload);
  });

  it('getPending calls GET /api/v1/surveys/pending with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await surveysService.getPending({ page: 1, limit: 20 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/pending', {
      params: { page: 1, limit: 20 },
    });
  });

  it('getPending calls GET /api/v1/surveys/pending without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await surveysService.getPending();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/pending', { params: undefined });
  });

  it('getResults calls GET /api/v1/surveys/results without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await surveysService.getResults();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/results', { params: undefined });
  });

  it('getResults calls GET /api/v1/surveys/results with accountId param', async () => {
    const params = { accountId: 'account-123' };
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await surveysService.getResults(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/results', { params });
  });

  it('getResults calls GET /api/v1/surveys/results with providerId param', async () => {
    const params = { providerId: 'provider-456' };
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await surveysService.getResults(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/results', { params });
  });

  it('getResults calls GET /api/v1/surveys/results with period param', async () => {
    const params = { period: 'monthly' };
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await surveysService.getResults(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/results', { params });
  });

  it('getResults calls GET /api/v1/surveys/results with all params', async () => {
    const params = {
      accountId: 'account-123',
      providerId: 'provider-456',
      period: 'quarterly',
    };
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await surveysService.getResults(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/surveys/results', { params });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(surveysService.getPending()).rejects.toThrow('Network error');
  });
});
