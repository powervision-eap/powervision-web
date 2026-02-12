# PowerVision Web — Frontend Architecture

## System Overview

PowerVision Web is a Next.js 14 frontend for the PowerVision EAP case management system, providing a modern web interface for CMS staff (admins, managers, counselors, hotline, HR POCs). The CMS manages 98+ pages organized into 10 functional modules across accounts, employees, cases, providers, hotline, critical cases, scheduling, reports, and settings.

## High-Level Architecture

```
                    ┌─────────── INTERNET ───────────┐
                    │                                 │
               ┌────▼──────┐                         │
               │  Browser  │  HTTP/2 + TLS            │
               │   (User)  │                         │
               └────┬──────┘                         │
                    │                                 │
          ┌─────────▼──────────── Azure VNet ────────┴──────┐
          │                                                   │
          │  ┌──────────────────────────────────────────┐   │
          │  │       Next.js 14 Frontend (AKS)          │   │
          │  │                                           │   │
          │  │  ┌────────────┐  ┌────────────────────┐ │   │
          │  │  │   Pages    │  │    Components      │ │   │
          │  │  │  (98+)     │  │   (UI + Logic)     │ │   │
          │  │  └────────────┘  └────────────────────┘ │   │
          │  │         ↓                    ↓            │   │
          │  │  ┌──────────────────────────────────────┐ │   │
          │  │  │  Zustand Stores (auth, ui)           │ │   │
          │  │  └──────────────────────────────────────┘ │   │
          │  │         ↓                                  │   │
          │  │  ┌──────────────────────────────────────┐ │   │
          │  │  │   API Client (Axios)                 │ │   │
          │  │  │  • Interceptors: auth, 401 refresh   │ │   │
          │  │  │  • httpOnly cookies                  │ │   │
          │  │  │  • Credential: include               │ │   │
          │  │  └──────────────────────────────────────┘ │   │
          │  │         ↓                                  │   │
          │  │  ┌──────────────────────────────────────┐ │   │
          │  │  │   Middleware (Route Protection)      │ │   │
          │  │  │  • RBAC checks                       │ │   │
          │  │  │  • Security headers (CSP, HSTS)      │ │   │
          │  │  └──────────────────────────────────────┘ │   │
          │  └──────────────────────────────────────────┘   │
          │                                                   │
          │  ┌──────────────────────────────────────────┐   │
          │  │   Azure Services                         │   │
          │  │  • Blob Storage (images)                │   │
          │  │  • SignalR (real-time) — TODO            │   │
          │  │  • Application Insights (telemetry) — TODO │   │
          │  │  • Entra ID (SSO) — TODO                │   │
          │  └──────────────────────────────────────────┘   │
          └─────────────────────────────────────────────────┘
                            ↓
          ┌─────────────────────────────────────────────┐
          │   PowerVision Backend API (NestJS + Fastify) │
          │   NEXT_PUBLIC_API_URL (167 REST endpoints)  │
          └─────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 14 (App Router) | Server + Client components, built-in routing |
| Language | TypeScript 5.x (strict) | Type safety, no `any` |
| Styling | Tailwind CSS + Design Tokens | Utility-first, design system consistency |
| State Mgmt | Zustand + persistence middleware | Light-weight global state (auth, UI) |
| Forms | React Hook Form + Zod | Declarative forms, runtime validation |
| HTTP Client | Axios | API requests, interceptors, auth refresh |
| UI Components | Radix UI + 22 custom components | Accessible base + design-system components |
| Testing | Jest + React Testing Library + Playwright | Unit, component, E2E tests |
| Container | Docker (standalone) | Deployment artifact |
| Cloud Deploy | Azure App Service / AKS | Kubernetes orchestration (2-20 pods) |

## Project Structure

```
src/
  app/                         # Next.js App Router (SSR / Server Components)
    (auth)/                    # Route group: public pages
      login/                   # Email/password login
      otp/                     # OTP verification
      forgot-password/         # Password reset request
      reset-password/          # Password reset form
    (dashboard)/               # Route group: protected pages (98+ pages)
      layout.tsx               # Dashboard layout (sidebar, nav, footer)
      dashboard/               # Root dashboard page
        accounts/              # Account management (5 pages)
          page.tsx             # List
          new/page.tsx         # Create
          [id]/page.tsx        # Details
          [id]/contracts/      # Contracts view
          [id]/headcount/      # Headcount history
          [id]/pocs/           # Points of contact
          [id]/program-scope/  # Service scope
        employees/             # Employee directory (6 pages)
          page.tsx             # List
          new/page.tsx         # Create/import
          [id]/page.tsx        # Details
          [id]/approve/        # Approval workflow
          bulk-upload/         # Bulk CSV import
          upload-results/      # Import status
          pending/             # Pending approvals
        cases/                 # Case management (6 pages)
          page.tsx             # List
          new/page.tsx         # Create
          [id]/page.tsx        # Details + notes
        critical-cases/        # Risk flagging (3 pages)
          page.tsx             # Dashboard
          create/page.tsx      # Flag case
          [id]/assess/page.tsx # Risk assessment
        hotline/               # Call logging (8 pages)
          page.tsx             # Dashboard
          call-history/        # Search calls
          call-log/            # Log new call
          link-case/           # Case linking
          quick-booking/       # Session booking
          quick-register/      # Employee registration
          search/              # Employee search
          exceptions/          # Late-logged calls
        providers/             # Counselor management (7 pages)
          page.tsx             # List
          new/page.tsx         # Create
          [id]/page.tsx        # Profile
          [id]/schedule/       # Availability
          [id]/cases/          # Assigned cases
          [id]/cases/[cid]/notes/ # Case notes
          [id]/sessions/       # Session history/log
        scheduling/            # Session scheduling (3 pages)
          page.tsx             # Schedule view
          new/page.tsx         # Create session
          assign/page.tsx      # Assign provider
        reports/               # Analytics (7 pages)
          page.tsx             # Main dashboard
          account/page.tsx     # Account report
          engagement/page.tsx  # Engagement metrics
          utilization/         # Service utilization
          utilization-detailed/# Detailed breakdown
          surveys/page.tsx     # Satisfaction surveys
          survey-results/      # Survey analysis
        settings/              # Admin config (16+ pages)
          profile/page.tsx     # User profile
          change-password/     # Password management
          2fa/page.tsx         # MFA settings
          security/            # Security settings
            ip-whitelist/      # IP restriction
            sessions/          # Active sessions
          preferences/         # User preferences
            notifications/     # Email preferences
            appearance/        # UI preferences
          notifications/       # Notification config (account)
            email-templates/   # Email setup
            push-config/       # Push notifications
          audit-logs/page.tsx  # Audit trail
          branding/page.tsx    # Account branding
          email-templates/     # Email templates
          assessments/         # Assessment config
          hr-dashboard/        # HR-specific dashboard
        users/                 # User management (2 pages)
          page.tsx             # List
          invite/page.tsx      # Create/invite
    api/                       # BFF routes (Backend For Frontend)
      auth/                    # Login, logout, refresh, profile
      health/                  # Health check
  components/
    ui/                        # Design system components (22 base)
      Button.tsx               # Primary, secondary, danger, outline, ghost variants
      Input.tsx                # Text, email, password, number, date
      Textarea.tsx             # Multi-line text
      Select.tsx               # Dropdown with search
      Checkbox.tsx             # Toggle
      Switch.tsx               # Toggle switch
      Badge.tsx                # Status labels
      Avatar.tsx               # User avatars + fallback
      Dialog.tsx               # Modal dialog
      Tabs.tsx                 # Tab navigation
      DropdownMenu.tsx         # Context menus
      Tooltip.tsx              # Hover tooltips
      Loading.tsx              # Spinner + skeleton
      Container.tsx            # Layout container
      Card.tsx                 # Card with header, content, footer
      CardHeader.tsx           # Card title/description
      CardTitle.tsx            # h2 card title
      CardContent.tsx          # Card body
      Table.tsx                # Data table + pagination
      PageHeader.tsx           # Page title + description + actions
      TextLink.tsx             # Inline links (with arrow variant)
      CardLink.tsx             # Clickable card
      NavLink.tsx              # Active nav item
    forms/                     # Form components
      LoginForm.tsx            # Email/password form
      OtpForm.tsx              # OTP input
      AccountForm.tsx          # Account CRUD
      EmployeeForm.tsx         # Employee CRUD
      CaseForm.tsx             # Case CRUD
      ProviderForm.tsx         # Provider CRUD
    tables/                    # Data table components
      AccountsTable.tsx        # Accounts listing
      EmployeesTable.tsx       # Employees listing
      CasesTable.tsx           # Cases listing
      SessionsTable.tsx        # Sessions listing
    layouts/                   # Layout wrappers
      DashboardLayout.tsx      # Sidebar, nav, main content
      AuthLayout.tsx           # Auth page layout (centered)
    modules/                   # Feature-specific components
      accounts/                # Account module
      employees/               # Employee module
      cases/                   # Case module
      etc.
  hooks/                       # Custom React hooks
    useAuth.ts                 # Get user, login, logout from auth-store
    usePagination.ts           # Pagination logic
    useFormErrors.ts           # Form error handling
    useAsync.ts                # Async data fetching
    useLocalStorage.ts         # Browser storage
  lib/
    api.ts                     # Axios instance with interceptors
    auth.ts                    # RBAC permissions map, role checks
    session.ts                 # Cookie session utilities
    validators.ts              # Zod schemas (users, accounts, employees, etc.)
  stores/
    auth-store.ts              # Zustand: user, isAuthenticated, login(), logout(), sessionTimeout
    ui-store.ts                # Zustand: toasts, sidebar visibility
  types/
    index.ts                   # All TypeScript interfaces (User, Account, Employee, etc.)
  styles/
    design-system.ts           # Design tokens (colors, spacing, typography)
    globals.css                # Tailwind setup
  middleware.ts                # Route protection, security headers
  config.ts                    # App config (API_URL, APP_ENV, feature flags)
