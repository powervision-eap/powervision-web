# PowerVision Web — Implementation Context

> **Context Version**: 7
> **Date**: February 2026
> **Purpose**: Full implementation reference for Next.js CMS frontend integration with NestJS backend

---

## 1. Project State Summary

| Area | Status | Details |
|------|--------|---------|
| **Backend (NestJS)** | Complete | 167 endpoints, 39 entities, 25 modules, all Azure services wired |
| **Frontend (Next.js)** | UI Complete, Integration Pending | 98+ pages with mock data, 22 components, design system v2.0 |
| **User Stories** | 97 active (64 CMS, 33 Mobile) | 5 removed by client |
| **Azure** | Backend fully integrated | Frontend needs SignalR, App Insights, Entra ID SSO |

---

## 2. CMS User Story → Backend Endpoint → Frontend Page Mapping

### Sprint 1 — Login, Auth, User & Role Management

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-LOG-001-001 | Login Display | `POST /auth/login` | `/login` | Wire API |
| PV-LOG-001-002 | Password Validation | class-validator DTO | Zod schema | Wire API |
| PV-LOG-001-003 | Valid Login | JWT issued | Auth store redirect | Wire API |
| PV-LOG-001-004 | Invalid Login | Error response | Error UI in store | Wire API |
| PV-LOG-001-005 | MFA/OTP | `POST /auth/verify-mfa` | `/otp` | Wire API |
| PV-FPW-001-001 | Forgot Password | `POST /auth/forgot-password`, `POST /auth/reset-password` | `/forgot-password`, `/reset-password` | Wire API |
| PV-FTL-001-001 | Forced Password Change | First-login flag detection | `/settings/change-password` | Wire API + first-login redirect |
| PV-OUT-001-001 | Logout | `POST /auth/logout` | Auth store logout() | Wire API |
| PV-USR-001-001 | User List | `GET /users` | `/users` | Wire API |
| PV-USR-001-002 | Add User | `POST /users` | `/users/invite` | Wire API |
| PV-USR-001-003 | RBAC Config | `GET/POST /roles`, `/roles/:id/permissions` | Settings pages | Wire API |
| PV-LOG-001-006 | Account Lockout | Backend enforces (5 attempts, 15min) | Error message display | Done (backend-driven) |
| PV-LOG-001-007 | Session Timeout | Redis session check + BullMQ job | 15min timeout in auth-store | Wire API for refresh |

### Sprint 2 — Account Management, Reference Tables, Branding, Reports

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-ACM-001-001 | Account Master | `POST /accounts`, CRUD | `/accounts/new`, `/accounts` | Wire API |
| PV-ACM-001-002 | Contracts | `/accounts/:id/contracts` | `/accounts/[id]/contracts` | Wire API |
| PV-ACM-001-003 | Program Scope | `/accounts/:id/contracts/:cid/scopes` | `/accounts/[id]/program-scope` | Wire API |
| PV-ACM-001-004 | Account POCs | `/accounts/:id/pocs` | `/accounts/[id]/pocs` | Wire API |
| PV-ACM-001-005 | Headcount | `/accounts/:id/headcount-history` | `/accounts/[id]/headcount` | Wire API |
| PV-REF-001-001 | Service Codes | Service codes CRUD | Settings | Wire API |
| PV-REF-002-001 | Problem Categories | `/category-sets` CRUD | Settings | Wire API |
| PV-REF-005-001 | Provider Master | `/providers` CRUD | `/providers` | Wire API |
| PV-CMP-001-003 | Branding | Azure Blob upload + account fields | `/settings/branding` | Wire API + Blob upload |
| — | Reports Framework | `/reports/*` | `/reports` | Wire API |
| — | Summary Report | `/reports/dashboard` | `/reports/account` | Wire API |

### Sprint 3 — Employee Registration, Counselor Management, Email Templates

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-EMP-001-001 | Manual Registration | `POST /employees` | `/employees/new` | Wire API |
| PV-EMP-001-002 | Bulk Upload | `POST /import/employees` | `/employees/bulk-upload` | Wire API + file upload |
| PV-EMP-001-003 | Credential Distribution | BullMQ email queue (auto) | N/A (backend-driven) | Done |
| PV-CNS-001-001 | Counselor Profile | `GET/PATCH /providers/:id` | `/providers/[id]` | Wire API |
| PV-CNS-001-002 | Counselor Scheduling | Provider availability endpoints | `/providers/schedule` | Wire API |
| PV-EMP-001-004 | Employee Export | `GET /export/employees` | Export buttons | Wire API + download |
| PV-EML-001-001 | Email Templates | `/email-templates` CRUD | `/settings/email-templates` | Wire API |
| — | Outlook Calendar Sync | Microsoft Graph integration | Need calendar UI | Build calendar component |

