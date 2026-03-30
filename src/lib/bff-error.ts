import { NextRequest } from 'next/server';

/**
 * Sanitized error logging for BFF proxy routes.
 * Logs only safe metadata (method, path, errorType, timestamp) without stack traces or error objects.
 * Prevents internal details from leaking to Azure Monitor logs.
 *
 * @param context - Error context description (e.g., "Login proxy error")
 * @param request - Next.js request object
 * @param error - Optional error object (only type logged, not message/stack)
 */
export function logBffError(context: string, request: NextRequest, error?: unknown): void {
  console.error(context, {
    method: request.method,
    path: request.url,
    errorType: error instanceof Error ? error.constructor.name : typeof error,
    timestamp: new Date().toISOString(),
  });
}
