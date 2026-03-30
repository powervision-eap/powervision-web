# Development Mode (`NEXT_PUBLIC_DEV_MODE`)

## Overview

PowerVision Web supports a development mode flag that **bypasses frontend auth checks** to streamline local development workflows. This mode is controlled by the `NEXT_PUBLIC_DEV_MODE` environment variable.

## Configuration

### Environment Variable

```env
# .env.local
NEXT_PUBLIC_DEV_MODE=true
```

When set to `true`, the frontend:

- **Skips auth middleware** on protected routes
- **Allows navigation** without valid JWT tokens
- **Disables auth context** validation in components

### Important Limitations

⚠️ **Backend auth is NEVER bypassed**

Even with `NEXT_PUBLIC_DEV_MODE=true`:

- All API requests to the backend **still require a valid JWT**
- Backend guards (`JwtAuthGuard`, `RolesGuard`, `PermissionGuard`) remain **fully active**
- Unauthorized API calls will return **401 Unauthorized**

This means you can navigate to protected pages in dev mode, but those pages will fail to load data unless you have a valid token.

## Use Cases

### ✅ When to Enable Dev Mode

1. **Frontend-only development**: Building UI components without needing backend data
2. **Layout/styling work**: Testing responsive designs across routes
3. **Route structure testing**: Verifying navigation flows without logging in repeatedly
4. **Component library work**: Developing isolated components in Storybook-like fashion

### ❌ When NOT to Use Dev Mode

1. **Integration testing**: Testing full auth flows requires real JWT validation
2. **API development**: Backend integration requires proper authentication
3. **Permission testing**: Role-based access control testing needs real JWTs with roleId claims
4. **Production-like testing**: Staging/QA environments should always have `NEXT_PUBLIC_DEV_MODE=false`

## How It Works

### Frontend Auth Middleware

```typescript
// middleware.ts
export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Dev mode bypass
  if (process.env.NEXT_PUBLIC_DEV_MODE === 'true') {
    console.warn('⚠️  Dev mode enabled: Skipping auth checks');
    return NextResponse.next();
  }

  // ... normal auth validation ...
}
```

### Component-Level Auth

```typescript
// Example: useAuth hook
export function useAuth() {
  if (process.env.NEXT_PUBLIC_DEV_MODE === 'true') {
    return {
      user: mockDevUser,
      isAuthenticated: true,
      login: () => {},
      logout: () => {},
    };
  }

  // ... normal auth logic ...
}
```

## Security Considerations

### Never Deploy with Dev Mode Enabled

Dev mode **must never be enabled** in production or staging environments:

```bash
# ✅ Correct: Production environment
NEXT_PUBLIC_DEV_MODE=false  # or omit entirely

# ❌ WRONG: Never do this in production
NEXT_PUBLIC_DEV_MODE=true
```

### Why This is Safe Locally

Dev mode is safe for local development because:

1. Backend auth guards are never bypassed
2. The flag only affects the Next.js dev server (not production builds)
3. Environment variables are build-time, not runtime (can't be toggled post-deploy)
4. CI/CD pipelines **do not** include `.env.local` files

### Verification

To verify dev mode is disabled in a build:

```bash
# Check build output
npm run build
# Inspect .next/static/chunks — NEXT_PUBLIC_DEV_MODE should be 'false' or undefined

# Check deployed environment
curl https://web.powervisioneap.com/_next/static/chunks/[main].js | grep NEXT_PUBLIC_DEV_MODE
# Should return empty or 'false'
```

## Common Workflows

### Scenario 1: Building a New Page Layout

```bash
# 1. Enable dev mode
echo "NEXT_PUBLIC_DEV_MODE=true" >> .env.local

# 2. Start dev server
npm run dev

# 3. Navigate to protected route without logging in
# Frontend allows access, but API calls will fail → use mock data or skip API calls

# 4. Disable dev mode before committing
# Remove NEXT_PUBLIC_DEV_MODE from .env.local
```

### Scenario 2: Testing Full Auth Flow (Integration)

```bash
# 1. Ensure dev mode is DISABLED
# .env.local should NOT have NEXT_PUBLIC_DEV_MODE or set it to 'false'

# 2. Start backend (required for JWT validation)
cd ../powervision-backend
npm run start:dev

# 3. Start frontend
cd ../powervision-web
npm run dev

# 4. Test login → JWT issued → protected routes accessible
# Both frontend AND backend auth are active
```

## E2E Testing

Dev mode is **automatically disabled** in E2E tests to ensure realistic behavior:

```typescript
// playwright.config.ts
export default defineConfig({
  use: {
    baseURL: 'http://localhost:3000',
    // Force dev mode off for E2E tests
    env: {
      NEXT_PUBLIC_DEV_MODE: 'false',
    },
  },
});
```

## Troubleshooting

### "Page loads but shows 401 errors"

This is expected with dev mode enabled. The frontend bypasses auth checks, but the backend still requires a valid JWT. Solutions:

1. **Disable dev mode** and login normally
2. **Use mock API responses** for frontend-only work
3. **Get a valid JWT** from the backend and store it in localStorage manually

### "Dev mode doesn't seem to work"

Check:

1. Environment variable is set correctly: `NEXT_PUBLIC_DEV_MODE=true`
2. Restart the dev server after changing `.env.local`
3. Clear Next.js cache: `rm -rf .next && npm run dev`

### "Accidentally deployed with dev mode enabled"

Immediate mitigation:

1. Redeploy with `NEXT_PUBLIC_DEV_MODE=false`
2. Verify backend guards are active (they should be)
3. Monitor audit logs for unauthorized access attempts

## Related Documentation

- [Authentication Flow](./auth-flow.md) — Full JWT lifecycle
- [RBAC Implementation](./rbac.md) — Role-based access control
- [Environment Variables](./env-vars.md) — Configuration reference
- [Security Guidelines](./security.md) — SOC 2 compliance requirements

---

**Last Updated**: Sprint 1 (Feb 2025)  
**Maintainer**: Platform Team  
**Related Issues**: Linear PV-123 (RBAC Audit), PV-124 (Dev Mode Hardening)