```

## Directory Architecture

### App Router (Next.js 14)

The `src/app/` directory uses Next.js App Router conventions with route groups:

- **(auth)/** — Public routes: `/login`, `/otp`, `/forgot-password`, `/reset-password`
- **(dashboard)/** — Protected routes: `/dashboard/*` (requires JWT + RBAC)
- **api/** — BFF routes: `/api/auth/*`, `/api/health`

Route protection enforced in `middleware.ts` based on JWT presence + RBAC rules in `lib/auth.ts`.

### Components

**ui/** — 22 design system components (Button, Input, Select, Dialog, Table, Card, etc.)
- All use Radix UI primitives or HTML semantics
- Styled with Tailwind CSS + design tokens from `styles/design-system.ts`
- Props interface exported for component composition
- `'use client'` markers for interactive components

**forms/** — Feature-specific form components with React Hook Form + Zod
- One form per entity type (LoginForm, AccountForm, EmployeeForm, etc.)
- Validation via Zod schemas in `lib/validators.ts`
- Error display + loading states

**tables/** — Data tables with pagination
- Sorting, filtering, search functionality
- API integration via Zustand store or `useEffect` + axios

**layouts/** — Layout wrappers
- DashboardLayout: Sidebar + header + main content
- AuthLayout: Centered, minimal layout

**modules/** — Feature-specific components organized by domain
- `modules/accounts/` — Account listing, detail, CRUD
- `modules/employees/` — Employee directory, approval, bulk upload
- `modules/cases/` — Case listing, detail, notes, critical case management
- etc.

### Stores (Zustand)

**auth-store.ts** — Global authentication state
- `user` — Current user object (name, email, role, permissions)
- `isAuthenticated` — JWT token present
- `actions` — `login()`, `logout()`, `verifyOtp()`, `forgotPassword()`, `resetPassword()`, `changePassword()`
- Middleware: Persist only `lastActivity` timestamp for HIPAA session timeout (15min)

**ui-store.ts** — Global UI state
- `toasts` — Toast notifications (success, error, info, warning)
- `sidebarOpen` — Sidebar visibility toggle
- `actions` — `addToast()`, `removeToast()`, `toggleSidebar()`

### Lib

**api.ts** — Axios HTTP client
- Base URL: `process.env.NEXT_PUBLIC_API_URL` (default: `http://localhost:3000`)
- Request interceptor: Add `credentials: 'include'` (send cookies)
- Response interceptor: 401 → auto-refresh token → retry or redirect to `/login`
- Handles JSON serialization + error formatting

**auth.ts** — Authentication + RBAC
- RBAC permissions map: 6 roles × module access matrix
- `hasRole(role)` — Check if user has role
- `hasPermission(module, action)` — Check if user can perform action
- Roles: `admin`, `manager`, `coordinator`, `provider`, `hotline`, `hr_poc`

**session.ts** — Cookie-based session utilities
- `getSession()` — Read JWT from httpOnly cookies
- `setSession(token)` — Write JWT (handled by backend)
- `clearSession()` — Remove cookies (logout)

**validators.ts** — Zod schemas for runtime validation
- User, Account, Employee, Case, Provider, etc.
- Form validation before submission
- Type inference: `type User = z.infer<typeof userSchema>`

### Styles

**design-system.ts** — Design tokens (TypeScript constants)
```typescript
export const colors = {
  primary: {
    50: '#F0F9F5',
    600: '#1B7B3D',  // Brand green
    950: '#0B2E1B',
  },
  secondary: {
    50: '#F9FAFB',   // Light neutral
    900: '#111827',  // Dark text
  },
};

export const spacing = { xs: '0.25rem', sm: '0.5rem', ... };
export const shadows = { ... };
export const typography = { ... };
```

**globals.css** — Tailwind setup + global styles

## Middleware (Route Protection + Security Headers)

```typescript
// src/middleware.ts
- Check JWT presence on (dashboard)/* routes
- Redirect unauthenticated to /login
- Add security headers: HSTS, CSP, X-Frame-Options, X-Content-Type-Options
- DEV_MODE flag: Bypass auth in development (configurable)
```

## Authentication Flow

### Login (Email + Password + OTP)

```
1. /login — EmailPasswordForm
2. POST /api/auth/login → { email, password }
3. Backend returns: { otpRequired: true, tempToken? }
4. /otp — OtpForm
5. POST /api/auth/verify-mfa → { email, otp }
6. Backend returns: { accessToken, refreshToken, user }
7. Store JWT in httpOnly cookies (secure, samesite=strict)
8. Update auth-store: isAuthenticated = true, user = {...}
9. Redirect to /dashboard
```

### Token Refresh (Auto on 401)

```
1. Axios interceptor detects 401 response
2. POST /api/auth/refresh → Refresh token from cookies
3. Backend returns: { accessToken, refreshToken }
4. Axios retries original request with new token
5. If refresh fails → Redirect to /login
```

### Session Timeout (HIPAA: 15min inactivity)

```
1. auth-store tracks lastActivity
2. On user action (click, type, etc.): Update lastActivity
3. Background interval checks: Date.now() - lastActivity > 15min
4. If expired: Clear auth-store, redirect to /login
5. Show warning modal before timeout: "Session expires in 5min"
```

### Entra ID SSO (CMS Staff) — TODO

```
1. /login — "Sign in with Microsoft" button
2. GET /auth/entra/login → Redirect to Microsoft login
3. Microsoft → Callback with auth code
4. Backend exchanges code for JWT
5. Set cookies + redirect to /dashboard
```

## State Management (Zustand)

All global state uses Zustand stores with TypeScript types:

```typescript
// auth-store.ts
type AuthStore = {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials) => Promise<void>;
  logout: () => void;
  updateUser: (user) => void;
};

// Create store with persistence for lastActivity
const useAuthStore = create<AuthStore>(
  persist(
    (set) => ({...}),
    { name: 'auth-store', pick: ['lastActivity'] }
  )
);
```

**No Redux.** No React Context for global state. Zustand is lightweight and performant for the scope.

## Data Fetching Strategy

### Server Components (Pages)

```typescript
// src/app/(dashboard)/dashboard/accounts/page.tsx
export default async function AccountsPage() {
  const accounts = await fetch(`${API_URL}/accounts`, {
    headers: { 'Authorization': `Bearer ${token}` },
    credentials: 'include',
  }).then(r => r.json());

  return <AccountsTable data={accounts} />;
}
```

- Direct API calls in Server Components
- No need for `useEffect` or loading states in server component itself
- Streaming with `<Suspense>` for partial page load

### Client Components (Interactive UI)

```typescript
// src/components/forms/LoginForm.tsx
'use client';

export function LoginForm() {
  const { login } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await login(data);
      router.push('/dashboard');
    } catch (error) {
      // Handle error, show toast
    } finally {
      setIsLoading(false);
    }
  };

  return <form onSubmit={handleSubmit(onSubmit)}>...</form>;
}
```

- `'use client'` for interactive features
- Zustand stores for global state
- API calls via Axios in `lib/api.ts`
- Always show loading + error states

### Current State: ALL MOCK DATA

Pages are built with hardcoded mock data. **Next phase**: Replace mock data with API calls.

Mock data pattern:
```typescript
const mockAccounts = [
  { id: '1', name: 'Acme Corp', ... },
  { id: '2', name: 'Beta Inc', ... },
];
```

## Design System (v2.0 — January 2026)

All frontend UI follows strict design system rules:

### Color Palette

```
Primary (Brand Green): primary-50 → primary-950
  primary-600 = #1B7B3D (official brand color)
Secondary (Neutrals):  secondary-50 → secondary-950 (NEVER gray-*)
Semantic:              success-*, danger-*, warning-*, info-*
```

### Border & Radius Standards

```
rounded-lg (8px)    — Checkboxes, small interactive elements
rounded-xl (16px)   — Buttons, inputs, nav items, badges, tooltips
rounded-2xl (24px)  — Cards, modals, dialogs, stat cards
border-2            — Standard border width (NEVER border or border-1)
```

### Text Styles

```
text-secondary-900  — Headings, titles (dark)
text-secondary-700  — Body text (medium)
text-secondary-500  — Descriptions, secondary (light)
text-secondary-400  — Placeholders, disabled (lighter)
text-primary-600    — Links, active states (green)
```

### Interactive Components (Decision Tree)

**Does the action navigate to a URL?**

- YES → Use Link component
  - Inline text? → `<TextLink>`
  - With arrow? → `<TextLink variant="arrow">`
  - Clickable card? → `<CardLink>`
  - Navigation menu? → `<NavLink>`
  - Back button? → `<Button variant="ghost" asChild><Link>`

- NO → Use `<Button>`
  - Primary action? → `<Button>`
  - Secondary action? → `<Button variant="outline">`
  - Icon-only? → `<Button size="icon">`
  - Danger action? → `<Button variant="danger">`

### Component Patterns

**Card**
```tsx
<div className="bg-white rounded-2xl border-2 border-secondary-100 p-6
  hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10
  transition-all duration-200">
  {content}
</div>
```

**Button (Primary)**
```tsx
<Button className="rounded-xl border-2 shadow-sm shadow-primary-600/25
  hover:shadow-lg hover:shadow-primary-600/40 transition-all">
  Click me
</Button>
```

**Input**
```tsx
<Input className="rounded-xl border-2 border-secondary-200
  focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20" />
```

### Page Structure Template

```tsx
<div className="space-y-8">
  {/* Page Header */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
    <div>
      <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">
        Title
      </h1>
      <p className="mt-1 text-secondary-500">Description</p>
    </div>
    <div className="flex gap-3">{actions}</div>
  </div>

  {/* Stats Grid (Optional) */}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
    {statCards}
  </div>

  {/* Main Content */}
  <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
    {content}
  </div>