### Sprint 4 — Hotline Portal

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-HOT-001-001 | Call Logging | `POST /hotline` | `/hotline/call-log` | Wire API |
| PV-HOT-001-002 | Employee Lookup | `GET /hotline/lookup-employee` | `/hotline/search` | Wire API |
| PV-HOT-001-003 | Registration During Call | `POST /hotline/:id/quick-register` | `/hotline/quick-register` | Wire API |
| PV-HOT-001-004 | Call History | `GET /hotline/call-history/:employeeId` | `/hotline/call-history` | Wire API |
| PV-HOT-001-005 | Link to Case | `POST /hotline/:id/link-case` | `/hotline/link-case` | Wire API |
| PV-HOT-001-006 | Book Session | `POST /hotline/:id/book-session` | `/hotline/quick-booking` | Wire API |
| PV-HOT-007-003 | Exceptions Report | `GET /hotline/late-logs` | `/hotline/exceptions` | Wire API |

### Sprint 5 — Provider Portal

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-PRV-001-001 | View Schedule | Provider availability + sessions | `/providers/schedule` | Wire API |
| PV-PRV-001-002 | Log Session | `POST /sessions`, complete | `/providers/sessions/log` | Wire API |
| PV-PRV-001-003 | Case Notes | Case notes CRUD | `/providers/cases/[id]/notes` | Wire API |
| PV-PRV-001-004 | Assigned Cases | `GET /cases?providerId=` | `/providers/cases` | Wire API |
| PV-PRV-001-005 | Session History | Session history with filters | `/providers/sessions/history` | Wire API |
| PV-PRV-001-006 | No-Show/Cancel | Session attendance endpoint | Session log form | Wire API |
| PV-PRV-001-007 | Max Session Validation | Contract session limit check | Warning component | Wire API + limit warning UI |

### Sprint 6 — Critical Cases, Scheduler Portal

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-CRT-001-001 | Risk Tagging | `POST /critical-cases` | `/critical-cases/create` | Wire API |
| PV-CRT-001-002 | Risk Documentation | Risk factors + safety plan | `/critical-cases/[id]/assess` | Wire API |
| PV-CRT-001-003 | Auto Notifications | BullMQ email (auto) | N/A | Done (backend-driven) |
| PV-CRT-001-004 | Dashboard | `GET /critical-cases/dashboard` | `/critical-cases` | Wire API |
| PV-SCH-001-001 | Schedule Requests | Sessions scheduling | `/scheduling` | Wire API |
| PV-SCH-001-002 | Service Orders | Phase 2 | `/service-orders` (exists) | Deferred |

### Sprint 7 — Reports & Dashboards

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-RPT-001-001 | Utilization Dashboard | `GET /reports/utilization` | `/reports/utilization` | Wire API + charts |
| PV-RPT-001-002 | Export Reports | `POST /reports/export` | Export buttons | Wire API + download |
| PV-RPT-003-001 | Detailed Utilization | `GET /reports/utilization/detailed` | `/reports/utilization-detailed` | Wire API + charts |
| PV-RPT-003-002 | Account Listing | `GET /reports/accounts/listing` | `/reports/account` | Wire API |
| US-059 | HR POC Dashboard | `GET /reports/hr-dashboard/:accountId` | `/settings/hr-dashboard` | Wire API |
| PV-RPT-006-001 | Engagement Tracking | `GET /reports/engagement` | `/reports/engagement` | Wire API + charts |

### Sprint 8 — Assessments, Audit Trail

| Story ID | Story | Backend Endpoint | Frontend Page | Integration Status |
|----------|-------|-----------------|---------------|-------------------|
| PV-FRM-001-001 | Assessment Config | `GET/PUT /assessments/account/:id/config` | `/settings/assessments` | Wire API |
| PV-AUD-001-001 | Activity Logging | `GET /audit-logs` | `/settings/audit-logs` | Wire API |
| PV-AUD-001-002 | Audit Export | Audit query + CSV/PDF | Export on audit page | Wire API + download |
| PV-AUD-001-003 | Retention Policy | BullMQ retention job | Config UI | Wire API + retention settings UI |

---

## 3. Azure Architecture Alignment

### Three-Environment Structure (SOC 2 Mandatory)

| Environment | Backend | Frontend | Database | Purpose |
|-------------|---------|----------|----------|---------|
| Development | `localhost:3000` | `localhost:3001` | Local Docker PostgreSQL | Dev + testing |
| Staging | Azure App Service (staging slot) | Azure App Service (staging slot) | Azure PostgreSQL (staging) | UAT + integration testing |
| Production | Azure App Service / AKS | Azure App Service / AKS | Azure PostgreSQL (production) | Live system |

### Azure Services Map

