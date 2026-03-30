# Development Guide - PowerVision Web

## Development Workflow

### 1. Create a Feature Branch

Always create a new branch following the naming convention:

```bash
# Feature branch
git checkout -b feature/PV-123-short-description

# Bug fix branch
git checkout -b fix/PV-456-bug-name

# Refactoring branch
git checkout -b refactor/PV-789-improve-performance

# Documentation branch
git checkout -b docs/PV-101-update-guides
```

Use the Jira ticket number (PV-XXX) and a concise description. Example: `feature/PV-42-add-case-search`

### 2. Make Your Changes

Follow the coding standards and patterns outlined in this guide and `CLAUDE.md`.

### 3. Run Tests, Lint, and Type Check

Before committing, ensure all checks pass:

```bash
# Run unit tests
npm test

# Run linter
npm run lint

# Check types
npm run type-check

# Run E2E tests (for critical flows)
npm run test:e2e
```

Fix any failures before proceeding.

### 4. Commit with Conventional Commits

Use conventional commit messages for clarity and changelog generation:

```bash
# Feature
git commit -m "feat(accounts): add bulk employee upload"

# Bug fix
git commit -m "fix(cases): prevent duplicate case creation"

# Refactoring
git commit -m "refactor(api): simplify error handling"

# Testing
git commit -m "test(users): add unit tests for role checks"

# Documentation
git commit -m "docs(setup): update environment variables"

# Chore (dependencies, config)
git commit -m "chore(deps): update tailwind to 3.4.0"
```

Commit message format:

```
type(scope): subject

Optional body with more details.
```

Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `style`, `perf`

### 5. Push and Create a Pull Request

```bash
# Push your branch
git push origin feature/PV-123-short-description

# Create PR via GitHub CLI
gh pr create --title "feat(accounts): add bulk employee upload" --body "Closes #123"
```

In the PR description:

- Link to the Jira ticket
- Explain the changes and why they're needed
- Mention any breaking changes
- Add testing instructions

### 6. Code Review and Merge

- At least one approval required before merging
- All CI checks must pass
- Squash and merge into main (unless multi-commit history is valuable)

## Git Identity

Configure your git identity for this project (use local config, not global):

```bash
# Set local config for powervision-web repo
cd powervision-web
git config user.email "mikee.quimson@powervisioneap.com"
git config user.name "Mikee Quimson"

# Verify it's set
git config user.email
git config user.name
```

## Component Patterns

### Component Anatomy

All components follow this structure:

```typescript
// components/CaseCard.tsx

interface CaseCardProps {
  caseId: string;
  clientName: string;
  status: 'open' | 'in-progress' | 'closed';
  onClick?: () => void;
}

export function CaseCard({ caseId, clientName, status, onClick }: CaseCardProps) {
  return (
    <div className="rounded-2xl border-2 border-secondary-100 p-6 hover:border-primary-200">
      <h3 className="text-lg font-semibold text-secondary-900">{clientName}</h3>
      <p className="text-secondary-600">Case ID: {caseId}</p>
      <span className={`inline-block rounded-xl px-3 py-1 text-sm font-medium ${
        status === 'open' ? 'bg-info-100 text-info-700' :
        status === 'in-progress' ? 'bg-warning-100 text-warning-700' :
        'bg-success-100 text-success-700'
      }`}>
        {status}
      </span>
      {onClick && <button onClick={onClick}>Edit</button>}
    </div>
  );
}
```

Key patterns:

- **Props interface** — Defined above component in same file
- **Named function components** — Not arrow functions
- **Destructured props** — Explicit parameter names
- **Single responsibility** — One component, one job
- **Composition** — Small, reusable pieces

### Server Components vs Client Components

**Default: Use Server Components**

Server Components are rendered on the server, reducing JavaScript sent to the browser.

```typescript
// app/cases/page.tsx
import { getCases } from '@/lib/services/cases';
import { CaseTable } from '@/components/cases/CaseTable';

export default async function CasesPage() {
  const cases = await getCases();

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Cases</h1>
      <CaseTable cases={cases} />
    </div>
  );
}
```

