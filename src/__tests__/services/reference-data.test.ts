import { referenceDataService } from '@/lib/services/reference-data';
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

describe('referenceDataService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getByCategory', () => {
    it('calls GET /api/v1/reference-data/category/:category', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [] } });
      const signal = new AbortController().signal;

      await referenceDataService.getByCategory('specialization', undefined, signal);

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reference-data/category/specialization', {
        params: {},
        signal,
      });
    });

    it('calls GET without signal when not provided', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [] } });

      await referenceDataService.getByCategory('employment_type');

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reference-data/category/employment_type', {
        params: {},
        signal: undefined,
      });
    });
  });

  describe('list', () => {
    it('calls GET /api/v1/reference-data with pagination params', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await referenceDataService.list({ page: 1, limit: 20 });

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reference-data', {
        params: { page: 1, limit: 20 },
        signal: undefined,
      });
    });

    it('calls GET /api/v1/reference-data without params', async () => {
      mockApi.get.mockResolvedValue({ data: { data: [], meta: {} } });

      await referenceDataService.list();

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/reference-data', {
        params: undefined,
        signal: undefined,
      });
    });
  });

  describe('create', () => {
    it('calls POST /api/v1/reference-data with data', async () => {
      const payload = { category: 'specialization', value: 'grief', label: 'Grief Counseling' };
      mockApi.post.mockResolvedValue({ data: { data: {} } });

      await referenceDataService.create(payload);

      expect(mockApi.post).toHaveBeenCalledWith('/api/v1/reference-data', payload);
    });
  });

  describe('update', () => {
    it('calls PATCH /api/v1/reference-data/:id with data', async () => {
      const payload = { label: 'Updated Label' };
      mockApi.patch.mockResolvedValue({ data: { data: {} } });

      await referenceDataService.update('ref-001', payload);

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/reference-data/ref-001', payload);
    });
  });

  describe('archive', () => {
    it('calls DELETE /api/v1/reference-data/:id', async () => {
      mockApi.delete.mockResolvedValue({ data: {} });

      await referenceDataService.archive('ref-001');

      expect(mockApi.delete).toHaveBeenCalledWith('/api/v1/reference-data/ref-001');
    });
  });

  describe('reorder', () => {
    it('calls PATCH /api/v1/reference-data/reorder with items array', async () => {
      const items = [
        { id: 'ref-001', sortOrder: 1 },
        { id: 'ref-002', sortOrder: 2 },
      ];
      mockApi.patch.mockResolvedValue({ data: {} });

      await referenceDataService.reorder(items);

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/reference-data/reorder', { items });
    });

    it('calls PATCH /api/v1/reference-data/reorder with empty array', async () => {
      mockApi.patch.mockResolvedValue({ data: {} });

      await referenceDataService.reorder([]);

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/reference-data/reorder', { items: [] });
    });
  });
});
