# PowerVision Web — CMS Platform

EAP (Employee Assistance Program) case management CMS. Next.js 14 + TypeScript + Tailwind CSS + Zustand.

## Commands

```bash
nvm use                 # Node 24.11.1
npm install             # Install dependencies
npm run dev             # Dev server (http://localhost:3001)
npm run build           # Production build (standalone output)
npm run lint            # ESLint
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
- **UI**: Radix UI primitives + 22 custom components
- **Deploy**: Docker standalone → Azure App Service / AKS

### Project Structure

```
src/
  app/
    (auth)/              # Login, OTP, forgot/reset password
    (dashboard)/         # Protected routes (98+ pages)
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
    auth-store.ts        # Zustand: user, login, OTP, session timeout (15min)
    ui-store.ts          # Zustand: toasts, UI state
  types/
    index.ts             # All TypeScript interfaces
  styles/
    design-system.ts     # Color palette, tokens, patterns
  middleware.ts          # Route protection + security headers
```

## Backend Integration

### Backend API

The backend runs at `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`). It provides **167 REST endpoints** across 25 NestJS modules.

### API Client (`src/lib/api.ts`)

```typescript
// Axios instance with cookie-based auth
// Request interceptor: credentials: 'include'
// Response interceptor: 401 → refresh token → retry or redirect to /login
```

### Current State: MOCK DATA → API WIRING NEEDED

All 98+ pages have UI built with hardcoded mock data. The integration work is to replace mock data with real API calls to the backend endpoints.

### Backend Endpoint Reference

Full endpoint docs: `../powervision-backend/docs/API/endpoints.md`

Key endpoint groups the CMS frontend consumes:

| Module          | Base Path            | # Endpoints | Frontend Pages                            |
| --------------- | -------------------- | ----------- | ----------------------------------------- |
| Auth            | `/auth/*`            | 11          | Login, OTP, forgot/reset password         |
| Users           | `/users/*`           | 5           | User management                           |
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

### Authentication Flow

```
1. POST /auth/login → { email, password } → 200 { otpRequired: true }
2. POST /auth/verify-mfa → { email, otp } → 200 { accessToken, refreshToken, user }
3. Tokens stored in httpOnly cookies
4. POST /auth/refresh → Auto-refresh on 401
5. POST /auth/logout → Clear session
```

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

**Admin check:** Use `Boolean(user?.roleEntity?.adminAccess ?? user?.adminAccess)` — DB-backed flag, not role-string comparison.

**Counselor roles constant:** `import { COUNSELOR_ROLES } from '@/stores/auth-store'` — do not duplicate inline.

**`adminOnlyRoutes`** (from `middleware.ts`):

- `/dashboard/settings/audit-logs`
- `/dashboard/settings/branding`
- `/dashboard/settings/email-templates`
- `/dashboard/settings/roles`
- `/dashboard/users`

## Azure Integration

### Services Used by Frontend

| Azure Service        | Frontend Usage                                           | Status                                                 |
| -------------------- | -------------------------------------------------------- | ------------------------------------------------------ |
| App Service / AKS    | Deployment target                                        | Ready (Docker standalone)                              |
| Blob Storage         | Image URLs for logos/avatars (`*.blob.core.windows.net`) | Ready (next.config remote patterns)                    |
| SignalR              | Real-time chat/notifications                             | **TODO**: Install `@microsoft/signalr` client          |
| Application Insights | Frontend telemetry                                       | **TODO**: Install `@microsoft/applicationinsights-web` |
| Entra ID             | SSO login button + callback                              | **TODO**: Wire SSO flow                                |

### Services Used Indirectly (Backend Handles)

Communication Services (email/SMS), Notification Hubs (push), Key Vault (secrets) — all handled server-side. Frontend just calls backend endpoints.

### Environment Variables

```bash
# .env.local (NEVER commit)
NEXT_PUBLIC_API_URL=http://localhost:3000       # Backend URL
NEXT_PUBLIC_APP_ENV=development                  # development | staging | production
NEXT_PUBLIC_SIGNALR_URL=                         # Azure SignalR endpoint (TODO)

# Server-only
BACKEND_API_URL=http://localhost:3000            # BFF proxy target
SESSION_SECRET=your-session-secret
API_SECRET_KEY=your-api-key

# Optional: Entra ID SSO
AZURE_AD_CLIENT_ID=
AZURE_AD_CLIENT_SECRET=
AZURE_AD_TENANT_ID=
```

### Environment Segregation (SOC 2)

Three separate environments with different `.env` files:

- **Development**: Local backend, mock Azure services
- **Staging**: Azure staging resources, test data only
- **Production**: Azure production, real data, CI/CD pipeline required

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
- **ALWAYS use typed API responses** — parse with Zod schemas
- **ALWAYS include RBAC checks** on pages and actions
- **ALWAYS use Server Components** by default (add `'use client'` only when needed)
- **ALWAYS audit-log sensitive actions** — backend logs automatically via AuditService

## Compliance Requirements

- **SOC 2 Type II**: Audit logging, access controls, encryption, monitoring
- **HIPAA**: PHI protection, 15-min session timeout, minimum necessary access
- **RA 10173 (PH DPA)**: Consent, data retention, breach notification
- **Security headers**: HSTS, CSP, X-Frame-Options, X-Content-Type-Options (configured in middleware.ts)

## Design System (v2.0 — January 2026)

**IMPORTANT:** All pages and components MUST follow these design guidelines.

### Color Palette

```
Primary (Brand Green): primary-50 → primary-950 (brand: primary-600 = #1B7B3D)
Secondary (Neutrals):  secondary-50 → secondary-950 (NEVER gray-*)
Semantic:              success-*, danger-*, warning-*, info-*
```

### Text Colors

```
text-secondary-900  — Headings, titles
text-secondary-700  — Body text
text-secondary-500  — Descriptions, secondary
text-secondary-400  — Placeholders, disabled
text-primary-600    — Links, active states
```

### Border & Radius

```
rounded-lg (8px)    — Checkboxes, small elements
rounded-xl (16px)   — Buttons, inputs, nav items, badges, tooltips
rounded-2xl (24px)  — Cards, modals, dialogs, stat cards
border-2            — Standard width (NEVER border or border-1)
```

### Component Patterns

```tsx
// Card
<div className="bg-white rounded-2xl border-2 border-secondary-100 p-6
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

```tsx
<div className="space-y-8">
  {/* Header */}
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold text-secondary-900 sm:text-3xl">Title</h1>
      <p className="mt-1 text-secondary-500">Description</p>
    </div>
    <div className="flex gap-3">{actions}</div>
  </div>

  {/* Stats Grid */}
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">{statCards}</div>

  {/* Content */}
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">{content}</div>
</div>
```

## Testing

**Current state (Sprint 1 complete):** 97 suites / 1,563 tests — all passing.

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

- Server Components by default
- `'use client'` only for: useState, useEffect, event handlers, browser APIs
- Named function components (not arrow)

### Data Fetching

- Server Components: `async function` with direct API calls
- Client Components: Zustand stores or `useEffect` with API client
- Always show loading/error states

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
