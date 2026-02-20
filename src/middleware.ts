import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ===========================================
// DEVELOPMENT MODE - Auth checks disabled
// Set NEXT_PUBLIC_DEV_MODE=true to bypass auth protection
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

  // Skip auth checks in dev mode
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

  // Redirect authenticated users away from public routes
  if (isPublicRoute && hasSession) {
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

  // Check admin-only routes (role check happens client-side via RoleGuard)
  // This is a placeholder - in production, decode JWT to check role server-side
  const isAdminRoute = adminOnlyRoutes.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );

  if (isAdminRoute && hasSession) {
    // Admin role verification would happen here with JWT decode
    // For now, allow access - RoleGuard handles client-side protection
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
