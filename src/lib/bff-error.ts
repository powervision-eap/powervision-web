import { NextRequest } from 'next/server';

/**
 * Sanitized error logging for BFF proxy routes.
 * Logs only safe metadata (path, timestamp) without stack traces or error objects.
 * Prevents internal details from leaking to Azure Monitor logs.
 *
 * @param context - Error context description (e.g., "Login proxy error")
 * @param request - Next.js request object
 */
export function logBffError(context: string, request: NextRequest): void {
  console.error(context, {
    path: request.url,
    timestamp: new Date().toISOString(),
  });
}