**Use Client Components ONLY for:**

- `useState`, `useReducer` (state management)
- `useEffect`, `useCallback`, `useMemo` (lifecycle/optimization)
- Event handlers (onClick, onChange, etc.)
- Browser APIs (localStorage, window, document)
- Interactive forms

```typescript
// components/CaseFilter.tsx
'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

export function CaseFilter() {
  const [status, setStatus] = useState<string | null>(null);
  const searchParams = useSearchParams();

  const handleFilter = (newStatus: string) => {
    setStatus(newStatus);
    // Update URL query params
  };

  return (
    <div className="flex gap-4">
      <select value={status || ''} onChange={(e) => handleFilter(e.target.value)}>
        <option value="">All statuses</option>
        <option value="open">Open</option>
        <option value="in-progress">In Progress</option>
      </select>
    </div>
  );
}
```

## Page Structure

All dashboard pages follow this consistent layout:

```typescript
// app/(dashboard)/cases/page.tsx

import { getCases } from '@/lib/services/cases';
import { CasesHeader } from '@/components/cases/CasesHeader';
import { CasesStats } from '@/components/cases/CasesStats';
import { CasesList } from '@/components/cases/CasesList';

export default async function CasesPage() {
  const [cases, stats] = await Promise.all([
    getCases(),
    getCasesStats(),
  ]);

  return (
    <div className="space-y-8">
      {/* Header: Title + Primary Action */}
      <CasesHeader />

      {/* Stats Grid: 4-column responsive grid */}
      <CasesStats stats={stats} />

      {/* Content: Main content area (tables, cards, etc.) */}
      <CasesList cases={cases} />
    </div>
  );
}
```

### Header Component

```typescript
<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
  <div>
    <h1 className="text-3xl font-bold text-secondary-900">Cases</h1>
    <p className="mt-1 text-secondary-500">Manage client cases and assessments</p>
  </div>
  <div className="flex gap-3">
    <Button variant="outline">Export</Button>
    <Button>+ New Case</Button>
  </div>
</div>
```

### Stats Grid

```typescript
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
  <StatCard title="Open Cases" value="24" trend="+2 from last week" />
  <StatCard title="In Progress" value="18" trend="-1 from last week" />
  <StatCard title="Completed" value="156" trend="3% increase" />
  <StatCard title="Avg Duration" value="14 days" trend="2 days faster" />
</div>
```

## Design System Rules (CRITICAL)

These rules MUST be followed on every component and page:

### Color Palette

```
Primary (Brand):  primary-50 → primary-950 (primary-600 = #1B7B3D)
Secondary (Gray): secondary-50 → secondary-950 (NEVER use gray-*)
Semantic:
  - success-50 → success-950 (green, for success/approved states)
  - danger-50 → danger-950 (red, for errors/archived states)
  - warning-50 → warning-950 (yellow, for warnings/pending states)
  - info-50 → info-950 (blue, for information/in-progress states)
```

### Text Colors

```typescript
// Headings and titles (dark gray)
<h1 className="text-secondary-900">Page Title</h1>

// Body text (mid gray)
<p className="text-secondary-700">Description text</p>

// Secondary text (lighter gray)
<span className="text-secondary-500">Helper text, dates, metadata</span>

// Disabled or muted (very light)
<p className="text-secondary-400">Disabled or placeholder text</p>

// Links and interactive (brand green)
<a className="text-primary-600 hover:text-primary-700">Click here</a>
```

### Borders and Radius

```typescript
// NEVER use border (1px) or border-1
// ALWAYS use border-2 (2px)
<div className="border-2 border-secondary-100">Content</div>

// NEVER use rounded-md (8px)
// ALWAYS use rounded-xl (16px) or rounded-2xl (24px)

// Small elements: rounded-lg (8px) or rounded-xl (16px)
<input className="rounded-xl border-2 border-secondary-200" />

// Cards, modals: rounded-2xl (24px)
<div className="rounded-2xl border-2 border-secondary-100">Card content</div>

// Buttons: rounded-xl (16px)
<button className="rounded-xl bg-primary-600">Action</button>
```

