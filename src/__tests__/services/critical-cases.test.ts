import { criticalCasesService } from '@/lib/services/critical-cases';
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

describe('criticalCasesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/critical-cases with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await criticalCasesService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases', {
      params: { page: 1, limit: 10 },
    });
  });

  it('list calls GET /api/v1/critical-cases without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await criticalCasesService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases', { params: undefined });
  });

  it('getById calls GET /api/v1/critical-cases/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.getById('cc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123', {
      signal: undefined,
    });
  });

  it('create calls POST /api/v1/critical-cases', async () => {
    const payload = {
      caseId: 'case-456',
      riskLevel: 'high' as const,
      status: 'open' as const,
      summary: 'High-risk case',
      flaggedById: 'user-789',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/critical-cases', payload);
  });

  it('getDashboard calls GET /api/v1/critical-cases/dashboard', async () => {
    mockApi.get.mockResolvedValue({ data: { data: { totalOpen: 5, totalUnderReview: 2 } } });
    await criticalCasesService.getDashboard();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/dashboard', {
      signal: undefined,
    });
  });

  it('getByRiskLevel calls GET /api/v1/critical-cases/risk/:riskLevel with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await criticalCasesService.getByRiskLevel('high', { page: 1, limit: 20 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/risk/high', {
      params: { page: 1, limit: 20 },
    });
  });

  it('getByRiskLevel calls GET /api/v1/critical-cases/risk/:riskLevel without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await criticalCasesService.getByRiskLevel('critical');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/risk/critical', {
      params: undefined,
    });
  });

  it('getByCase calls GET /api/v1/critical-cases/case/:caseId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.getByCase('case-456');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/case/case-456', {
      signal: undefined,
    });
  });

  it('update calls PATCH /api/v1/critical-cases/:id', async () => {
    const payload = { status: 'resolved' as const, riskLevel: 'low' as const };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.update('cc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123', payload);
  });

  it('archive calls DELETE /api/v1/critical-cases/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await criticalCasesService.archive('cc-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123');
  });

  it('getRiskFactors calls GET /api/v1/critical-cases/:id/risk-factors', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await criticalCasesService.getRiskFactors('cc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123/risk-factors', {
      signal: undefined,
    });
  });

  it('createRiskFactor calls POST /api/v1/critical-cases/:id/risk-factors', async () => {
    const payload = { factor: 'Suicidal ideation', severity: 'high' as const };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.createRiskFactor('cc-123', payload);
    expect(mockApi.post).toHaveBeenCalledWith(
      '/api/v1/critical-cases/cc-123/risk-factors',
      payload,
    );
  });

  it('getSafetyPlan calls GET /api/v1/critical-cases/:id/safety-plan', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.getSafetyPlan('cc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123/safety-plan', {
      signal: undefined,
    });
  });

  it('createSafetyPlan calls POST /api/v1/critical-cases/:id/safety-plan', async () => {
    const payload = {
      warningSignals: ['Withdrawal'],
      copingStrategies: ['Deep breathing'],
      supportContacts: [{ name: 'Friend', phone: '555-1234', relationship: 'Friend' }],
      professionalContacts: [{ name: 'Dr. Smith', phone: '555-5678', role: 'Therapist' }],
      environmentSafety: ['Remove firearms'],
      reasonsForLiving: ['Family'],
      createdById: 'user-789',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.createSafetyPlan('cc-123', payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123/safety-plan', payload);
  });

  it('notify calls POST /api/v1/critical-cases/:id/notify', async () => {
    const payload = {
      recipientIds: ['user-1', 'user-2'],
      message: 'Critical case requires immediate attention',
    };
    mockApi.post.mockResolvedValue({ data: { data: { notified: 2 } } });
    await criticalCasesService.notify('cc-123', payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123/notify', payload);
  });

  it('review calls PATCH /api/v1/critical-cases/:id/review', async () => {
    const payload = { resolutionNotes: 'Reviewed and escalated' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.review('cc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123/review', payload);
  });

  it('resolve calls PATCH /api/v1/critical-cases/:id/resolve', async () => {
    const payload = { resolution: 'Case resolved with professional support' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await criticalCasesService.resolve('cc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/critical-cases/cc-123/resolve', payload);
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(criticalCasesService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
