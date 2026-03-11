import { employeesService } from '@/lib/services/employees';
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

describe('employeesService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('list calls GET /api/v1/employees with params', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await employeesService.list({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees', {
      params: { page: 1, limit: 10 },
    });
  });

  it('create calls POST /api/v1/employees', async () => {
    const payload = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@test.com',
      accountId: 'acc-1',
    };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await employeesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/employees', payload);
  });

  it('getById calls GET /api/v1/employees/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await employeesService.getById('emp-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees/emp-123', { signal: undefined });
  });

  it('getPending calls GET /api/v1/employees/pending', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await employeesService.getPending({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees/pending', {
      params: { page: 1, limit: 10 },
    });
  });

  it('approve calls PATCH /api/v1/employees/:id/approve', async () => {
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await employeesService.approve('emp-123');
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/employees/emp-123/approve');
  });

  it('update calls PATCH /api/v1/employees/:id', async () => {
    const payload = { firstName: 'Jane' };
    mockApi.patch.mockResolvedValue({ data: { data: {} } });
    await employeesService.update('emp-123', payload);
    expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/employees/emp-123', payload);
  });

  it('archive calls DELETE /api/v1/employees/:id', async () => {
    mockApi.delete.mockResolvedValue({ data: {} });
    await employeesService.archive('emp-123');
    expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/employees/emp-123');
  });

  it('getByAccount calls GET /api/v1/employees/account/:accountId', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await employeesService.getByAccount('acc-1', { page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees/account/acc-1', {
      params: { page: 1 },
    });
  });

  it('importEmployees calls POST /api/v1/import/employees with FormData', async () => {
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    const file = new File(['data'], 'employees.csv', { type: 'text/csv' });
    await employeesService.importEmployees(file, 'acc-1');
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/import/employees', expect.any(FormData), {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  });

  it('getImportJobs calls GET /api/v1/import/jobs', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await employeesService.getImportJobs({ page: 1 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/import/jobs', { params: { page: 1 } });
  });

  it('getImportJob calls GET /api/v1/import/jobs/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await employeesService.getImportJob('job-1');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/import/jobs/job-1', { signal: undefined });
  });

  it('exportEmployees calls GET /api/v1/export/employees with blob', async () => {
    mockApi.get.mockResolvedValue({ data: new Blob() });
    await employeesService.exportEmployees({ accountId: 'acc-1', format: 'csv' });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/export/employees', {
      params: { accountId: 'acc-1', format: 'csv' },
      responseType: 'blob',
    });
  });

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Not found'));
    await expect(employeesService.getById('bad-id')).rejects.toThrow('Not found');
  });
});
