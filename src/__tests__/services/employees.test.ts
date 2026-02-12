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
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees', { params: { page: 1, limit: 10 } });
  });

  it('create calls POST /api/v1/employees', async () => {
    const payload = { firstName: 'John', lastName: 'Doe', email: 'john@test.com', accountId: 'acc-1' };
    mockApi.post.mockResolvedValue({ data: { data: {} } });
    await employeesService.create(payload);
    expect(mockApi.post).toHaveBeenCalledWith('/api/v1/employees', payload);
  });

  it('getById calls GET /api/v1/employees/:id', async () => {
    mockApi.get.mockResolvedValue({ data: { data: {} } });
    await employeesService.getById('emp-123');
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees/emp-123');
  });

  it('getPending calls GET /api/v1/employees/pending', async () => {
    mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
    await employeesService.getPending({ page: 1, limit: 10 });
    expect(mockApi.get).toHaveBeenCalledWith('/api/v1/employees/pending', { params: { page: 1, limit: 10 } });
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

  it('rejects on API error', async () => {
    mockApi.get.mockRejectedValue(new Error('Not found'));
    await expect(employeesService.getById('bad-id')).rejects.toThrow('Not found');
  });
});
