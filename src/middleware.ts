import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { isRouteEnabled } from '@/lib/sprint-config';

// Validate required environment variables on startup
if (!process.env.BACKEND_API_URL && process.env.NODE_ENV === 'production') {
  throw new Error('BACKEND_API_URL must be set in production');
}

// Encode the JWT secret once at module load (Edge Runtime-safe).
// Named `jwtSecretKey` (Uint8Array) to distinguish from the raw
// `process.env.JWT_SECRET` string used in the guard below.
const jwtSecretKey = new TextEncoder().encode(process.env.JWT_SECRET ?? '');

// ===========================================
// DEVELOPMENT MODE - Auth checks disabled
// Set NEXT_PUBLIC_DEV_MODE=true to bypass auth protection
// Sprint gates still apply in dev mode (change SPRINT in sprint-config.ts to test future sprints)
// ===========================================
const DEV_MODE = process.env.NEXT_PUBLIC_DEV_MODE === 'true';

// Routes that don't require authentication
const publicRoutes = [
  '/login',
  '/otp',
  '/forgot-password',
  '/reset-password',
  '/set-password',
  '/ui-kit',
];

// Routes that require authentication
const protectedRoutes = [
  '/dashboard',
  '/accounts',
  '/employees',
  '/hotline',
  '/providers',
  '/cases',
  '/scheduling',
  '/reports',
  '/settings',
  '/critical-cases',
  '/service-orders',
  '/users',
  '/notifications',
  '/search',
  '/tasks',
  '/design-system',
];

// Routes that require admin role (subset of protected).
// Note: service-codes, problem-categories, reference-data, and source-triggers are
// gated via co-located layout.tsx guards (assertPermission) rather than here,
// allowing future fine-grained module permission checks per role.
const adminOnlyRoutes = [
  '/dashboard/settings/audit-logs',
  '/dashboard/settings/branding',
  '/dashboard/settings/email-templates',
  '/dashboard/settings/roles',
  '/dashboard/users',
];

/**
 * Apply security headers to any NextResponse.
 *
 * X-Content-Type-Options, X-Frame-Options, HSTS, CSP, Referrer-Policy,
 * and Permissions-Policy are set in next.config.mjs headers() and apply
 * to all routes globally. This function adds headers that next.config.mjs
 * cannot set (middleware-only) or that need to be on every response
 * including middleware-generated redirects.
 *
 * X-XSS-Protection intentionally omitted — deprecated by OWASP.
 * Modern browsers ignore it; in IE it can introduce vulnerabilities.
 * CSP is the replacement.
 */
function withSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  // Cross-origin isolation (Spectre mitigation) — not in next.config.mjs
  res.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  res.headers.set('Cross-Origin-Resource-Policy', 'same-origin');
  return res;
}