### Interactive Components Decision Tree

Choose the correct component type:

```
Does it navigate to a different URL or page?
├─ YES → Use Link component
│   ├─ Inline text link? → <TextLink>Click here</TextLink>
│   ├─ Link with arrow? → <TextLink variant="arrow">View all →</TextLink>
│   ├─ Clickable card? → <CardLink href="/path">Card title</CardLink>
│   ├─ Navigation menu? → <NavLink href="/path">Menu item</NavLink>
│   └─ Back button? → <Button variant="ghost" asChild><Link href="/">← Back</Link></Button>
└─ NO → Use Button component
    ├─ Primary action? → <Button>Save Changes</Button>
    ├─ Secondary action? → <Button variant="outline">Cancel</Button>
    ├─ Icon only? → <Button size="icon"><Icon /></Button>
    ├─ Danger action? → <Button variant="danger">Delete</Button>
    └─ Loading state? → <Button disabled><Spinner /> Loading</Button>
```

### Component Examples

**Card**

```typescript
<div className="rounded-2xl border-2 border-secondary-100 bg-white p-6 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/10 transition-all duration-200">
  <h3 className="text-lg font-semibold text-secondary-900">Title</h3>
  <p className="mt-2 text-secondary-600">Description</p>
</div>
```

**Button**

```typescript
<Button className="rounded-xl border-2 shadow-sm shadow-primary-600/25 hover:shadow-lg hover:shadow-primary-600/40">
  Primary Action
</Button>
```

**Input**

```typescript
<input
  className="rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20"
  placeholder="Enter text"
/>
```

**Badge**

```typescript
<span className="inline-flex items-center rounded-xl bg-primary-100 px-3 py-1 text-sm font-medium text-primary-700">
  Badge
</span>
```

## Data Fetching Patterns

### Server Component with Direct API Call

```typescript
// app/accounts/page.tsx
import { getAccounts } from '@/lib/services/accounts';
import { AccountsTable } from '@/components/accounts/AccountsTable';

export default async function AccountsPage() {
  // Fetch data on server
  const accounts = await getAccounts();

  return <AccountsTable accounts={accounts} />;
}
```

### Client Component with useEffect

```typescript
// components/CaseSearch.tsx
'use client';

import { useState, useEffect } from 'react';
import { searchCases } from '@/lib/services/cases';

export function CaseSearch() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await searchCases(query);
        setResults(data);
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(fetchResults, 300); // Debounce
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search cases..."
      />
      {loading && <div>Loading...</div>}
      {results.map((result) => (
        <div key={result.id}>{result.name}</div>
      ))}
    </div>
  );
}
```

### Zustand Store (Global State)

```typescript
// src/stores/cases-store.ts
import { create } from 'zustand';
import { getCases, createCase } from '@/lib/services/cases';

interface CasesStore {
  cases: Case[];
  loading: boolean;
  error: string | null;
  fetchCases: () => Promise<void>;
  addCase: (data: CreateCaseInput) => Promise<void>;
}

export const useCasesStore = create<CasesStore>((set) => ({
  cases: [],
  loading: false,
  error: null,

  fetchCases: async () => {
    set({ loading: true });
    try {
      const cases = await getCases();
      set({ cases, error: null });
    } catch (error) {
      set({ error: 'Failed to fetch cases' });
    } finally {
      set({ loading: false });
    }
  },

  addCase: async (data) => {
    try {
      const newCase = await createCase(data);
      set((state) => ({ cases: [...state.cases, newCase] }));
    } catch (error) {
      set({ error: 'Failed to create case' });
    }
  },
}));
```

Usage in component:

```typescript
'use client';

import { useEffect } from 'react';
import { useCasesStore } from '@/stores/cases-store';

export function CasesList() {
  const { cases, loading, fetchCases } = useCasesStore();

  useEffect(() => {
    fetchCases();
  }, []);

  if (loading) return <div>Loading...</div>;
  return <div>{cases.map((c) => <div key={c.id}>{c.name}</div>)}</div>;
}
```

