import { auditLogsService } from '@/lib/services/audit-logs';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('auditLogsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/audit-logs without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await auditLogsService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/audit-logs', { params: undefined });
  });

  it('list calls GET /api/v1/audit-logs with pagination params', async () => {
    const params = { page: 1, pageSize: 20 };
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await auditLogsService.list(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/audit-logs', { params });
  });

  it('list calls GET /api/v1/audit-logs with filter params', async () => {
    const params = {
      page: 1,
      pageSize: 20,
      userId: 'user-123',
      action: 'CREATE',
      resourceType: 'Account',
    };
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await auditLogsService.list(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/audit-logs', { params });
  });

  it('list calls GET /api/v1/audit-logs with date range params', async () => {
    const params = {
      page: 1,
      pageSize: 50,
      dateFrom: '2024-01-01',
      dateTo: '2024-12-31',
    };
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await auditLogsService.list(params);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/audit-logs', { params });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(auditLogsService.list()).rejects.toThrow('Network error');
  });
});
