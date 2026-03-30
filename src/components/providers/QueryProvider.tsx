'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useState, type ReactNode } from 'react';

// Dynamically imported so the devtools module is completely excluded from the
// production bundle — Next.js only loads this chunk when NODE_ENV=development.
const ReactQueryDevtools =
  process.env.NODE_ENV === 'development'
    ? dynamic(() =>
        import('@tanstack/react-query-devtools').then((mod) => ({
          default: mod.ReactQueryDevtools,
        })),
      )
    : () => null;

interface QueryProviderProps {
  children: ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Data considered fresh for 1 minute
            staleTime: 60 * 1000,
            // Cache data for 5 minutes
            gcTime: 5 * 60 * 1000,
            // Never retry client errors (4xx) — they indicate auth/validation failures
            // that won't resolve on retry (e.g. 401 session expiry, 403 forbidden).
            // Retry up to 3x for server errors (5xx) and network failures only.
            retry: (failureCount, error) => {
              const status = (error as { response?: { status?: number } })?.response?.status;
              if (status !== undefined && status >= 400 && status < 500) return false;
              return failureCount < 3;
            },
            // Intentional: refetch-on-focus disabled in development to avoid noisy
            // re-fetches when switching between editor and browser. Enabled in production
            // so stale data refreshes when the user returns to the tab.
            refetchOnWindowFocus: process.env.NODE_ENV === 'production',
          },
          mutations: {
            // Mutations (POST/PATCH/DELETE) are never retried. A dropped response on a
            // non-idempotent call could create duplicates if the first request actually
            // succeeded. Handle failures explicitly in each mutation's onError callback.
            retry: 0,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
