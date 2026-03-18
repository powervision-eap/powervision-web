import { serviceOrdersService } from '@/lib/services/service-orders';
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

describe('serviceOrdersService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('list', () => {
    it('calls GET /api/v1/service-orders with params', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await serviceOrdersService.list({ page: 1, limit: 10, accountId: 'acc-001' });

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-orders', {
        params: { page: 1, limit: 10, accountId: 'acc-001' },
        signal: undefined,
      });
    });

    it('calls GET /api/v1/service-orders without params', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await serviceOrdersService.list();

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-orders', {
        params: undefined,
        signal: undefined,
      });
    });

    it('passes AbortSignal when provided', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
      const signal = new AbortController().signal;

      await serviceOrdersService.list(undefined, signal);

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-orders', {
        params: undefined,
        signal,
      });
    });

    it('accepts status filter param', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await serviceOrdersService.list({ status: 'pending' });

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-orders', {
        params: { status: 'pending' },
        signal: undefined,
      });
    });
  });

  describe('getById', () => {
    it('calls GET /api/v1/service-orders/:id', async () => {
      mockApi.get.mockResolvedValue({ data: { data: {} } });

      await serviceOrdersService.getById('so-001');

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-orders/so-001', {
        signal: undefined,
      });
    });

    it('passes AbortSignal when provided', async () => {
      mockApi.get.mockResolvedValue({ data: { data: {} } });
      const signal = new AbortController().signal;

      await serviceOrdersService.getById('so-001', signal);

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/service-orders/so-001', { signal });
    });
  });

  describe('create', () => {
    it('calls POST /api/v1/service-orders with data', async () => {
      const payload = {
        accountId: 'acc-001',
        serviceCodeId: 'sc-001',
        description: 'Initial EAP session',
      };
      mockApi.post.mockResolvedValue({ data: { data: {} } });

      await serviceOrdersService.create(payload);

      expect(mockApi.post).toHaveBeenCalledWith('/api/v1/service-orders', payload);
    });
  });

  describe('update', () => {
    it('calls PATCH /api/v1/service-orders/:id with data', async () => {
      const payload = { status: 'in_progress' as const };
      mockApi.patch.mockResolvedValue({ data: { data: {} } });

      await serviceOrdersService.update('so-001', payload);

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/service-orders/so-001', payload);
    });

    it('calls PATCH for status completed update', async () => {
      mockApi.patch.mockResolvedValue({ data: { data: {} } });

      await serviceOrdersService.update('so-002', { status: 'completed' });

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/service-orders/so-002', {
        status: 'completed',
      });
    });
  });

  describe('remove', () => {
    it('calls DELETE /api/v1/service-orders/:id', async () => {
      mockApi.delete.mockResolvedValue({ data: {} });

      await serviceOrdersService.remove('so-001');

      expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/service-orders/so-001');
    });
  });
});
