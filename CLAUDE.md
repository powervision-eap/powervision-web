# PowerVision Web — CMS Platform

EAP (Employee Assistance Program) case management CMS. Next.js 14 + TypeScript + Tailwind CSS + Zustand.

## Commands

```bash
nvm use                 # Node 24.11.1
npm install             # Install dependencies
npm run dev             # Dev server (http://localhost:3001)
npm run build           # Production build (standalone output)
npm run lint            # ESLint
npm run typecheck       # TypeScript type check (tsc --noEmit)
npm run test            # Jest unit tests
npm run test:e2e        # Playwright E2E tests
```

## Architecture

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5.x (strict mode)
- **Styling**: Tailwind CSS
- **State**: Zustand (auth-store, ui-store)
- **Forms**: React Hook Form + Zod validation
- **HTTP**: Axios with auth/refresh interceptors
- **UI**: Radix UI primitives + 21 custom components in `src/components/ui/`
- **Deploy**: Docker standalone → AKS (`powervision-dev-aks`, Standard_B2als_v2, 64 GB disk)

### Project Structure

```
src/
  app/
    (auth)/              # Login, OTP, forgot/reset password
    (dashboard)/         # Protected routes (78 pages)
      dashboard/
        accounts/        # Account management (CRUD, contracts, POCs, headcount)
        employees/       # Employee directory (CRUD, bulk upload, approval)
        cases/           # Case management (CRUD, notes)
        critical-cases/  # Risk flagging, safety plans
        hotline/         # Call logging, search, case linking
        providers/       # Counselor profiles, scheduling, sessions
        scheduling/      # Session assignment
        reports/         # Dashboards, utilization, exports
        settings/        # Admin config (branding, templates, audit, RBAC)
        users/           # User management
        service-orders/  # Phase 2 (deferred)
    api/                 # BFF routes (auth, health)
  components/
    ui/                  # Base: Button, Input, Select, Badge, Dialog, etc.
    forms/               # Form components
    tables/              # Data tables
    layouts/             # Layout wrappers
    modules/             # Feature-specific components
  hooks/                 # Custom React hooks
  lib/
    api.ts               # Axios client (base URL, interceptors, refresh)
    auth.ts              # Session management, role checks, RBAC permissions
    session.ts           # Cookie-based session utilities
    validators.ts        # Zod schemas
  stores/
    auth-store.ts        # Zustand: user, login, OTP, session timeout (admin: 15min · others: 30min · warning at 2min remaining · absolute limit: 8hr)
    ui-store.ts          # Zustand: toasts, UI state
  types/
    index.ts             # All TypeScript interfaces
  styles/
    design-system.ts     # Color palette, tokens, patterns
  middleware.ts          # Route protection, sprint gates, security headers
  lib/sprint-config.ts  # SPRINT_1_ROUTES Set + isRouteEnabled() — drives route enabled/disabled state
```

## Backend Integration

### Backend API

The backend runs at `BACKEND_API_URL` (default `http://localhost:3002`). It provides REST endpoints across 26 NestJS modules (see endpoint table below).

### API Client (`src/lib/api.ts`)

```typescript
// Axios instance with cookie-based auth
// Request interceptor: credentials: 'include'
// Response interceptor: 401 → refresh token → retry or redirect to /login
```

### API Wiring Status

Sprint 1 pages are fully wired to live backend APIs. Remaining pages (Sprint 2+) use placeholder UI — wire them to real endpoints as each sprint lands.

### Backend Endpoint Reference

Full endpoint docs: `../powervision-backend/docs/API/endpoints.md`

Key endpoint groups the CMS frontend consumes:

| Module          | Base Path            | # Endpoints | Frontend Pages                            |
| --------------- | -------------------- | ----------- | ----------------------------------------- |
| Auth            | `/auth/*`            | 15          | Login, OTP, forgot/reset password         |
| Users           | `/users/*`           | 6           | User management                           |
| Accounts        | `/accounts/*`        | 11          | Account CRUD, contracts, POCs, headcount  |
| Employees       | `/employees/*`       | 8           | Employee directory, approval, bulk upload |
| Cases           | `/cases/*`           | 10          | Case management, notes                    |
| Sessions        | `/sessions/*`        | 13          | Scheduling, provider assignment           |
| Providers       | `/providers/*`       | 7           | Counselor profiles, availability          |
| Hotline         | `/hotline/*`         | 12          | Call logging, search, booking             |
| Critical Cases  | `/critical-cases/*`  | 15          | Risk flagging, safety plans, dashboard    |
| Assessments     | `/assessments/*`     | 7           | Config, templates, results                |
| Reports         | `/reports/*`         | 8           | Dashboards, utilization, exports          |
| Roles           | `/roles/*`           | 7           | RBAC configuration                        |
| Import          | `/import/*`          | 3           | Bulk employee upload                      |
| Export          | `/export/*`          | 3           | CSV/XLSX/PDF downloads                    |
| Audit           | `/audit-logs`        | 1           | Audit trail viewer                        |
| Email Templates | `/email-templates/*` | 5           | Template editor                           |
| Surveys         | `/surveys/*`         | 3           | Satisfaction surveys                      |
| Content         | `/content/*`         | 6           | FAQs, EAP scope                           |

