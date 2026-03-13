import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const { version } = JSON.parse(readFileSync(join(__dirname, 'package.json'), 'utf8'));

const isDev = process.env.NODE_ENV !== 'production';

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
  },

  // Enable standalone output for Docker deployment
  output: 'standalone',

  // Silence "multiple lockfiles" warning — tells Next.js standalone
  // output tracing where the true workspace root is.
  // Only set in development; in production (Docker) __dirname is /app and
  // pointing to the parent would break standalone server.js output.
  ...(isDev && { outputFileTracingRoot: join(__dirname, '../') }),

  // Strict mode for better development
  reactStrictMode: true,

  // Lint only source directories during build (exclude tests)
  eslint: {
    dirs: ['src/app', 'src/components', 'src/hooks', 'src/lib', 'src/stores', 'src/types', 'src/styles'],
  },

  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.blob.core.windows.net',
        pathname: '/**',
      },
    ],
  },

  // Security headers
  async headers() {
    return [
      // Prevent search-engine indexing of the redirect-only stub route.
      // metadata.robots on a redirect page is never rendered, so the HTTP
      // response header is the only reliable mechanism.
      {
        source: '/dashboard/users/new',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      },
      // All BFF API routes must never be cached by the browser or any
      // intermediary.  Without this, the browser can serve stale GET responses
      // (e.g. /api/auth/me, /api/v1/users) from its HTTP cache after a profile
      // update, even though the underlying fetch calls inside the route
      // handlers already use cache: 'no-store' for the Next.js Data Cache.
      {
        source: '/api/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate' },
          { key: 'Pragma', value: 'no-cache' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            // 1 year. preload omitted until production domain is submitted to hstspreload.org.
            value: 'max-age=31536000; includeSubDomains',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' https://*.blob.core.windows.net data: blob:",
              "font-src 'self'",
              "connect-src 'self' https://*.signalr.net https://*.servicebus.windows.net https://*.azure.com wss://*.signalr.net",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
              "upgrade-insecure-requests",
            ].join('; '),
          },
        ],
      },
    ];
  },

  // Disable x-powered-by header
  poweredByHeader: false,

  // Compression
  compress: true,

  // Note: ETags are intentionally left enabled (Next.js default) so that
  // static assets and public pages retain free cache-revalidation efficiency.
  // BFF API routes are protected from stale responses by the
  // Cache-Control: no-store header applied in the headers() callback above.
};

export default nextConfig;