</div>
```

## Backend API Integration

The frontend consumes the NestJS backend (167 REST endpoints). Base URL: `NEXT_PUBLIC_API_URL`.

### Key Endpoint Groups

| Module | Endpoints | Pages |
|--------|-----------|-------|
| Auth | 11 endpoints | Login, OTP, password reset |
| Accounts | 11 endpoints | Account CRUD, contracts, POCs, headcount |
| Employees | 8 endpoints | Employee directory, approval, bulk upload |
| Cases | 10 endpoints | Case management, notes, critical cases |
| Sessions | 13 endpoints | Scheduling, attendance, assignment |
| Providers | 7 endpoints | Counselor profiles, availability |
| Hotline | 12 endpoints | Call logging, search, booking |
| Critical Cases | 15 endpoints | Risk flagging, safety plans |
| Reports | 8 endpoints | Dashboards, utilization, exports |
| Assessments | 7 endpoints | Templates, scoring, results |
| Roles | 7 endpoints | RBAC management |
| Email Templates | 5 endpoints | Template editor |
| Surveys | 3 endpoints | Satisfaction surveys |
| Content | 6 endpoints | FAQs, EAP scope |
| Import | 3 endpoints | Bulk employee upload |
| Export | 3 endpoints | CSV/XLSX/PDF downloads |
| Audit | 1 endpoint | Audit trail |

Full endpoint reference: See backend `docs/API/endpoints.md`

## RBAC (Role-Based Access Control)

**6 CMS Roles:**

| Role | Modules | Permissions |
|------|---------|-------------|
| admin | All | Create, Read, Update, Delete (C, R, U, D) |
| manager | Accounts, Employees, Cases, Sessions, Providers, Reports | R, U (limited) |
| coordinator | Employees, Cases, Sessions | R, U (own module) |
| provider | Cases, Sessions | R (own cases/sessions) |
| hotline | Hotline, Employees, Cases | R, C (limited) |
| hr_poc | Employees, Reports (HR) | R, U (HR data) |

Role checks in:
- **middleware.ts** — Page-level access control (route guards)
- **lib/auth.ts** — Module-level permission checks
- Backend controllers — Endpoint-level @Roles() decorators

Current UI state: Hard-coded for admin role (no server-side RBAC enforcement yet).

## Azure Integration

### Services Used by Frontend

| Azure Service | Frontend Usage | Status |
|---------------|----------------|--------|
| App Service / AKS | Deployment target | Ready (Docker) |
| Blob Storage | Image URLs (`*.blob.core.windows.net`) | Ready (next.config) |
| SignalR | Real-time chat/notifications | **TODO** |
| Application Insights | Telemetry (page views, errors) | **TODO** |
| Entra ID | SSO login (CMS staff) | **TODO** |

### Environment Variables

```bash
# Public (visible to browser)
NEXT_PUBLIC_API_URL=http://localhost:3000          # Backend URL
NEXT_PUBLIC_APP_ENV=development                     # development|staging|production
NEXT_PUBLIC_SIGNALR_URL=                            # Azure SignalR endpoint (TODO)