### Loading States and Error Handling

ALWAYS show loading and error states:

```typescript
'use client';

import { useState, useEffect } from 'react';
import { getCases } from '@/lib/services/cases';
import { CaseSkeleton } from '@/components/loading/CaseSkeleton';
import { ErrorAlert } from '@/components/feedback/ErrorAlert';

export function CasesList() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getCases();
        setCases(data);
      } catch (err) {
        setError('Failed to load cases. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <CaseSkeleton />;
  if (error) return <ErrorAlert message={error} />;

  return <div>{cases.map((c) => <CaseCard key={c.id} case={c} />)}</div>;
}
```

## API Integration Pattern

To integrate a page with backend endpoints:

### 1. Create a Service Layer

```typescript
// src/lib/services/cases.ts
import { api } from '@/lib/api';
import { Case, PaginatedResponse, CreateCaseInput } from '@/types';
import { caseSchema } from '@/lib/validators';
import { z } from 'zod';

export const casesService = {
  list: async (params?: { page?: number; limit?: number; search?: string }) => {
    const response = await api.get<PaginatedResponse<Case>>('/cases', { params });
    // Optionally validate with Zod
    return z.array(caseSchema).parse(response.data.data);
  },

  getById: async (id: string) => {
    const response = await api.get<Case>(`/cases/${id}`);
    return caseSchema.parse(response.data);
  },

  create: async (data: CreateCaseInput) => {
    const response = await api.post<Case>('/cases', data);
    return caseSchema.parse(response.data);
  },

  update: async (id: string, data: Partial<Case>) => {
    const response = await api.patch<Case>(`/cases/${id}`, data);
    return caseSchema.parse(response.data);
  },

  archive: async (id: string) => {
    await api.delete(`/cases/${id}`);
  },

  addNote: async (caseId: string, text: string) => {
    const response = await api.post(`/cases/${caseId}/notes`, { text });
    return response.data;
  },
};
```

### 2. Validate with Zod Schemas

```typescript
// src/lib/validators.ts
import { z } from 'zod';

export const caseSchema = z.object({
  id: z.string().uuid(),
  clientId: z.string().uuid(),
  clientName: z.string().min(1),
  status: z.enum(['open', 'in-progress', 'closed']),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type Case = z.infer<typeof caseSchema>;

export const createCaseSchema = caseSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateCaseInput = z.infer<typeof createCaseSchema>;
```

### 3. Use in Server Component

```typescript
// app/(dashboard)/cases/page.tsx
import { casesService } from '@/lib/services/cases';
import { CasesList } from '@/components/cases/CasesList';

export default async function CasesPage() {
  const cases = await casesService.list();
  return <CasesList cases={cases} />;
}
```

### 4. Use in Client Component or Store

```typescript
// components/CreateCaseDialog.tsx
'use client';

import { useState } from 'react';
import { casesService } from '@/lib/services/cases';
import { useToast } from '@/hooks/useToast';

export function CreateCaseDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleCreate = async (formData: CreateCaseInput) => {
    setLoading(true);
    try {
      await casesService.create(formData);
      toast.success('Case created successfully');
      setOpen(false);
    } catch (error) {
      toast.error('Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <CreateCaseForm onSubmit={handleCreate} loading={loading} />
      </DialogContent>
    </Dialog>
  );
}
```

## Form Handling

Use React Hook Form + Zod for form validation:

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createCaseSchema, type CreateCaseInput } from '@/lib/validators';
import { casesService } from '@/lib/services/cases';
import { useToast } from '@/hooks/useToast';

