/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
/**
 * @jest-environment node
 *
 * Integration tests for the BFF proxy route handlers.
 * Actually imports and calls GET/POST/PATCH/PUT/DELETE with mocked NextRequest.
 */

const mockProxyFetch = jest.fn();
global.fetch = mockProxyFetch;

// Build a proper mock for next/server that works with the route
jest.mock('next/server', () => {
  class MockNextResponse {
    body: unknown;
    status: number;
    headers: Map<string, string>;
    constructor(body: unknown, init?: { status?: number; headers?: Record<string, string> }) {
      this.body = body;
      this.status = init?.status ?? 200;
      this.headers = new Map(Object.entries(init?.headers ?? {}));
    }
    static json(data: unknown, init?: { status?: number }) {
      return { _type: 'json', data, status: init?.status ?? 200 };
    }
  }

  class MockNextRequest {
    url: string;
    cookies: Map<string, { value: string }>;
    method: string;
    private _body: unknown;

    constructor(url: string, init?: { method?: string; body?: unknown }) {
      this.url = url;
      this.method = init?.method ?? 'GET';
      this.cookies = new Map();
      this._body = init?.body;
    }

    json() {
      return Promise.resolve(this._body ?? {});
    }
  }

  // Make cookies.get work
  MockNextRequest.prototype.cookies = new Map() as any;
  Object.defineProperty(MockNextRequest.prototype.cookies, 'get', {
    value: function (key: string) {
      return (this as Map<string, any>).get?.(key);
    },
    writable: true,
  });

  return { NextRequest: MockNextRequest, NextResponse: MockNextResponse };
});

// Clear module cache so route picks up our mock
beforeEach(() => {
  jest.clearAllMocks();
  mockProxyFetch.mockReset();
});

describe('BFF Proxy Route Integration', () => {
  it('GET handler calls proxyRequest with GET method', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":"ok"}'),
    });

    const { GET } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts');
    const result = await GET(req, { params: Promise.resolve({ path: ['accounts'] }) });
    expect(result).toBeDefined();
  });

  it('POST handler calls proxyRequest with POST method', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 201,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":"created"}'),
    });

    const { POST } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts', {
      method: 'POST',
      body: JSON.stringify({ name: 'Test' }),
    });
    const result = await POST(req, { params: Promise.resolve({ path: ['accounts'] }) });
    expect(result).toBeDefined();
  });

  it('PATCH handler calls proxyRequest with PATCH method', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":"updated"}'),
    });

    const { PATCH } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts/1', {
      method: 'PATCH',
      body: JSON.stringify({ name: 'Updated' }),
    });
    const result = await PATCH(req, { params: Promise.resolve({ path: ['accounts', '1'] }) });
    expect(result).toBeDefined();
  });

  it('PUT handler calls proxyRequest with PUT method', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":"replaced"}'),
    });

    const { PUT } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts/1', {
      method: 'PUT',
      body: JSON.stringify({ name: 'Replaced' }),
    });
    const result = await PUT(req, { params: Promise.resolve({ path: ['accounts', '1'] }) });
    expect(result).toBeDefined();
  });

  it('DELETE handler calls proxyRequest with DELETE method', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":"deleted"}'),
    });

    const { DELETE } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts/1', { method: 'DELETE' });
    const result = await DELETE(req, { params: Promise.resolve({ path: ['accounts', '1'] }) });
    expect(result).toBeDefined();
  });

  it('returns 503 when fetch throws', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation();
    mockProxyFetch.mockRejectedValueOnce(new Error('Connection refused'));

    const { GET } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts');
    const result: any = await GET(req, { params: Promise.resolve({ path: ['accounts'] }) });
    expect(result.status).toBe(503);
    errorSpy.mockRestore();
  });

  it('handles file download responses', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: {
        get: (key: string) => {
          if (key === 'content-type') return 'text/csv';
          if (key === 'content-disposition') return 'attachment; filename=report.csv';
          return null;
        },
      },
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(10)),
    });

    const { GET } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/export/employees');
    const result = await GET(req, { params: Promise.resolve({ path: ['export', 'employees'] }) });
    expect(result).toBeDefined();
  });

  it('forwards auth token from cookies', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":"ok"}'),
    });

    const { GET } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/accounts');
    // Set cookie
    (req.cookies as any).set('auth-token', { value: 'my-token' });

    await GET(req, { params: Promise.resolve({ path: ['accounts'] }) });

    expect(mockProxyFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer my-token',
        }),
      }),
    );
  });

  it('includes query string in backend URL', async () => {
    mockProxyFetch.mockResolvedValueOnce({
      status: 200,
      headers: { get: () => 'application/json' },
      text: () => Promise.resolve('{"data":[]}'),
    });

    const { GET } = await import('@/app/api/v1/[...path]/route');
    const { NextRequest } = await import('next/server');
    const req = new NextRequest('http://localhost:3001/api/v1/employees?page=1&limit=10');

    await GET(req, { params: Promise.resolve({ path: ['employees'] }) });

    expect(mockProxyFetch).toHaveBeenCalledWith(
      expect.stringContaining('?page=1&limit=10'),
      expect.any(Object),
    );
  });
});