# Server-only (.env.local)
BACKEND_API_URL=http://localhost:3000               # BFF proxy target
SESSION_SECRET=dev-secret-key
API_SECRET_KEY=dev-api-key

# Optional: Azure (TODO)
AZURE_AD_CLIENT_ID=
AZURE_AD_CLIENT_SECRET=
AZURE_AD_TENANT_ID=
AZURE_AD_REDIRECT_URI=
```

## Compliance & Security

### HIPAA (Health Insurance Portability and Accountability Act)

- **Session Timeout** — 15min inactivity (stored in auth-store, enforced client-side)
- **No PII in URLs** — Patient names, medical info never in query params
- **Encryption** — HTTPS/TLS for all requests
- **Audit Trail** — Backend logs all mutations automatically

### SOC 2 Type II

- **Audit Logging** — All actions logged to backend
- **Access Controls** — RBAC + JWT auth enforced
- **Encryption** — TLS in transit, httpOnly cookies for tokens
- **Monitoring** — Application Insights (TODO)

### Philippine Data Privacy Act (RA 10173)

- **Consent** — Data privacy consent required (mobile app)
- **Retention** — Employee records 5yr, sessions 7yr, audit logs 3yr
- **Breach Notification** — Backend handles (frontend displays alerts)

### Security Headers (middleware.ts)

```
Strict-Transport-Security: max-age=31536000           # HSTS
Content-Security-Policy: default-src 'self'           # CSP
X-Frame-Options: DENY                                  # Clickjacking
X-Content-Type-Options: nosniff                        # MIME sniffing
```

### Password Requirements

- 8+ characters
- Upper + lower + number + special character
- No common patterns

### MFA (Multi-Factor Authentication)

- OTP (6-digit TOTP) sent via email/SMS
- Required for login on high-security roles (admin, manager)

## Coding Standards

### TypeScript

- **Strict mode** enabled, no `any`
- **Zod** for runtime validation, type inference
- **Named exports** for components
- **Props interface** above component in same file

```typescript
interface UserFormProps {
  user?: User;
  onSubmit: (data: User) => Promise<void>;
  isLoading?: boolean;
}