> **Note:** This table covers the 18 primary endpoint groups (~140 endpoints). The total across all 27 backend modules is ~208. See `../powervision-backend/docs/API/endpoints.md` for the complete reference.

### Authentication Flow

```
1. POST /api/auth/login → { email, password } → 200 { requiresOtp: true, tempToken }
1b. If response has `requiresPasswordChange: true` + `tempToken`:
    → Store `firstLoginTempToken`, redirect to `/set-password`
    → POST /api/auth/password/set-initial → { tempToken, newPassword } → 200 { data: { user } }
2. POST /api/auth/otp/verify → { tempToken, code } → 200 { data: { user } } (tokens set as httpOnly cookies)
3. Tokens stored in httpOnly cookies
4. POST /auth/refresh → Auto-refresh on 401
5. POST /auth/logout → Clear session
```

> **Note:** A `POST /auth/register` endpoint exists (rate-limited 5/min). It is used for admin-initiated user registration. Not part of the standard login flow.

CMS staff can also use Entra ID SSO: `GET /auth/entra/login` → Microsoft redirect → callback.

### RBAC Roles

All 15 backend roles (exact strings — case-sensitive):

```
Super_Admin                  InformationSystems_Admin       SystemsMaintenance_Admin
EAPCounseling_Manager        EAPCounseling_Counselor
EAPIntakeSupport_Manager     EAPIntakeSupport_Staff
AccountManagement_Admin      AccountManagement_Manager      AccountManagement_Staff
TrainingServices_Manager     TrainingServices_Staff
Accounting_Manager           Accounting_Staff
Regular_User
```

Frontend maps these to page access in `middleware.ts` and `lib/auth.ts`.

**Admin check:** Use `user?.roleEntity?.adminAccess === true` — DB-backed flag, not role-string comparison. Requires `fetchUser()` to have completed (loads `roleEntity`).

**Admin timeout** (15-min): Determined by `roleEntity.adminAccess === true` from the DB — no hardcoded role list. The backend seeds `Super_Admin`, `InformationSystems_Admin`, and `SystemsMaintenance_Admin` with `adminAccess: true`. `AccountManagement_Admin` has `adminAccess: false` in the DB seed and gets the 30-min default timeout. Timeout logic lives in `auth-store.ts → getRoleTimeoutMinutes()`.

**Counselor roles constant:** `import { COUNSELOR_ROLES } from '@/stores/auth-store'` — do not duplicate inline.

**`adminOnlyRoutes`** (from `middleware.ts`):

- `/dashboard/settings/audit-logs`
- `/dashboard/settings/branding`
- `/dashboard/settings/email-templates`
- `/dashboard/settings/roles`
- `/dashboard/users`

## Azure Integration

### Services Used by Frontend

| Azure Service        | Frontend Usage                                                                  | Status                                     |
| -------------------- | ------------------------------------------------------------------------------- | ------------------------------------------ |
| App Service / AKS    | Deployment target                                                               | ✅ Ready (Docker standalone)               |
| Blob Storage         | Image URLs for logos/avatars (`*.blob.core.windows.net`)                        | ✅ Ready (next.config remote patterns)     |
| SignalR              | Real-time notifications/chat — `src/lib/services/signalr.ts` + `SignalRContext` | ✅ Installed (`@microsoft/signalr@8`)      |
| Application Insights | Frontend telemetry — `src/lib/services/appInsights.ts`                          | ✅ Installed (`applicationinsights-web@3`) |
| Entra ID             | SSO login button + callback                                                     | ⏳ Flow wired; env vars needed in AKS      |

### Services Used Indirectly (Backend Handles)

Communication Services (email/SMS), Notification Hubs (push), Key Vault (secrets) — all handled server-side. Frontend just calls backend endpoints.

