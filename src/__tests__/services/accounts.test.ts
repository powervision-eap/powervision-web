import { accountsService } from '@/lib/services/accounts';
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

describe('accountsService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/accounts with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await accountsService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts', {
      params: { page: 1, limit: 10 },
    });
  });

  it('list passes topLevelOnly param when provided', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await accountsService.list({ page: 1, limit: 10, topLevelOnly: true });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts', {
      params: { page: 1, limit: 10, topLevelOnly: true },
    });
  });

  it('list calls GET /api/v1/accounts without params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await accountsService.list();
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts', { params: undefined });
  });

  it('getById calls GET /api/v1/accounts/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await accountsService.getById('abc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/abc-123', { signal: undefined });
  });

  it('create calls POST /api/v1/accounts', async () => {
    const payload = { name: 'Test Corp', companyCode: 'TC001' };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await accountsService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/accounts', payload);
  });

  it('update calls PATCH /api/v1/accounts/:id', async () => {
    const payload = { name: 'Updated Corp' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await accountsService.update('abc-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/accounts/abc-123', payload);
  });

  it('archive calls DELETE /api/v1/accounts/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await accountsService.archive('abc-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/accounts/abc-123');
  });

  it('getContracts calls GET /api/v1/accounts/:id/contracts', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await accountsService.getContracts('abc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/abc-123/contracts', {
      signal: undefined,
    });
  });

  it('getPocs calls GET /api/v1/accounts/:id/pocs', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await accountsService.getPocs('abc-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/abc-123/pocs', {
      signal: undefined,
    });
  });

  it('createPoc calls POST /api/v1/accounts/:id/pocs', async () => {
    const data = { firstName: 'John', lastName: 'Doe', email: 'john@test.com', designation: 'HR' };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await accountsService.createPoc('acc-1', data);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/accounts/acc-1/pocs', data);
  });

  it('getHeadcount calls GET /api/v1/accounts/:id/headcount-history', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await accountsService.getHeadcount('acc-1');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/acc-1/headcount-history', {
      signal: undefined,
    });
  });

  it('getScopes calls GET /api/v1/accounts/:accountId/contracts/:contractId/scopes', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [] } });
    await accountsService.getScopes('acc-1', 'con-1');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/acc-1/contracts/con-1/scopes', {
      signal: undefined,
    });
  });

  it('createScope calls POST /api/v1/accounts/:accountId/contracts/:contractId/scopes', async () => {
    const data = { serviceCodeId: 'sc-1', mode: 'video', sessionsIncluded: 10 };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await accountsService.createScope('acc-1', 'con-1', data);
    expect(mockApi.post).toHaveBeenCalledWith(
      '/api/v1/accounts/acc-1/contracts/con-1/scopes',
      data,
    );
  });

  it('checkCompanyCode calls GET /api/v1/accounts/check-company-code with code param', async () => {
    mockApi.get.mockResolvedValue({ data: { available: true } });
    await accountsService.checkCompanyCode('ACME-001');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/check-company-code', {
      params: { code: 'ACME-001' },
      signal: undefined,
    });
  });

  it('checkCompanyCode passes excludeId when provided', async () => {
    mockApi.get.mockResolvedValue({ data: { available: true } });
    await accountsService.checkCompanyCode('ACME-001', 'exclude-id');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/check-company-code', {
      params: { code: 'ACME-001', excludeId: 'exclude-id' },
      signal: undefined,
    });
  });

  it('checkCompanyCode passes abort signal', async () => {
    mockApi.get.mockResolvedValue({ data: { available: false, existingAccountName: 'Corp' } });
    const controller = new AbortController();
    await accountsService.checkCompanyCode('ACME-001', undefined, controller.signal);
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/accounts/check-company-code', {
      params: { code: 'ACME-001' },
      signal: controller.signal,
    });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Network error'));
    await expect(accountsService.getById('bad-id')).rejects.toThrow('Network error');
  });
});
