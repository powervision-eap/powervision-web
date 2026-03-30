# PowerVision Web — CMS Platform

EAP case management CMS. Next.js 14 + TypeScript + Tailwind CSS + Zustand.

## Commands

```bash
nvm use                 # Node 24.11.1
npm run dev             # Dev server (http://localhost:3001)
npm run build           # Production build (standalone output)
npm run lint            # ESLint
npm run typecheck       # tsc --noEmit
npm run test            # Jest unit tests
npm run test:e2e        # Playwright E2E tests
./scripts/deploy.sh     # Build + push + deploy to AKS (see workspace CLAUDE.md)
./scripts/deploy.sh --skip-ci --skip-trivy  # Fast deploy
```

## Architecture

- **Framework**: Next.js 14 (App Router) — **Language**: TypeScript 5.x (strict)
- **Styling**: Tailwind CSS — **State**: Zustand (auth-store, ui-store)
- **Forms**: React Hook Form + Zod — **HTTP**: Axios with auth/refresh interceptors
- **UI**: Radix UI primitives + 21 custom components in `src/components/ui/`
- **Deploy**: Docker standalone → AKS (`powervision-dev-aks`)

### Project Structure

```
src/
  app/
    (auth)/              # Login, OTP, forgot/reset password
    (dashboard)/         # Protected routes (78 pages)
    api/                 # BFF routes (auth, health, proxy)
  components/
    ui/                  # Base: Button, Input, Select, Badge, Dialog, etc.
    forms/ tables/ layouts/ modules/
  hooks/                 # Custom React hooks
  lib/
    api.ts               # Axios client (base URL, interceptors, refresh)
    auth.ts              # Session management, role checks, RBAC
    session.ts · validators.ts · sprint-config.ts
    services/            # Service layer (always call via services, never api.* directly)
  stores/
    auth-store.ts        # User, login, OTP, session timeout
    ui-store.ts          # Toasts, UI state
  types/index.ts         # All TypeScript interfaces
  middleware.ts          # Route protection, sprint gates, security headers
```

## Backend Integration

Backend runs at `BACKEND_API_URL` (default `http://localhost:3002`). Full endpoint reference: `../powervision-backend/docs/API/endpoints.md` (208 endpoints across 27 modules). Key groups: Auth (15), Users, Accounts, Cases, Sessions, Providers, Hotline, Critical Cases, Reports.

**Auth flow**: Login → OTP verify → httpOnly cookie tokens → auto-refresh on 401 → logout clears session. First-login backend response: `{ requiresPasswordChange: true, tempToken }` (handled by auth-store). First-login UI redirect: `user.isFirstLogin === true` — checked in `login/page.tsx`, `otp/page.tsx`, and `dashboard/layout.tsx`. Entra ID SSO available via `GET /auth/entra/login`.

**Response envelope**: Backend wraps every response — `{ data: T }` for singles, `{ data: T[], meta: PaginationMeta }` for lists. Always read `response.data.data`.

**Service layer** (`src/lib/services/`): Always call via service, never `api.*` directly in components.

### RBAC

All 15 roles defined in backend (case-sensitive strings). Frontend maps to page access in `middleware.ts` and `lib/auth.ts`.

- **Admin check**: Use `user?.roleEntity?.adminAccess === true` (DB-backed flag, not role-string comparison)
- **Admin timeout** (15-min): Determined by `roleEntity.adminAccess === true`. `AccountManagement_Admin` has `adminAccess: false` and gets 30-min default.
- **Counselor roles**: `import { COUNSELOR_ROLES } from '@/stores/auth-store'` — do not duplicate inline
- **`adminOnlyRoutes`** (from `middleware.ts`): audit-logs, branding, email-templates, roles, users

### Sprint Gating vs Dev Mode

| Mechanism                   | Controls                                        | Bypassed by DEV_MODE? |
| --------------------------- | ----------------------------------------------- | --------------------- |
| `isRouteEnabled(pathname)`  | Future-sprint routes → redirect to `/dashboard` | ❌ Never              |
| `NEXT_PUBLIC_DEV_MODE=true` | JWT auth check skipped                          | — it IS the bypass    |