/** Validate that JWT contains all required claims with proper types. */
function validateJwtClaims(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object') {
    console.error('JWT payload is not an object');
    return false;
  }

  const payloadObj = payload as Record<string, unknown>;
  const requiredClaims = ['sub', 'email', 'role'] as const;

  for (const claim of requiredClaims) {
    if (!(claim in payloadObj) || typeof payloadObj[claim] !== 'string' || !payloadObj[claim]) {
      console.error(`JWT missing or invalid claim: ${claim}`);
      return false;
    }
  }

  return true;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Backward compatibility: redirect old /first-login route to /set-password
  if (pathname === '/first-login' || pathname.startsWith('/first-login/')) {
    const newUrl = new URL(pathname.replace('/first-login', '/set-password'), request.url);
    return withSecurityHeaders(NextResponse.redirect(newUrl));
  }

  // Add security headers to all responses
  const response = withSecurityHeaders(NextResponse.next());

  // ===========================================
  // SPRINT GATE: Check if route is enabled in current sprint
  // This runs BEFORE auth checks to prevent direct URL access to disabled features
  // Applies in both dev and production modes
  // ===========================================
  if (pathname.startsWith('/dashboard') || pathname === '/design-system') {
    if (!isRouteEnabled(pathname)) {
      return withSecurityHeaders(NextResponse.redirect(new URL('/dashboard', request.url)));
    }
  }

  // Skip auth checks in dev mode (sprint gates still applied above)
  if (DEV_MODE) {
    return response;
  }

  // Check if path is public
  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

  // Check if path is protected
  const isProtectedRoute = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

  // Get auth token from cookie.
  // Check all three session indicators: auth-token (httpOnly, 15min),
  // pv-session (non-httpOnly, 7d), and refresh-token (httpOnly, 7d).
  // NOTE: The refresh-token fallback is DEFENSIVE-ONLY. Both pv-session and
  // refresh-token share the same 7d maxAge, so in practice a live refresh-token
  // without a pv-session cannot occur. If token lifetimes ever diverge, this
  // guard prevents a premature /login redirect when the session can still be
  // renewed on the next API call. Safe to remove once lifetimes are confirmed stable.
  const authToken = request.cookies.get('auth-token')?.value;
  const hasSession =
    authToken ||
    request.cookies.get('pv-session')?.value ||
    request.cookies.get('refresh-token')?.value;

  // Redirect authenticated users away from public routes.
  // Exception: /otp must remain accessible mid-login even with a stale session cookie —
  // the OTP page has its own guard (redirects to /login if otpRequired is false in store).
  const isOtpRoute = pathname === '/otp' || pathname.startsWith('/otp/');
  if (isPublicRoute && hasSession && !isOtpRoute) {
    return withSecurityHeaders(NextResponse.redirect(new URL('/dashboard', request.url)));
  }

  // Redirect unauthenticated users to login
  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL('/login', request.url);
    if (pathname !== '/dashboard') {
      loginUrl.searchParams.set('redirect', pathname);
    }
    return withSecurityHeaders(NextResponse.redirect(loginUrl));
  }

  // Check admin-only routes with server-side JWT role verification
  const isAdminRoute = adminOnlyRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

  // hasSession is guaranteed truthy here — the !hasSession branch above already
  // redirected unauthenticated requests before we reach this point.
  if (isAdminRoute && hasSession) {
    // Users with only a pv-session cookie (no auth-token) cannot have their JWT
    // role verified here — redirect to dashboard to let assertAdminRole() handle it.
    if (!authToken) {
      return withSecurityHeaders(NextResponse.redirect(new URL('/dashboard', request.url)));
    }

    // Fail-closed: if JWT_SECRET is not configured, deny access
    if (!process.env.JWT_SECRET) {
      console.error(
        '[Middleware] JWT_SECRET is not set — denying admin route access (fail-closed)',
      );
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return withSecurityHeaders(NextResponse.redirect(loginUrl));
    }

    try {
      // Cryptographically verify JWT signature and expiry, then check admin access flag.
      // Algorithm pinned to HS256 to prevent algorithm-confusion attacks.
      const { payload } = await jwtVerify(authToken, jwtSecretKey, { algorithms: ['HS256'] });

      // Validate required claims are present
      if (!validateJwtClaims(payload)) {
        return withSecurityHeaders(
          NextResponse.redirect(new URL('/login?session=invalid', request.url)),
        );
      }

      const decoded = payload as { role?: string; adminAccess?: boolean };
      if (!decoded.adminAccess) {
        // User doesn't have admin access - redirect to dashboard
        return withSecurityHeaders(NextResponse.redirect(new URL('/dashboard', request.url)));
      }
    } catch (error) {
      // Invalid signature, expired token, or other verification failure — redirect to login
      console.error('[Middleware] JWT verification failed:', {
        error: error instanceof Error ? error.message : String(error),
        path: pathname,
      });
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return withSecurityHeaders(NextResponse.redirect(loginUrl));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (handled separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api).*)',
  ],
};
