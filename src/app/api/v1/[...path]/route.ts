import { NextRequest, NextResponse } from 'next/server';
import { logBffError } from '@/lib/bff-error';

const BACKEND_URL = process.env.BACKEND_API_URL || 'http://localhost:3000';

// next.config.mjs headers() does not reliably apply to App Router route
// handlers — set Cache-Control on every proxied response so the browser
// never caches auth-scoped API data (users list, audit logs, etc.).
const NO_STORE = { 'Cache-Control': 'no-store, no-cache, must-revalidate' };

/**
 * Generic BFF proxy for all data API calls.
 * Forwards /api/v1/* to the backend with auth token from httpOnly cookie.
 * Auth routes are handled separately by /api/auth/* BFF routes.
 */
async function proxyRequest(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
  method: string,
) {
  try {
    const { path } = await params;
    const backendPath = path.join('/');
    const url = new URL(request.url);
    const queryString = url.search;

    const authToken = request.cookies.get('auth-token')?.value;

    const headers: Record<string, string> = {};

    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const fetchOptions: RequestInit = {
      method,
      headers,
      // Never cache BFF proxy responses — all requests carry auth tokens and must
      // reflect live backend state. Without this, Next.js Data Cache can serve stale
      // GET responses after mutations (e.g. profile update not appearing on refresh).
      cache: 'no-store',
    };

    // Add body + Content-Type only for methods that carry a request body.
    // DELETE intentionally excluded — sending Content-Type: application/json
    // with an empty body causes NestJS to reject with 400 "Body cannot be empty".
    if (['POST', 'PATCH', 'PUT'].includes(method)) {
      const contentType = request.headers.get('content-type') || '';
      if (contentType.includes('multipart/form-data')) {
        // File upload: forward as-is so Fastify can parse the multipart body.
        // Do NOT set Content-Type manually — fetch preserves the original
        // Content-Type header (including the boundary parameter) from FormData.
        try {
          const formData = await request.formData();
          fetchOptions.body = formData;
          // Let fetch set Content-Type with boundary automatically
        } catch {
          // No multipart body — fall through
        }
      } else {
        try {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          const body = await request.json();
          fetchOptions.body = JSON.stringify(body);
          headers['Content-Type'] = 'application/json';
        } catch {
          // No body or invalid JSON — that's ok for some requests
        }
      }
    }

    const backendUrl = `${BACKEND_URL}/${backendPath}${queryString}`;
    const response = await fetch(backendUrl, fetchOptions);

    // Handle file responses (downloads, inline views, exports).
    // Detection strategy: prefer Content-Disposition header (set by every file
    // endpoint), then fall back to MIME-type matching for known binary formats.
    // This covers images, PDF, Office docs, CSV, etc. without maintaining an
    // ever-growing MIME whitelist.
    /* istanbul ignore next -- @preserve file download checks: requires real backend response */
    const contentType = response.headers.get('content-type') || '';
    const contentDisposition = response.headers.get('content-disposition') || '';
    const isFileResponse =
      contentDisposition.includes('attachment') ||
      contentDisposition.includes('inline') ||
      contentType.includes('application/octet-stream') ||
      contentType.includes('application/pdf') ||
      contentType.includes('application/vnd.openxmlformats') ||
      contentType.includes('application/vnd.ms-') ||
      contentType.includes('application/msword') ||
      contentType.startsWith('image/') ||
      contentType.includes('text/csv');

    if (isFileResponse) {
      const blob = await response.arrayBuffer();
      const fileHeaders: Record<string, string> = {
        'Content-Type': contentType || 'application/octet-stream',
      };
      if (contentDisposition) fileHeaders['Content-Disposition'] = contentDisposition;
      const contentLength = response.headers.get('content-length');
      if (contentLength) fileHeaders['Content-Length'] = contentLength;
      return new NextResponse(blob, { status: response.status, headers: fileHeaders });
    }

    const text = await response.text();

    // Forward the permissions version header when present so the frontend
    // interceptor can detect RBAC changes and reload the user's permission map.
    const pvVersionHeader = response.headers.get('x-permissions-version');
    const responseHeaders: Record<string, string> = { ...NO_STORE };
    if (pvVersionHeader) {
      responseHeaders['X-Permissions-Version'] = pvVersionHeader;
    }

    // Handle empty responses (e.g., 204 No Content from DELETE endpoints).
    // JSON.parse('') throws SyntaxError — return an empty response instead.
    if (!text) {
      return new NextResponse(null, { status: response.status, headers: responseHeaders });
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const data = JSON.parse(text);

    return NextResponse.json(data, { status: response.status, headers: responseHeaders });
  } catch (_error) {
    // nosemgrep: javascript.lang.security.audit.unsafe-formatstring.unsafe-formatstring -- method is from internal HTTP verb enum, not user input
    logBffError(`BFF proxy error [${method}]`, request, _error);
    return NextResponse.json(
      { message: 'Service unavailable' },
      { status: 503, headers: NO_STORE },
    );
  }
}

export async function GET(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context, 'GET');
}

export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context, 'POST');
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return proxyRequest(request, context, 'PATCH');
}

export async function PUT(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  return proxyRequest(request, context, 'PUT');
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  return proxyRequest(request, context, 'DELETE');
}