### Environment Variables

Copy `.env.example` → `.env.local` for local dev. Full annotations in `.env.example`.

```bash
# .env.local (NEVER commit)

# ── Public (browser-accessible) ───────────────────────────────
NEXT_PUBLIC_DEV_MODE=true               # bypass middleware auth locally — NEVER true in prod
NEXT_PUBLIC_APP_ENV=development         # development | staging | production
NEXT_PUBLIC_APP_VERSION=dev             # injected by CI at build time
NEXT_PUBLIC_API_URL=/api                # BFF proxy path (hardcoded in lib/api.ts — kept for docs)
NEXT_PUBLIC_SIGNALR_URL=                # backend negotiate endpoint: http://backend/api/signalr/negotiate
NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING=   # Azure App Insights connection string

# ── Server-only ───────────────────────────────────────────────
BACKEND_API_URL=http://localhost:3002   # BFF → backend (default 3002 to avoid port clash)
JWT_SECRET=                             # must match backend JWT_SECRET (used by middleware jose verify)

# SESSION_SECRET and API_SECRET_KEY are reserved for future use — not consumed by any code yet
SESSION_SECRET=
API_SECRET_KEY=

# Azure AD (optional — for admin Entra ID SSO)
AZURE_AD_CLIENT_ID=
AZURE_AD_CLIENT_SECRET=
AZURE_AD_TENANT_ID=
```

### Sprint Gating vs Dev Mode

Two independent controls in `middleware.ts`:

| Mechanism                   | Controls                                      | Bypassed by DEV_MODE?                   |
| --------------------------- | --------------------------------------------- | --------------------------------------- |
| `isRouteEnabled(pathname)`  | Future-sprint routes redirect to `/dashboard` | ❌ **Never** — gates apply even locally |
| `NEXT_PUBLIC_DEV_MODE=true` | JWT auth check is skipped (no login required) | — it IS the bypass                      |

**Implication**: You can visit any Sprint 1 route locally without logging in when `DEV_MODE=true`, but Sprint 2+ routes still redirect. To test a future route locally, increment `SPRINT` in `sprint-config.ts` (do not commit).

### Live Dev Environment