export function UserForm({ user, onSubmit, isLoading }: UserFormProps) {
  // ...
}
```

### Components

- **Server Components by default** (mark `'use client'` only when needed)
- **Named function components** (not arrow)
- **Props destructuring** at function signature
- **No inline JSX logic** — extract to separate components/hooks

```typescript
// Good
export function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

// Bad
export const Button = ({ label, onClick }) => (
  <button onClick={onClick}>{label}</button>
);
```

### Data Fetching

```typescript
// Server Component
async function AccountsPage() {
  const accounts = await fetch(`${API_URL}/accounts`).then(r => r.json());
  return <AccountsTable data={accounts} />;
}

// Client Component
'use client';
export function AccountForm() {
  const [isLoading, setIsLoading] = useState(false);
  const handleSubmit = async (data) => {
    setIsLoading(true);
    try {
      await apiClient.post('/accounts', data);
      // Show success toast
    } catch (error) {
      // Show error toast
    } finally {
      setIsLoading(false);
    }
  };
}
```

### Forms (React Hook Form + Zod)

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountSchema } from '@/lib/validators';

export function AccountForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(accountSchema),
  });

  const onSubmit = async (data) => {
    await apiClient.post('/accounts', data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('name')} />
      {errors.name && <span>{errors.name.message}</span>}
    </form>
  );
}
```