To test a future route locally, increment `SPRINT` in `sprint-config.ts` (do not commit).

## Environment Variables

Copy `.env.example` → `.env.local`. Full annotations in `.env.example`.

Key variables:

- `NEXT_PUBLIC_DEV_MODE=true` — bypass auth locally (**NEVER true in prod**)
- `BACKEND_API_URL=http://localhost:3002` — BFF → backend
- `JWT_SECRET` — must match backend (used by middleware jose verify)
- `NEXT_PUBLIC_SIGNALR_URL` — backend SignalR negotiate endpoint
- `NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING` — Azure App Insights
- `SKIP_OTP=true` — **backend** env var (not set here) that bypasses OTP during local dev; affects the web login flow. **NEVER in staging/prod** (see `powervision-backend/.env.example`).

## Design System (v3.1)

**Source of truth**: `docs/DESIGN_SYSTEM.md`. Live reference at `http://localhost:3001/ui-kit`.

Key rules enforced everywhere:

- **Colors**: `primary-600` (#12722E) for H1–H3 + CTA. `bg-ivory` (#FFFFF0) for page bg (NEVER `bg-white`). `text-ranger` (#13290B) for body (NEVER `text-black`). `secondary-*` for neutrals (NEVER `gray-*`).
- **Typography**: H1–H3 = `font-display font-bold text-primary-600` (Philosopher). H4–H6 = `font-sans font-medium text-bronze`. Body = `font-sans text-ranger`.
- **Borders**: `border-2` always (NEVER `border`). `rounded-xl` for buttons/inputs. `rounded-2xl` for cards/modals.
- **Components**: Use `<PageHeader>` + `<PageSection>` from `@/components/ui` — enforces brand typography automatically. Import all base components from `@/components/ui` barrel.

## Critical Rules

### Password & Auth UI Patterns

These patterns are live in production — use them consistently:

- **`user.isFirstLogin`** (`AuthUser` type, `src/types/index.ts`): boolean used by `login/page.tsx`, `otp/page.tsx`, and `dashboard/layout.tsx` to redirect first-time users to `/set-password`. Always check `user.isFirstLogin` — not `requiresPasswordChange` (that's the backend API response flag, not the user object property).
- **`passwordBlocksSave`**: boolean derived from form state (`watch('newPassword')`) that disables the save/submit button while the password fails strength validation. Used in `users/page.tsx` and `users/invite/page.tsx`. Apply this pattern on any form with a password field.
- **`strongPasswordField`**: Zod schema exported from `src/lib/validators.ts` for password input fields with strength rules. Import and use in any Zod schema that includes a password: `import { strongPasswordField } from '@/lib/validators'`.
- **`getPasswordChecks(password)`**: companion utility (also in `validators.ts`) that returns per-rule pass/fail for the password strength UI indicator.
- **`inviteUserSchema` uses `roleId: z.string().uuid()`** — the invite form POSTs a UUID (`role.id`). The edit-user modal uses `role: string` (role name string) and the backend resolves it to `roleId` internally. Do NOT mix these patterns: invite → `roleId`, edit → `role`.

### NEVER:

- **NEVER commit agent work artifacts** — see workspace `CLAUDE.md` and `.claude/rules/agent-artifacts.md`
- **NEVER use `gray-*`** — use `secondary-*`
- **NEVER use `border`** — use `border-2`
- **NEVER use `rounded-md`** — use `rounded-xl` or `rounded-2xl`
- **NEVER store tokens in localStorage** — httpOnly cookies only
- **NEVER put PII in URLs** — no email/name in query params (SOC 2 + HIPAA)
- **NEVER hard delete** — UI shows "Archive" (backend handles soft delete)
- **NEVER skip loading states** — show skeleton/spinner during API calls
- **NEVER skip error handling** — catch API errors, show user-friendly messages

### ALWAYS:

- **ALWAYS use design system tokens** (see Design System section above)
- **ALWAYS validate forms with Zod** before submission
- **ALWAYS type API responses** with interfaces from `src/types/index.ts`. Zod is for form validation only — not API response parsing.
- **ALWAYS include RBAC checks** on pages and actions
- **ALWAYS use `'use client'`** on pages/components that fetch data, manage state, or handle events — virtually all dashboard pages. Server Components only for pure layout or static content.
- **ALWAYS audit-log sensitive actions** — backend logs automatically via AuditService
- **ALWAYS use `cancelled` flag pattern** in async `useEffect` hooks that update state — see `docs/GUIDES/development.md` for the full pattern

## Compliance

- **SOC 2 Type II**: Audit logging, access controls, encryption, monitoring
- **HIPAA**: PHI protection, role-dependent session timeout (admin: 15 min / non-admin: 30 min), minimum necessary access
- **RA 10173 (PH DPA)**: Consent, data retention, breach notification
- **Security headers**: HSTS, CSP, X-Frame-Options (DENY), X-Content-Type-Options, Referrer-Policy, Permissions-Policy — configured in `next.config.mjs` + `middleware.ts`

## Testing

All unit tests passing. Coverage enforced in CI.

- Test files in `src/__tests__/` mirroring source structure
- All Sprint 1 page components, BFF routes, stores, services, hooks have tests
- All `adminOnlyRoutes` have admin-allow AND non-admin-block middleware tests
- Dashboard panels that branch on `isManager` must test both paths

## Coding Standards

### TypeScript

- Strict mode, no `any`. Zod for runtime form validation, infer with `z.infer<>`.
- Named exports. Props interface above component in same file.

### Components

- `'use client'` on all data-fetching/stateful pages
- Named function components (not arrow)
- `<PageHeader>` + `<PageSection>` for all pages (brand typography enforcement)

### Data Fetching

**Sprint 1** pages use `useEffect` + service layer with a `cancelled` flag. See `docs/GUIDES/development.md` for the full pattern and async cleanup details.

**Sprint 2+** pages use **TanStack Query** (`@tanstack/react-query` v5). `<QueryProvider>` is already installed and wraps the app in `layout.tsx`. Pattern:

```tsx
// In src/hooks/use-my-query.ts
export function useMyQuery(params?: MyParams) {
  return useQuery({
    queryKey: ['my-resource', params],
    queryFn: ({ signal }) => myService.list(params, signal).then((res) => res.data),
  });
}
```

Export all Sprint 2+ query hooks from `src/hooks/index.ts`. See `src/hooks/use-users-query.ts` for the canonical example. Full docs: `docs/GUIDES/development.md#sprint-2-tanstack-query-pattern`.

Key points:

- Call services, never `api.*` directly
- Double `.data` for response envelope: `response.data.data`
- `void` prefix on floating promises in `useEffect` (Sprint 1 only)
- `signal` is passed automatically by TanStack Query — never create one manually
- **Never mix `useEffect` and `useQuery` patterns in the same component**

## Git & Deployment

- **Identity**: `mikee.quimson@powervisioneap.com` / `Mikee Quimson`
- **Branches**: `feature/PV-123-description`, `fix/PV-456-bug-name`
- **Commits**: Conventional Commits (`feat(module): description`)
- **CI**: GitHub Actions runs lint + test + security on every push. **CD is disabled** — deploy via `./scripts/deploy.sh` (see workspace CLAUDE.md).
- **Docker**: `docker build -t powervision-web:latest .` / `docker run -p 3001:3000 --env-file .env.local powervision-web:latest`

## Related Docs

- Backend API (208 endpoints): `../powervision-backend/docs/API/endpoints.md`
- Backend Architecture: `../powervision-backend/docs/CODEMAPS/INDEX.md`
- Design System (full): `docs/DESIGN_SYSTEM.md`
- Data Fetching + useEffect Patterns: `docs/GUIDES/development.md`
- User Stories: `../reference/final/POWERVISION_USER_STORIES.md`
- Azure Infrastructure: `docs/reference/azure-infrastructure.md`