export function CreateCaseForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateCaseInput>({
    resolver: zodResolver(createCaseSchema),
  });
  const { toast } = useToast();

  const onSubmit = async (data: CreateCaseInput) => {
    try {
      await casesService.create(data);
      toast.success('Case created');
    } catch (error) {
      toast.error('Failed to create case');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-secondary-900">
          Client Name
        </label>
        <input
          {...register('clientName')}
          className="mt-1 w-full rounded-xl border-2 border-secondary-200"
        />
        {errors.clientName && (
          <p className="mt-1 text-sm text-danger-600">{errors.clientName.message}</p>
        )}
      </div>

      <select {...register('status')} className="rounded-xl border-2">
        <option value="open">Open</option>
        <option value="in-progress">In Progress</option>
        <option value="closed">Closed</option>
      </select>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-xl bg-primary-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isSubmitting ? 'Creating...' : 'Create Case'}
      </button>
    </form>
  );
}
```

## Authentication and RBAC

### Roles

PowerVision has the following roles:

- `admin` — Full system access
- `manager` — Account and employee management
- `coordinator` — Case management and scheduling
- `provider` — Counselor profiles, availability, sessions
- `hotline` — Call logging and case linking
- `hr_poc` — HR point of contact, approval workflows

### Check User Role

```typescript
// src/lib/auth.ts

export function getCurrentUser(): User | null {
  const session = getSession();
  return session?.user ?? null;
}

export function hasRole(requiredRole: string | string[]): boolean {
  const user = getCurrentUser();
  if (!user) return false;
  const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  return roles.includes(user.role);
}
```

### Protect Routes

Routes are protected in `middleware.ts`. Check `CLAUDE.md` for the full configuration.

### Module-Level Permission Gating

Module permissions (e.g. `canNavigate` on `session_log`, `account_management`) are enforced
**client-side** in the dashboard layout (`src/app/(dashboard)/layout.tsx`) via a `useEffect`
redirect, NOT in Edge middleware. This is intentional:

- The JWT payload does **not** embed per-module flags. Embedding 30+ module flags would bloat
  every token.
- Calling the backend from Edge Runtime middleware adds latency to every navigation.
- The backend still enforces data-level access via `@RequirePermission` decorators regardless
  of what the frontend renders.

The client-side gate fires after the user object loads from Zustand. Admin users
(`adminAccess === true`) bypass the gate entirely.

**Route → module mapping** lives in `src/lib/route-module-map.ts`. Use `getRequiredModules(pathname)`
to look up required modules for a path (supports exact matches and sub-route prefix inheritance).

**Multi-module routes**: `/dashboard/accounts` requires EITHER `account_management` OR `eap_contract`
navigate permission (both account managers and accounting staff share this route). A user with
only `eap_contract` canNavigate will still be admitted.

**Adding a new module-gated route**:

1. Add an entry to `ROUTE_MODULE_MAP` in `src/lib/route-module-map.ts`
2. If the route should also be admin-only at middleware level, add it to `adminOnlyRoutes`
   in `src/middleware.ts`
3. Add the module to `PV_MODULES` in `src/lib/services/roles.ts` if it does not exist yet

Admin-only actions:

```typescript
'use client';

import { useAuthStore } from '@/stores/auth-store';

export function AdminPanel() {
  const { user } = useAuthStore();
  const isAdmin = user?.roleEntity?.adminAccess === true;

  if (!isAdmin) return <div>Access denied</div>;

  return <div>Admin controls here</div>;
}
```

> **Note**: There is no role string named `'admin'` in this codebase. Do not call `hasRole('admin')`
> — it evaluates to `false` for every user because no role is named `'admin'`. The canonical admin
> check is `user?.roleEntity?.adminAccess === true`; admin access is a DB-backed flag on the role
> entity, not a role string.

## Testing

### Unit Tests (Jest)

Test business logic, services, and utilities:

```typescript
// src/lib/services/__tests__/cases.spec.ts
import { casesService } from '../cases';
import { api } from '@/lib/api';

jest.mock('@/lib/api');

