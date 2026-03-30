import { reportsService } from '@/lib/services/reports';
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

describe('reportsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('getDashboard calls GET /api/v1/reports/dashboard', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await reportsService.getDashboard();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/dashboard', { signal: undefined });
  });

  it('getUtilization calls GET /api/v1/reports/utilization with params', async () => {
    const params = { accountId: 'acc-1', period: '2026-Q1' };
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await reportsService.getUtilization(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/utilization', { params });
  });

  it('getUtilization calls GET /api/v1/reports/utilization without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await reportsService.getUtilization();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/utilization', { params: undefined });
  });

  it('getEngagement calls GET /api/v1/reports/engagement with params', async () => {
    const params = { period: '2026-01', accountId: 'acc-1' };
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await reportsService.getEngagement(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/engagement', { params });
  });

  it('getAccountReport calls GET /api/v1/reports/account/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await reportsService.getAccountReport('acc-1', { period: '2026-Q1' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/account/acc-1', {
      params: { period: '2026-Q1' },
    });
  });

  it('exportReport calls POST /api/v1/reports/export', async () => {
    const exportData = { type: 'utilization', format: 'xlsx' as const };
    mockApi.post.mockResolvedValue({ data: { data: { jobId: 'job-123' } } });
    await reportsService.exportReport(exportData);
    // No responseType: 'blob' — endpoint is async (BullMQ) and returns a jobId JSON
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/reports/export', exportData);
  });

  it('getHrDashboard calls GET /api/v1/reports/hr-dashboard/:accountId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await reportsService.getHrDashboard('acc-1', { period: '2026-Q1' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/hr-dashboard/acc-1', {
      params: { period: '2026-Q1' },
    });
  });

  it('getUtilizationDetailed calls GET /api/v1/reports/utilization/detailed', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await reportsService.getUtilizationDetailed({ accountId: 'acc-1', period: '2026-Q1' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/utilization/detailed', {
      params: { accountId: 'acc-1', period: '2026-Q1' },
    });
  });

  it('getAccountsListing calls GET /api/v1/reports/accounts/listing', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await reportsService.getAccountsListing({ search: 'corp', sortBy: 'name', order: 'asc' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reports/accounts/listing', {
      params: { search: 'corp', sortBy: 'name', order: 'asc' },
    });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Internal server error'));
    await expect(reportsService.getDashboard()).rejects.toThrow('Internal server error');
  });
});