## Critical Rules

### NEVER do these:

- **NEVER use `gray-*`** — Use `secondary-*` for all neutral colors
- **NEVER use `border` or `border-1`** — Use `border-2` (standard width)
- **NEVER use `rounded-md`** — Use `rounded-xl` (16px) or `rounded-2xl` (24px)
- **NEVER store tokens in localStorage** — Use httpOnly cookies only (secure, samesite=strict)
- **NEVER put PII in URLs** — No email/patient name in query params (SOC 2 + HIPAA)
- **NEVER hard delete** — UI shows "Archive" (backend handles soft delete)
- **NEVER skip loading states** — Show skeleton/spinner during API calls
- **NEVER skip error handling** — Catch API errors, show user-friendly toast messages

### ALWAYS do these:

- **ALWAYS use design system tokens** — Colors, spacing, shadows from `design-system.ts`
- **ALWAYS validate forms with Zod** — Before submission, check shape + constraints
- **ALWAYS use typed API responses** — Parse with Zod schemas (no `any`)
- **ALWAYS include RBAC checks** — On pages and actions
- **ALWAYS use Server Components by default** — Add `'use client'` only for interactivity
- **ALWAYS audit-log sensitive actions** — Backend logs automatically (frontend just calls endpoints)
- **ALWAYS handle 401 responses** — Auto-refresh via Axios interceptor

