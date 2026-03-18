import { sourceTriggersService } from '@/lib/services/source-triggers';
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

describe('sourceTriggersService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('list', () => {
    it('calls GET /api/v1/source-triggers with pagination params', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await sourceTriggersService.list({ page: 2, limit: 15 });

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/source-triggers', {
        params: { page: 2, limit: 15 },
        signal: undefined,
      });
    });

    it('calls GET /api/v1/source-triggers without params', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await sourceTriggersService.list();

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/source-triggers', {
        params: undefined,
        signal: undefined,
      });
    });

    it('passes AbortSignal when provided', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });
      const signal = new AbortController().signal;

      await sourceTriggersService.list(undefined, signal);

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/source-triggers', {
        params: undefined,
        signal,
      });
    });
  });

  describe('getById', () => {
    it('calls GET /api/v1/source-triggers/:id', async () => {
      mockApi.get.mockResolvedValue({ data: { data: {} } });

      await sourceTriggersService.getById('st-001');

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/source-triggers/st-001', {
        signal: undefined,
      });
    });

    it('passes AbortSignal when provided', async () => {
      mockApi.get.mockResolvedValue({ data: { data: {} } });
      const signal = new AbortController().signal;

      await sourceTriggersService.getById('st-001', signal);

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/source-triggers/st-001', { signal });
    });
  });

  describe('create', () => {
    it('calls POST /api/v1/source-triggers with data', async () => {
      const payload = { name: 'Work Stress', code: 'WS', type: 'occupational' };
      mockApi.post.mockResolvedValue({ data: { data: {} } });

      await sourceTriggersService.create(payload);

      expect(mockApi.post).toHaveBeenCalledWith('/api/v1/source-triggers', payload);
    });
  });

  describe('update', () => {
    it('calls PATCH /api/v1/source-triggers/:id with data', async () => {
      const payload = { name: 'Updated Name' };
      mockApi.patch.mockResolvedValue({ data: { data: {} } });

      await sourceTriggersService.update('st-001', payload);

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/source-triggers/st-001', payload);
    });
  });

  describe('archive', () => {
    it('calls DELETE /api/v1/source-triggers/:id', async () => {
      mockApi.delete.mockResolvedValue({ data: {} });

      await sourceTriggersService.archive('st-001');

      expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/source-triggers/st-001');
    });
  });
});
