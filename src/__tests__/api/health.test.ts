/**
 * @jest-environment node
 */
import { GET } from '@/app/api/health/route';

describe('GET /api/health', () => {
  it('returns 200 with healthy status', async () => {
    const response = GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.status).toBe('healthy');
    expect(data.timestamp).toBeDefined();
    expect(data.version).toBeDefined();
    expect(data.environment).toBeDefined();
  });

  it('returns a valid ISO timestamp', async () => {
    const response = GET();
    const data = await response.json();
    const parsed = new Date(data.timestamp);

    expect(parsed.toISOString()).toBe(data.timestamp);
  });

  it('returns Content-Type application/json', async () => {
    const response = GET();

    expect(response.headers.get('Content-Type')).toBe('application/json');
  });
});
