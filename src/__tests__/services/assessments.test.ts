import { assessmentsService } from '@/lib/services/assessments';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('assessmentsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('getTemplates calls GET /api/v1/assessments/templates', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await assessmentsService.getTemplates();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/assessments/templates', {
      signal: undefined,
    });
  });

  it('getTemplate calls GET /api/v1/assessments/templates/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await assessmentsService.getTemplate('template-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/assessments/templates/template-123', {
      signal: undefined,
    });
  });

  it('submit calls POST /api/v1/assessments/submit', async () => {
    const payload = {
      templateId: 'template-123',
      employeeId: 'emp-456',
      answers: [{ questionId: 'q1', answer: 5 }],
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await assessmentsService.submit(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/assessments/submit', payload);
  });

  it('submit calls POST /api/v1/assessments/submit with optional caseId', async () => {
    const payload = {
      templateId: 'template-123',
      employeeId: 'emp-456',
      caseId: 'case-789',
      answers: [{ questionId: 'q1', answer: 'yes' }],
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await assessmentsService.submit(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/assessments/submit', payload);
  });

  it('getResultsByEmployee calls GET /api/v1/assessments/results/:employeeId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await assessmentsService.getResultsByEmployee('emp-456');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/assessments/results/emp-456', {
      signal: undefined,
    });
  });

  it('getResultsByCase calls GET /api/v1/assessments/results/case/:caseId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await assessmentsService.getResultsByCase('case-789');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/assessments/results/case/case-789', {
      signal: undefined,
    });
  });

  it('getConfig calls GET /api/v1/assessments/account/:accountId/config', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await assessmentsService.getConfig('account-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/assessments/account/account-123/config', {
      signal: undefined,
    });
  });

  it('updateConfig calls PUT /api/v1/assessments/account/:accountId/config', async () => {
    const payload = { autoAssign: true, frequency: 'monthly' };
    mockApi.put.mockResolvedValue({ data: { data: {} } });
    await assessmentsService.updateConfig('account-123', payload);
    expect(mockApi.put).toHaveBeenCalledWith(
      '/api/v1/assessments/account/account-123/config',
      payload,
    );
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(assessmentsService.getTemplates()).rejects.toThrow('Network error');
  });
});