- **URL**: `https://powervision-dev-ing.southeastasia.cloudapp.azure.com`
- **ACR**: `powervisiondevacr.azurecr.io/powervision-web` (multi-arch: amd64+arm64)
- **Ingress**: ingress-nginx Helm (hostNetwork, cert-manager Let's Encrypt)
- **Monthly cost**: ~$53/mo (full stack)
- **Full infra reference**: `docs/reference/azure-infrastructure.md`

> **⚡ Azure Free Tier**: PostgreSQL B1ms is $0/mo under Azure's 12-month free tier
> (750 hrs/mo free). Subscription created Feb 2026, expires ~Feb 2027.
> After expiry, PostgreSQL adds ~$16/mo → total ~$69/mo.
> Budget alert set at $100/mo.

### Environment Segregation (SOC 2)

Three separate environments with different `.env` files:

- **Development**: Local backend, mock Azure services
- **Staging**: Azure staging resources, test data only (⏳ not yet deployed)
- **Production**: Azure production, real data, CI/CD pipeline required (⏳ not yet deployed)

## Critical Rules

### NEVER do these:

- **NEVER commit agent work artifacts** — audit reports, review summaries, verify scripts, change logs, or any file generated as an agent session side-effect. Delete them before committing. If documentation is worth keeping, write it to `docs/sessions/YYYY-MM-DD-description.md` or use a detailed git commit message instead. See `.claude/rules/agent-artifacts.md` for the full list and guidance.
- **NEVER use `gray-*`** — use `secondary-*` for all neutral colors
- **NEVER use `border`** — use `border-2` (standard width)
- **NEVER use `rounded-md`** — use `rounded-xl` (16px) or `rounded-2xl` (24px)
- **NEVER store tokens in localStorage** — use httpOnly cookies only
- **NEVER put PII in URLs** — no email/name in query params (SOC 2 + HIPAA)
- **NEVER hard delete** — UI shows "Archive" (backend handles soft delete)
- **NEVER skip loading states** — show skeleton/spinner during API calls
- **NEVER skip error handling** — catch API errors, show user-friendly messages

### ALWAYS do these:

- **ALWAYS use design system tokens** (see Design System section below)
- **ALWAYS validate forms with Zod** before submission
- **ALWAYS type API responses** with TypeScript interfaces (from `src/types/index.ts`). Zod is used for **form validation only** — not for parsing API responses.

> **Single `User` interface** lives in `@/types/index.ts`. `@/lib/api` re-exports it for backward compatibility. Always import from `@/types` for new code.

- **ALWAYS include RBAC checks** on pages and actions
- **ALWAYS use `'use client'`** on any page/component that fetches data, uses state, or handles events — virtually all dashboard pages are client components. Pure layout or static pages can be Server Components.
- **ALWAYS audit-log sensitive actions** — backend logs automatically via AuditService

## Compliance Requirements

- **SOC 2 Type II**: Audit logging, access controls, encryption, monitoring
- **HIPAA**: PHI protection, role-dependent session timeout (admin: 15 min · non-admin: 30 min), minimum necessary access
- **RA 10173 (PH DPA)**: Consent, data retention, breach notification
- **Security headers**: HSTS, CSP, X-Frame-Options (DENY), X-Content-Type-Options (nosniff), Referrer-Policy, Permissions-Policy — all configured in `next.config.mjs` `headers()`. Additional headers (COOP, CORP) set per-response in `middleware.ts`. X-XSS-Protection intentionally omitted (deprecated by OWASP; CSP is the replacement).

## Design System (v3.1 — February 2026)

**Source of truth:** `docs/DESIGN_SYSTEM.md` (v3.1, approved).  
Full live reference at `http://localhost:3001/ui-kit` when running dev server.

**IMPORTANT:** All pages and components MUST follow these design guidelines.

### Color Tokens (tailwind.config.ts)

```
Primary (Brand Green):  primary-600 = #12722E  (use for H1–H3, active states, CTA buttons)
Page background:        bg-ivory   = #FFFFF0   (NEVER bg-white)
Body text:              text-ranger = #13290B  (NEVER text-black)
Subheadings/accents:    text-bronze = #D3863A
Neutral scale:          secondary-50 → secondary-950   (NEVER gray-*)
Danger:                 text-auburn / bg-auburn = #AB2133
Success:                text-forest / bg-forest = #229944
Info/data viz:          text-moonstone = #5C9EAD
Dark panels:            bg-ranger = #13290B
Light text on dark:     text-ivory = #FFFFF0
```

### Typography Rules

```
H1–H3  → font-display font-bold text-primary-600    (Philosopher Bold, Brand Green)
H4–H6  → font-sans   font-medium text-bronze         (Roboto Medium, Bronze)
Body   → font-sans   text-ranger                      (Roboto Regular)
Labels → font-sans   text-secondary-900               (table cells, form labels)
Hints  → font-sans   text-secondary-500               (descriptions, helper text)
```

### Border & Radius

```
rounded-lg (8px)    — Checkboxes, small elements
rounded-xl (16px)   — Buttons, inputs, nav items, badges, tooltips
rounded-2xl (24px)  — Cards, modals, dialogs, stat cards
border-2            — Standard width (NEVER `border` or `border-1`)
```

### Component Patterns

```tsx
// Card — NEVER bg-white
<div className="bg-ivory rounded-2xl border-2 border-secondary-100 p-6
  hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-200">

// Button (Primary)
<Button className="rounded-xl border-2 shadow-sm shadow-primary-600/25 hover:shadow-lg">

// Input
<Input className="rounded-xl border-2 border-secondary-200
  focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20">
```

### Interactive Components (Decision Tree)

```
Navigation (goes to URL)?
├── YES → Link component
│   ├── Inline text? → <TextLink>
│   ├── "View all →"? → <TextLink variant="arrow">
│   ├── Clickable card? → <CardLink>
│   ├── Nav menu? → <NavLink>
│   └── "← Back"? → <Button variant="ghost" asChild><Link>
└── NO → <Button>
    ├── Primary? → <Button>
    ├── Secondary? → <Button variant="outline">
    ├── Icon only? → <Button size="icon">
    └── Danger? → <Button variant="danger">
```

## Page Structure Template

Use `<PageHeader>` and `<PageSection>` from `@/components/ui` — they enforce brand typography automatically.

```tsx
// ✅ Correct — uses design system components
import { PageHeader, PageSection } from '@/components/ui';

export default function MyPage() {
  return (
    <>
      <PageHeader
        title="Page Title" // Philosopher Bold, text-primary-600
        description="Subtitle" // text-secondary-500
        actions={<Button>Action</Button>}
      />
      <PageSection title="Section">{/* content */}</PageSection>
    </>
  );
}

// ❌ Wrong — raw HTML bypasses brand enforcement
<h1 className="text-2xl font-bold text-secondary-900">Title</h1>;
```

## Testing

**Current state (Sprint 1 complete):** 107 suites / 1,730 tests — all passing.

Test files live in `src/__tests__/` mirroring the source structure:

- `pages/` — page component tests (one file per Sprint 1 page)
- `api/auth/` — BFF route handler tests (one file per route)
- `api/v1/` — proxy integration tests
- `stores/` — Zustand store tests
- `services/` — service layer tests
- `lib/` — utility function tests
- `hooks/` — hook tests
- `contexts/` — context tests
- `middleware-production.test.ts` — middleware RBAC + security header tests

**Coverage requirements:**

- All Sprint 1 page components must have a `pages/*.test.tsx`
- All BFF `api/*/route.ts` files must have a corresponding `api/*/*.test.ts`
- All `adminOnlyRoutes` must have both admin-allow AND non-admin-block middleware tests
- Dashboard panels that branch on `isManager` must test both true and false

```bash
npm run test             # Run all tests (watch off in CI)
npm run test:cov         # With coverage report
```

## Coding Standards

### TypeScript

- Strict mode enabled, no `any`
- Zod for runtime validation, infer types with `z.infer<>`
- Named exports for components
- Props interface above component in same file

### Components

- `'use client'` on all pages/components that fetch data, manage state, or handle events (virtually all dashboard pages)
- Server Components only for pure layout wrappers or truly static content
- Named function components (not arrow)

### Data Fetching

All Sprint 1 pages use `useEffect` + service layer (not React Query directly). The actual pattern:

```tsx
'use client';
import { useEffect, useState } from 'react';
import { usersService } from '@/lib/services';

export default function MyPage() {
  const [data, setData] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await usersService.list({ page: 1, limit: 20 });
        setData(res.data.data); // ← double .data (TransformInterceptor envelope)
      } catch {
        setError('Failed to load');
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) return <SkeletonTableRow />;
  if (error) return <EmptyState title="Error" description={error} />;
}
```

**Service layer** (`src/lib/services/`): always call via service, never call `api.*` directly in components.

**Response envelope**: backend wraps every response — single objects in `{ data: T }`, lists in `{ data: T[], meta: PaginationMeta }`. Always read `response.data.data`.

**`void` prefix on floating promises**: `useEffect` callbacks must be `void` or explicitly handled to satisfy the no-floating-promises ESLint rule.

### useEffect Cleanup — `cancelled` Flag Pattern

All async `useEffect` hooks that update React state after an `await` MUST use the `cancelled` boolean flag pattern to prevent "state update on unmounted component" warnings:

```tsx
useEffect(() => {
  let cancelled = false;
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await someService.list({ page, limit: 10 });
      if (!cancelled) {
        setData(response.data.data);
        setMeta(response.data.meta);
      }
    } catch (err) {
      if (!cancelled) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (!cancelled) {
        setIsLoading(false);
      }
    }
  };
  void fetchData();
  return () => {
    cancelled = true;
  };
}, [page]);
```

**Why `cancelled` flag instead of `AbortController`**: The service layer methods don't currently accept `signal?: AbortSignal`. The `cancelled` flag prevents React state updates on unmounted components without requiring service method signature changes. The HTTP request still completes in the background — this is acceptable for a CMS with no streaming responses.

**Sprint 2 enhancement**: Add `signal?: AbortSignal` to all service methods for true HTTP request cancellation. Until then, use the `cancelled` flag as shown above.

**Exceptions**: useEffect hooks that call Zustand store actions (e.g., `fetchUser`) or make no state updates after an await do not need the cancelled flag.

## Git Workflow

- **Identity**: `mikee.quimson@powervisioneap.com` / `Mikee Quimson`
- **Branches**: `feature/PV-123-description`, `fix/PV-456-bug-name`
- **Commits**: Conventional Commits (`feat(module): description`)
- **PRs**: Required for all changes to main, code review mandatory
- **CI**: Must pass lint + tests before merge

## Docker

```bash
docker build -t powervision-web:latest .
docker run -p 3001:3000 --env-file .env.local powervision-web:latest
```

## Related Docs

- Backend API: `../powervision-backend/docs/API/endpoints.md`
- Backend Architecture: `../powervision-backend/docs/CODEMAPS/INDEX.md`
- User Stories: `../reference/final/POWERVISION_USER_STORIES.md`
- Service Agreement: `../reference/final/PowerVision_Service_Agreement.pdf`
- Design System PDF: `docs/PowerVision_Design_System.pdf`