describe('casesService', () => {
  it('should fetch cases', async () => {
    const mockCases = [{ id: '1', name: 'Case 1' }];
    (api.get as jest.Mock).mockResolvedValue({ data: { data: mockCases } });

    const result = await casesService.list();

    expect(result).toEqual(mockCases);
    expect(api.get).toHaveBeenCalledWith('/cases', expect.any(Object));
  });

  it('should handle fetch error', async () => {
    (api.get as jest.Mock).mockRejectedValue(new Error('API error'));

    await expect(casesService.list()).rejects.toThrow('API error');
  });
});
```

### Integration Tests (Jest + MSW)

Test components with mocked API:

```typescript
// components/__tests__/CasesList.spec.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { CasesList } from '../CasesList';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';

describe('CasesList', () => {
  it('should display cases', async () => {
    server.use(
      http.get('/cases', () =>
        HttpResponse.json({
          data: [{ id: '1', name: 'Test Case' }],
        })
      )
    );

    render(<CasesList />);

    await waitFor(() => {
      expect(screen.getByText('Test Case')).toBeInTheDocument();
    });
  });

  it('should show error message on API failure', async () => {
    server.use(
      http.get('/cases', () =>
        HttpResponse.error()
      )
    );

    render(<CasesList />);

    await waitFor(() => {
      expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
    });
  });
});
```

### E2E Tests (Playwright)

Test critical user flows:

```typescript
// e2e/cases.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Cases Management', () => {
  test('should create a new case', async ({ page }) => {
    await page.goto('/cases');
    await page.click('button:has-text("+ New Case")');

    await page.fill('input[name="clientName"]', 'John Doe');
    await page.selectOption('select[name="status"]', 'open');
    await page.click('button:has-text("Create Case")');

    await expect(page.locator('text=Case created')).toBeVisible();
    await expect(page.locator('text=John Doe')).toBeVisible();
  });

  it('should search cases', async ({ page }) => {
    await page.goto('/cases');
    await page.fill('input[placeholder="Search"]', 'John');
    await page.waitForTimeout(300); // Debounce

    const rows = await page.locator('table tbody tr').count();
    expect(rows).toBeGreaterThan(0);
  });
});
```

Coverage target: **80%+ for critical paths** (services, stores, utils)

## Performance

### Server Components

Prefer Server Components for pages with static content:

```typescript
// app/dashboard/page.tsx (Server Component)
// No 'use client' directive
// Can directly query database, fetch from APIs, access secrets
// Result is sent to client as rendered HTML
```

### Dynamic Imports

Use dynamic imports for large components:

```typescript
import dynamic from 'next/dynamic';

const ReportsChart = dynamic(
  () => import('@/components/reports/ReportsChart'),
  { loading: () => <div>Loading chart...</div> }
);

export function Dashboard() {
  return <ReportsChart />;
}
```

### Image Optimization

Use Next.js Image component for all images:

```typescript
import Image from 'next/image';

<Image
  src="/logo.png"
  alt="PowerVision Logo"
  width={200}
  height={60}
  priority
/>
```

### Bundle Analysis

```bash
npm run build
npm run analyze
```

Check `.next/analyze` for bundle breakdown.

## Debugging

### VS Code Debugger

Add to `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    }
  ]
}
```

Then press F5 to start debugging.

### React DevTools Browser Extension

Install [React DevTools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) for component inspection.

### Network Tab

- Open DevTools → Network tab
- Check API requests and responses
- Verify authentication headers and cookies

### Zustand DevTools

Install [zustand-devtools-extension](https://github.com/yohamta/zustand-devtools) to inspect store state.

## Common Tasks

### Add a New Page

1. Create file in `src/app/(dashboard)/module/page.tsx`
2. Export default async or regular function
3. Add to navigation if needed

```typescript
// src/app/(dashboard)/new-module/page.tsx
import { ModuleHeader } from '@/components/new-module/ModuleHeader';
import { ModuleContent } from '@/components/new-module/ModuleContent';

