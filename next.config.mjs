import { readFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('./package.json', 'utf8'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
  },

  // Enable standalone output for Docker deployment
  output: 'standalone',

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
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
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
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' https://*.blob.core.windows.net data: blob:",
              "font-src 'self'",
              "connect-src 'self' https://*.signalr.net https://*.servicebus.windows.net https://*.azure.com wss://*.signalr.net",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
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

  // Generate ETags for caching
  generateEtags: true,
};

export default nextConfig;
