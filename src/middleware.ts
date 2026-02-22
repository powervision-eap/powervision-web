import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';
import { isRouteEnabled } from '@/lib/sprint-config';

// ===========================================
// DEVELOPMENT MODE - Auth checks disabled
// Set NEXT_PUBLIC_DEV_MODE=true to bypass auth protection
// Sprint gates still apply in dev mode (change CURRENT_SPRINT in sprint-config.ts to test future sprints)
// ===========================================
const DEV_MODE = process.env.NEXT_PUBLIC_DEV_MODE === 'true';

// Routes that don't require authentication
const publicRoutes = [
  '/login',
  '/otp',
  '/forgot-password',
  '/reset-password',
  '/first-login',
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

// Routes that require admin role (subset of protected)
const adminOnlyRoutes = [
  '/dashboard/settings/audit-logs',
  '/dashboard/settings/branding',
  '/dashboard/settings/email-templates',
  '/dashboard/users',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Add security headers to all responses
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');

  // ===========================================
  // SPRINT GATE: Check if route is enabled in current sprint
  // This runs BEFORE auth checks to prevent direct URL access to disabled features
  // Applies in both dev and production modes
  // ===========================================
  if (pathname.startsWith('/dashboard') || pathname === '/design-system') {
    if (!isRouteEnabled(pathname)) {
      const redirect = NextResponse.redirect(new URL('/dashboard', request.url));
      redirect.headers.set('X-Content-Type-Options', 'nosniff');
      redirect.headers.set('X-Frame-Options', 'DENY');
      redirect.headers.set('X-XSS-Protection', '1; mode=block');
      return redirect;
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

  // Get auth token from cookie
  const authToken = request.cookies.get('auth-token')?.value;
  const hasSession = authToken || request.cookies.get('pv-session')?.value;

  // Redirect authenticated users away from public routes.
  // Exception: /otp must remain accessible mid-login even with a stale session cookie —
  // the OTP page has its own guard (redirects to /login if otpRequired is false in store).
  const isOtpRoute = pathname === '/otp' || pathname.startsWith('/otp/');
  if (isPublicRoute && hasSession && !isOtpRoute) {
    const redirect = NextResponse.redirect(new URL('/dashboard', request.url));
    redirect.headers.set('X-Content-Type-Options', 'nosniff');
    redirect.headers.set('X-Frame-Options', 'DENY');
    redirect.headers.set('X-XSS-Protection', '1; mode=block');
    return redirect;
  }

  // Redirect unauthenticated users to login
  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL('/login', request.url);
    if (pathname !== '/dashboard') {
      loginUrl.searchParams.set('redirect', pathname);
    }
    const redirect = NextResponse.redirect(loginUrl);
    redirect.headers.set('X-Content-Type-Options', 'nosniff');
    redirect.headers.set('X-Frame-Options', 'DENY');
    redirect.headers.set('X-XSS-Protection', '1; mode=block');
    return redirect;
  }

  // Check admin-only routes with server-side JWT role verification
  const isAdminRoute = adminOnlyRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

  if (isAdminRoute && hasSession && authToken) {
    try {
      // Decode JWT and verify admin role
      const decoded = jwtDecode<{ role: string }>(authToken);
      if (!decoded.role || !['admin', 'super_admin'].includes(decoded.role)) {
        // User doesn't have admin role - redirect to dashboard
        const redirect = NextResponse.redirect(new URL('/dashboard', request.url));
        redirect.headers.set('X-Content-Type-Options', 'nosniff');
        redirect.headers.set('X-Frame-Options', 'DENY');
        redirect.headers.set('X-XSS-Protection', '1; mode=block');
        return redirect;
      }
    } catch (error) {
      // Invalid or expired token - redirect to login
      console.error('[Middleware] JWT decode failed:', {
        error: error instanceof Error ? error.message : String(error),
        path: pathname,
      });
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      const redirect = NextResponse.redirect(loginUrl);
      redirect.headers.set('X-Content-Type-Options', 'nosniff');
      redirect.headers.set('X-Frame-Options', 'DENY');
      redirect.headers.set('X-XSS-Protection', '1; mode=block');
      return redirect;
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
