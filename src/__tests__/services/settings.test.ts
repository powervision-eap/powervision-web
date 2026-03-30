import { settingsService } from '@/lib/services/settings';
import api from '@/lib/api';

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    patch: jest.fn(),
  },
}));

const mockApi = api as jest.Mocked<typeof api>;

describe('settingsService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('getSessionTimeout', () => {
    it('calls GET /api/v1/settings/session-timeout', async () => {
      mockApi.get.mockResolvedValue({
        data: { data: { adminTimeoutMinutes: 15, defaultTimeoutMinutes: 30 } },
      });

      await settingsService.getSessionTimeout();

      expect(mockApi.get).toHaveBeenCalledWith('/api/v1/settings/session-timeout', {
        signal: undefined,
      });
    });

    it('returns the axios response from the backend', async () => {
      const payload = { data: { adminTimeoutMinutes: 20, defaultTimeoutMinutes: 40 } };
      mockApi.get.mockResolvedValue({ data: payload });

      const result = await settingsService.getSessionTimeout();

      expect(result.data).toEqual(payload);
    });

    it('propagates rejection when API fails', async () => {
      mockApi.get.mockRejectedValue(new Error('Network error'));

      await expect(settingsService.getSessionTimeout()).rejects.toThrow('Network error');
    });
  });

  describe('updateSessionTimeout', () => {
    it('calls PATCH /api/v1/settings/session-timeout with payload', async () => {
      const payload = { adminTimeoutMinutes: 10, defaultTimeoutMinutes: 25 };
      mockApi.patch.mockResolvedValue({
        data: { data: { adminTimeoutMinutes: 10, defaultTimeoutMinutes: 25 } },
      });

      await settingsService.updateSessionTimeout(payload);

      expect(mockApi.patch).toHaveBeenCalledWith('/api/v1/settings/session-timeout', payload);
    });

    it('returns the axios response from the backend', async () => {
      const responseData = { data: { adminTimeoutMinutes: 10, defaultTimeoutMinutes: 25 } };
      mockApi.patch.mockResolvedValue({ data: responseData });

      const result = await settingsService.updateSessionTimeout({
        adminTimeoutMinutes: 10,
        defaultTimeoutMinutes: 25,
      });

      expect(result.data).toEqual(responseData);
    });

    it('propagates rejection when API fails', async () => {
      mockApi.patch.mockRejectedValue(new Error('Forbidden'));

      await expect(
        settingsService.updateSessionTimeout({
          adminTimeoutMinutes: 10,
          defaultTimeoutMinutes: 25,
        }),
      ).rejects.toThrow('Forbidden');
    });
  });
});