## Testing

### Unit Tests (Jest + React Testing Library)

```typescript
// src/components/ui/Button.spec.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders and handles click', async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);

    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### E2E Tests (Playwright)

```typescript
// e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test('user can login with email and password', async ({ page }) => {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'user@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');

  await expect(page).toHaveURL('/otp');
});
```

Commands:
```bash
npm run test              # Jest unit tests
npm run test:e2e          # Playwright E2E tests
npm run test:e2e:headed   # Run with browser visible
```

## Docker

```dockerfile
# Multi-stage build
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

Build + Run:
```bash
docker build -t powervision-web:latest .
docker run -p 3001:3000 --env-file .env.local powervision-web:latest
```

## Git Workflow

- **Identity** — `mikee.quimson@powervisioneap.com` / `Mikee Quimson`
- **Branches** — `feature/PV-123-description`, `fix/PV-456-bug-name`
- **Commits** — Conventional Commits (`feat(accounts): add bulk import`)
- **PRs** — Required for main, code review mandatory
- **CI** — ESLint + Jest must pass

## Related Documentation

- Backend Architecture: `../powervision-backend/docs/CODEMAPS/INDEX.md`
- Backend API Reference: `../powervision-backend/docs/API/endpoints.md`
- Backend Setup: `../powervision-backend/docs/GUIDES/setup.md`
- Backend Development: `../powervision-backend/docs/GUIDES/development.md`
- User Stories: `../reference/final/POWERVISION_USER_STORIES.md`
