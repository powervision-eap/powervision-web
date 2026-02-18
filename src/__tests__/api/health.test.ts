/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/require-await */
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

  it('uses npm_package_version when set', async () => {
    const orig = process.env.npm_package_version;
    process.env.npm_package_version = '2.0.0';

    const response = GET();
    const data = await response.json();

    expect(data.version).toBe('2.0.0');

    if (orig) {
      process.env.npm_package_version = orig;
    } else {
      delete process.env.npm_package_version;
    }
  });

  it('falls back to 0.1.0 when npm_package_version is not set', async () => {
    const orig = process.env.npm_package_version;
    delete process.env.npm_package_version;

    const response = GET();
    const data = await response.json();

    expect(data.version).toBe('0.1.0');

    if (orig) {
      process.env.npm_package_version = orig;
    }
  });
});