export default async function NewModulePage() {
  const data = await fetchModuleData();

  return (
    <div className="space-y-8">
      <ModuleHeader />
      <ModuleContent data={data} />
    </div>
  );
}
```

### Add a New Component

1. Create in `src/components/`
2. Add TypeScript interface for props
3. Write unit tests
4. Export from component's `index.ts` if in a folder

```typescript
// src/components/module/ModuleCard.tsx
interface ModuleCardProps {
  title: string;
  description: string;
}

export function ModuleCard({ title, description }: ModuleCardProps) {
  return (
    <div className="rounded-2xl border-2 border-secondary-100 p-6">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
```

### Wire an Endpoint to Frontend

1. Check backend API docs: `../powervision-backend/docs/API/endpoints.md`
2. Create service file: `src/lib/services/module.ts`
3. Add Zod validators: `src/lib/validators.ts`
4. Replace mock data in component with service calls
5. Add loading/error states
6. Test with real backend

## Related Documentation

- **Setup Guide**: [setup.md](./setup.md)
- **CLAUDE.md**: Project architecture and design system
- **Backend API**: `../powervision-backend/docs/API/endpoints.md`
- **Backend Architecture**: `../powervision-backend/docs/CODEMAPS/INDEX.md`

---

## PowerVision-Specific Data Fetching Pattern

All Sprint 1 dashboard pages use `useEffect` + the service layer (not React Query directly). Always follow this pattern:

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

Key rules:

- **Always call via service** (`src/lib/services/`), never `api.*` directly in components
- **Double `.data`** for response envelope: `response.data.data` (backend TransformInterceptor wraps all responses)
- **`void` prefix on floating promises**: `useEffect` callbacks must be `void` or explicitly handled to satisfy the `no-floating-promises` ESLint rule

---

## useEffect Cancelled Flag Pattern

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

**Why `cancelled` flag instead of `AbortController`**: Sprint 1 service methods were built without `signal?: AbortSignal` support. The `cancelled` flag prevents React state updates on unmounted components without requiring service method signature changes. The HTTP request still completes in the background — acceptable for a CMS with no streaming responses.

**Exceptions**: `useEffect` hooks that call Zustand store actions (e.g., `fetchUser`) or make no state updates after an `await` do not need the cancelled flag.

---

## Sprint 2+: TanStack Query Pattern

For Sprint 2 pages and beyond, use **TanStack Query** (`@tanstack/react-query` v5) instead of bare `useEffect`. It provides automatic caching, background refetch, and built-in request cancellation via `AbortSignal`.

> `@tanstack/react-query` v5.28.0 is already installed and `<QueryProvider>` already wraps the app in `layout.tsx`. No install or setup needed.

### How it works

TanStack Query passes an `AbortSignal` into every `queryFn` call automatically. All service GET methods now accept an optional `signal?: AbortSignal` as their last parameter, so wiring cancellation is zero-config:

```tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { usersService } from '@/lib/services';
import type { UsersListParams } from '@/lib/api';

export function useUsersQuery(params?: UsersListParams) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: ({ signal }) => usersService.list(params, signal).then((res) => res.data),
  });
}
```

`signal` is automatically provided by TanStack Query — you **never** create or manage it yourself. When the component unmounts or the query key changes before the request completes, TanStack Query aborts the in-flight HTTP request automatically.

### Reference hook

See `src/hooks/use-users-query.ts` for the canonical example. Export new query hooks from `src/hooks/index.ts`. All Sprint 2 query hooks follow the same pattern:

1. `queryKey` — stable array that uniquely identifies the query (include all filter params)
2. `queryFn` — destructure `{ signal }` and pass it as the last arg to the service method
3. `.then(res => res.data)` — unwrap the Axios response envelope (TransformInterceptor wrapper)

### useMutation (write operations)

TanStack Query's `useMutation` does **not** pass `AbortSignal`. Mutation service methods (POST/PATCH/DELETE) are intentionally unchanged — do not add `signal` to them.

### Migration rule

- **Sprint 1 pages** — keep the `cancelled` flag pattern as-is. Do not migrate.
- **Sprint 2+ pages** — use `useQuery` / hook pattern from the start.
- **Never mix both patterns in the same component.**