```
┌─────────── INTERNET ───────────┐
│                                 │
│  ┌──────────────────────┐      │
│  │ Azure Application    │      │
│  │ Gateway v2           │      │
│  │ (WAF + SSL + CORS)   │      │
│  └──────┬───────────────┘      │
│         │                       │
│    ┌────▼──── /api/* ────┐ ┌───▼── /* ───────┐
│    │ Backend (NestJS)    │ │ Frontend (Next)  │
│    │ App Service / AKS   │ │ App Service /AKS │
│    │ Port 3000           │ │ Port 3001        │
│    └────────┬────────────┘ └─────────────────┘
│             │
│    ┌────────▼────────────────────────────┐
│    │ Azure Services                       │
│    │                                      │
│    │  PostgreSQL    Redis    Blob Storage │
│    │  SignalR       Comms    Key Vault    │
│    │  Notif Hubs   Graph    App Insights │
│    └─────────────────────────────────────┘
```

### Frontend-Specific Azure Config

```bash
# next.config.mjs — Remote image patterns for Blob Storage
images: {
  remotePatterns: [
    { protocol: 'https', hostname: '*.blob.core.windows.net' }
  ]
}

# Docker — Standalone output for AKS deployment
output: 'standalone'

# Health endpoint — /api/health for liveness/readiness probes
```

---

## 4. Implementation Priority Order

### Phase 1: Auth Foundation (Must be first)
1. Wire login → `POST /auth/login`
2. Wire OTP → `POST /auth/verify-mfa`
3. Wire logout → `POST /auth/logout`
4. Wire token refresh → `POST /auth/refresh`
5. Disable DEV_MODE in middleware.ts
6. Wire forgot/reset password
7. Wire first-login forced password change

### Phase 2: Core CRUD (Sprint 1-3 stories)
8. Create API service layer (`src/lib/services/*.ts`) with typed functions per module
9. Wire Users CRUD
10. Wire Accounts CRUD + contracts + POCs + headcount
11. Wire Employees CRUD + bulk upload + approval
12. Wire Providers CRUD + scheduling
13. Wire role management + RBAC config

### Phase 3: Case Management (Sprint 4-6 stories)
14. Wire Cases CRUD + notes
15. Wire Hotline portal (all 7 stories)
16. Wire Provider portal (sessions, history, no-show)
17. Wire Critical Cases (risk tagging, safety plans, dashboard)
18. Wire Scheduling (session assignment)

### Phase 4: Reports & Advanced (Sprint 7-8 stories)
19. Install chart library (recharts) for report visualizations
20. Wire all report endpoints + dashboard stats
21. Wire export/download (CSV/XLSX/PDF)
22. Wire audit log viewer + export
23. Wire assessment configuration
24. Wire email template editor

### Phase 5: Real-Time & Polish
25. Install `@microsoft/signalr` — wire real-time notifications
26. Install `@microsoft/applicationinsights-web` — frontend telemetry
27. Wire Entra ID SSO login flow
28. Add error boundaries to all pages
29. Add loading skeletons
30. Write unit tests (Jest) + E2E tests (Playwright)

---

## 5. API Service Layer Pattern

Each module should have a typed service file:

```typescript
// src/lib/services/accounts.ts
import { api } from '@/lib/api';
import { Account, PaginatedResponse } from '@/types';

export const accountsService = {
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<Account>>('/accounts', { params }),

  getById: (id: string) =>
    api.get<Account>(`/accounts/${id}`),

  create: (data: CreateAccountDto) =>
    api.post<Account>('/accounts', data),

  update: (id: string, data: UpdateAccountDto) =>
    api.patch<Account>(`/accounts/${id}`, data),

  archive: (id: string) =>
    api.delete(`/accounts/${id}`),

  getContracts: (id: string) =>
    api.get(`/accounts/${id}/contracts`),

  getPocs: (id: string) =>
    api.get(`/accounts/${id}/pocs`),

  getHeadcount: (id: string) =>
    api.get(`/accounts/${id}/headcount-history`),
};
```

---

## 6. Testing Strategy

| Layer | Tool | Target | Coverage |
|-------|------|--------|----------|
| Unit | Jest | API service layer, Zustand stores, utils | 80%+ |
| Integration | Jest + MSW | Page components with mocked API | Key flows |
| E2E | Playwright | Login, create case, booking, reports | Critical paths |

---

## 7. Removed / Deferred Stories

These are NOT part of Phase 1 implementation:

| Story ID | Module | Reason |
|----------|--------|--------|
| PV-APR-001-001 | Approval Workflow | No HR approval needed |
| PV-APR-001-002 | Approve/Reject Registration | No HR approval needed |
| PV-SVO-001-001 | Service Order Creation | Phase 2 |
| PV-SVO-001-002 | Service Order Processing | Phase 2 |
| PV-SVO-001-003 | Service Order View/Edit | Phase 2 |
| PV-SCH-001-002 | Schedule Service Orders | Phase 2 |

Service order pages exist in the frontend (`/service-orders/*`) but should not be wired to backend in Phase 1.
