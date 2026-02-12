# Frontend API Endpoints Documentation

## Overview

This document maps all frontend pages and features to their corresponding backend API endpoints. The backend API runs at `NEXT_PUBLIC_API_URL` with a default value of `http://localhost:3000`.

### Base Configuration

- **Base URL**: `NEXT_PUBLIC_API_URL` (environment variable, default: `http://localhost:3000`)
- **Authentication**: All protected endpoints require a valid JWT token in an httpOnly cookie
- **Response Format**:
  - Paginated endpoints: `{ data: T[], meta: { total, page, pageSize, totalPages } }`
  - Single resource endpoints: Direct object response (e.g., `{ id, name, ... }`)
  - Error responses: `{ statusCode: number, message: string, error: string }`
- **Rate Limiting**: 100 requests per minute per IP address
- **HTTP Headers**:
  - `Content-Type: application/json` (POST/PATCH requests)
  - `Accept: application/json`

---

## Authentication Pages

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/login` | `/auth/login` | POST | Email + password login | Public |
| `/login` | `/auth/entra/login` | GET | Entra ID SSO redirect | Public |
| `/otp` | `/auth/verify-mfa` | POST | Verify OTP code | Public |
| `/forgot-password` | `/auth/forgot-password` | POST | Request password reset email | Public |
| `/reset-password` | `/auth/reset-password` | POST | Reset password with token | Public |
| (global interceptor) | `/auth/refresh` | POST | Auto-refresh JWT token | Authenticated |
| (global interceptor) | `/auth/logout` | POST | Clear session and JWT | Authenticated |
| (global interceptor) | `/auth/profile` | GET | Get current user profile | Authenticated |

### Authentication Request/Response Examples

**POST /auth/login**
```json
Request: { email: string, password: string }
Response: { accessToken: string, user: { id, email, name, role, ... } }
```

**POST /auth/verify-mfa**
```json
Request: { code: string }
Response: { accessToken: string, user: { ... } }
```

---

## Dashboard

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/dashboard` | `/reports/dashboard` | GET | Dashboard statistics and overview | Authenticated |

### Response Format
```json
{
  "totalCases": number,
  "activeCases": number,
  "pendingApprovals": number,
  "recentActivity": [],
  "stats": { ... }
}
```

---

## Users Module (/users)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/users` | `/users` | GET | List all users (paginated) | Admin, Manager |
| `/users/invite` | `/users` | POST | Create new user / send invite | Admin |
| `/users/[id]` | `/users/:id` | GET | Get user details | Admin, Self |
| `/users/[id]` | `/users/:id` | PATCH | Update user profile | Admin, Self |
| `/users/[id]` | `/users/:id` | DELETE | Archive user | Admin |

### Query Parameters
- **GET /users**: `page`, `pageSize`, `search`, `role`, `status`
- **GET /users/:id**: None

### Request Bodies
```json
POST /users
{
  "email": string,
  "firstName": string,
  "lastName": string,
  "role": "ADMIN" | "MANAGER" | "COUNSELOR" | "PROVIDER",
  "status": "ACTIVE" | "INACTIVE"
}

PATCH /users/:id
{
  "firstName": string,
  "lastName": string,
  "role": string,
  "status": string
}
```

---

## Accounts Module (/accounts)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/accounts` | `/accounts` | GET | List accounts (paginated) | Authenticated |
| `/accounts/new` | `/accounts` | POST | Create new account | Admin |
| `/accounts/[id]` | `/accounts/:id` | GET | Get account details | Authenticated |
| `/accounts/[id]` | `/accounts/:id` | PATCH | Update account | Admin, Account Manager |
| `/accounts/[id]` | `/accounts/:id` | DELETE | Archive account | Admin |
| `/accounts/[id]/contracts` | `/accounts/:id/contracts` | GET | List contracts for account | Authenticated |
| `/accounts/[id]/pocs` | `/accounts/:id/pocs` | GET | List points of contact | Authenticated |
| `/accounts/[id]/pocs` | `/accounts/:id/pocs` | POST | Create new POC | Admin, Account Manager |
| `/accounts/[id]/headcount` | `/accounts/:id/headcount-history` | GET | Headcount history | Authenticated |
| `/accounts/[id]/program-scope` | `/accounts/:id/contracts/:cid/scopes` | GET | List program scopes | Authenticated |
| `/accounts/[id]/program-scope` | `/accounts/:id/contracts/:cid/scopes` | POST | Create program scope | Admin, Account Manager |

### Query Parameters
- **GET /accounts**: `page`, `pageSize`, `search`, `status`
- **GET /accounts/:id/contracts**: `page`, `pageSize`
- **GET /accounts/:id/pocs**: None
- **GET /accounts/:id/headcount-history**: `startDate`, `endDate`
- **GET /accounts/:id/contracts/:cid/scopes**: `page`, `pageSize`

### Request Bodies
```json
POST /accounts
{
  "name": string,
  "industryType": string,
  "accountType": string,
  "headcount": number,
  "logo": string,
  "branding": { ... }
}

PATCH /accounts/:id
{
  "name": string,
  "logo": string,
  "headcount": number,
  "status": "ACTIVE" | "INACTIVE" | "ARCHIVED"
}

POST /accounts/:id/pocs
{
  "firstName": string,
  "lastName": string,
  "email": string,
  "phoneNumber": string,
  "role": string
}

POST /accounts/:id/contracts/:cid/scopes
{
  "serviceName": string,
  "serviceCode": string,
  "description": string,
  "startDate": ISO8601,
  "endDate": ISO8601
}
```

---

## Employees Module (/employees)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/employees` | `/employees` | GET | List all employees (paginated) | Authenticated |
| `/employees/new` | `/employees` | POST | Create new employee | Admin, Account Manager |
| `/employees/[id]` | `/employees/:id` | GET | Get employee details | Authenticated |
| `/employees/[id]` | `/employees/:id` | PATCH | Update employee | Admin, Account Manager, Self |
| `/employees/[id]` | `/employees/:id` | DELETE | Archive employee | Admin |
| `/employees/pending` | `/employees/pending` | GET | Get pending approvals | Admin, Approver |
| `/employees/[id]/approve` | `/employees/:id/approve` | PATCH | Approve registration | Admin, Approver |
| `/employees/bulk-upload` | `/import/employees` | POST | Upload CSV/XLSX | Admin, Account Manager |
| `/employees/upload-results` | `/import/jobs/:id` | GET | Get import job status | Admin, Account Manager |
| (export button) | `/export/employees` | GET | Export employees | Admin, Account Manager |

### Query Parameters
- **GET /employees**: `page`, `pageSize`, `search`, `status`, `accountId`, `department`
- **GET /employees/pending**: `page`, `pageSize`, `accountId`
- **GET /import/jobs/:id**: None
- **GET /export/employees**: `format` (csv, xlsx, pdf), `accountId`, `filters`

### Request Bodies
```json
POST /employees
{
  "firstName": string,
  "lastName": string,
  "email": string,
  "phoneNumber": string,
  "employeeId": string,
  "department": string,
  "jobTitle": string,
  "accountId": string,
  "dateOfHire": ISO8601,
  "status": "ACTIVE" | "INACTIVE" | "PENDING"
}

PATCH /employees/:id
{
  "firstName": string,
  "lastName": string,
  "phoneNumber": string,
  "department": string,
  "jobTitle": string,
  "status": string
}

PATCH /employees/:id/approve
{
  "approved": boolean,
  "notes": string
}

POST /import/employees (multipart/form-data)
{
  "file": File (CSV or XLSX),
  "accountId": string
}

GET /export/employees (returns file stream)
```

### Response Examples
```json
GET /import/jobs/:id
{
  "id": string,
  "status": "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED",
  "totalRecords": number,
  "successCount": number,
  "failureCount": number,
  "errors": [{ row: number, error: string }],
  "createdAt": ISO8601,
  "completedAt": ISO8601
}
```

---

## Cases Module (/cases)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/cases` | `/cases` | GET | List cases (paginated) | Authenticated |
| `/cases/new` | `/cases` | POST | Create new case | Authenticated |
| `/cases/[id]` | `/cases/:id` | GET | Get case details | Authenticated |
| `/cases/[id]` | `/cases/:id` | PATCH | Update case | Authenticated |
| `/cases/[id]/notes` | `/cases/:id/notes` | GET | Get case notes | Authenticated |
| `/cases/[id]/notes` | `/cases/:id/notes` | POST | Add note to case | Authenticated |
| `/cases/[id]/notes/[noteId]` | `/cases/:id/notes/:noteId` | PATCH | Edit case note | Authenticated |

### Query Parameters
- **GET /cases**: `page`, `pageSize`, `search`, `status`, `providerId`, `employeeId`, `accountId`, `createdAfter`, `createdBefore`
- **GET /cases/:id/notes**: None

### Request Bodies
```json
POST /cases
{
  "employeeId": string,
  "accountId": string,
  "subject": string,
  "description": string,
  "category": string,
  "severity": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL",
  "assignedProviderId": string,
  "status": "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED"
}

PATCH /cases/:id
{
  "subject": string,
  "description": string,
  "status": string,
  "severity": string,
  "assignedProviderId": string,
  "category": string
}

POST /cases/:id/notes
{
  "content": string,
  "isPrivate": boolean
}

PATCH /cases/:id/notes/:noteId
{
  "content": string,
  "isPrivate": boolean
}
```

---

## Critical Cases Module (/critical-cases)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/critical-cases` | `/critical-cases` | GET | List all critical cases | Admin, Crisis Manager |
| `/critical-cases` | `/critical-cases/dashboard` | GET | Critical cases dashboard | Admin, Crisis Manager |
| `/critical-cases/create` | `/critical-cases` | POST | Flag case as critical | Admin, Crisis Manager |
| `/critical-cases/[id]/assess` | `/critical-cases/:id` | GET | Get critical case details | Admin, Crisis Manager |
| `/critical-cases/[id]/assess` | `/critical-cases/:id/risk-factors` | GET | Get risk factors | Admin, Crisis Manager |
| `/critical-cases/[id]/assess` | `/critical-cases/:id/risk-factors` | POST | Update risk factors | Admin, Crisis Manager |
| `/critical-cases/[id]/assess` | `/critical-cases/:id/safety-plan` | GET | Get safety plan | Admin, Crisis Manager |
| `/critical-cases/[id]/assess` | `/critical-cases/:id/safety-plan` | POST | Update safety plan | Admin, Crisis Manager |
| (action) | `/critical-cases/:id/notify` | POST | Send crisis alert | Admin, Crisis Manager |
| (action) | `/critical-cases/:id/review` | PATCH | Mark as reviewed | Admin, Crisis Manager |
| (action) | `/critical-cases/:id/resolve` | PATCH | Resolve critical case | Admin, Crisis Manager |

### Query Parameters
- **GET /critical-cases**: `page`, `pageSize`, `status`, `severity`

### Request Bodies
```json
POST /critical-cases
{
  "caseId": string,
  "riskLevel": "HIGH" | "CRITICAL",
  "triggerReason": string
}

POST /critical-cases/:id/risk-factors
{
  "factors": [
    {
      "type": string,
      "description": string,
      "severity": string
    }
  ],
  "overallRiskScore": number
}

POST /critical-cases/:id/safety-plan
{
  "interventions": string[],
  "supportContacts": [
    {
      "name": string,
      "relationship": string,
      "phoneNumber": string
    }
  ],
  "hospitalOptions": [
    {
      "name": string,
      "address": string,
      "phoneNumber": string
    }
  ]
}

POST /critical-cases/:id/notify
{
  "recipients": string[],
  "message": string,
  "notificationType": "EMAIL" | "SMS" | "IN_APP"
}

PATCH /critical-cases/:id/review
{
  "reviewed": boolean,
  "reviewNotes": string
}

PATCH /critical-cases/:id/resolve
{
  "resolutionNotes": string,
  "resolvedAt": ISO8601
}
```

---

## Hotline Module (/hotline)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/hotline` | `/hotline` | GET | List hotline logs (paginated) | Authenticated |
| `/hotline/call-log` | `/hotline` | POST | Create new call log | Hotline Staff |
| `/hotline/search` | `/hotline/lookup-employee` | GET | Search employees | Hotline Staff |
| `/hotline/call-history` | `/hotline/call-history/:employeeId` | GET | Get employee call history | Hotline Staff |
| `/hotline/quick-register` | `/hotline/:id/quick-register` | POST | Quick register employee | Hotline Staff |
| `/hotline/link-case` | `/hotline/:id/link-case` | POST | Link call to case | Hotline Staff |
| `/hotline/quick-booking` | `/hotline/:id/book-session` | POST | Quick book session | Hotline Staff |
| `/hotline/exceptions` | `/hotline/late-logs` | GET | Get late entry logs | Admin, Hotline Manager |

### Query Parameters
- **GET /hotline**: `page`, `pageSize`, `search`, `dateFrom`, `dateTo`, `callerType`
- **GET /hotline/lookup-employee**: `query` (search term), `accountId`
- **GET /hotline/call-history/:employeeId**: `page`, `pageSize`
- **GET /hotline/late-logs**: `page`, `pageSize`, `daysLate`

### Request Bodies
```json
POST /hotline
{
  "callerId": string,
  "callerType": "EMPLOYEE" | "EXTERNAL" | "ANONYMOUS",
  "callDuration": number (seconds),
  "notes": string,
  "category": string,
  "callStartTime": ISO8601,
  "callEndTime": ISO8601
}

GET /hotline/lookup-employee
Query: { query: string, accountId: string }

POST /hotline/:id/quick-register
{
  "firstName": string,
  "lastName": string,
  "email": string,
  "phoneNumber": string,
  "employeeId": string,
  "department": string,
  "accountId": string
}

POST /hotline/:id/link-case
{
  "caseId": string
}

POST /hotline/:id/book-session
{
  "providerId": string,
  "sessionType": string,
  "preferredDate": ISO8601,
  "preferredTime": string
}
```

---

## Providers Module (/providers)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/providers` | `/providers` | GET | List providers | Admin, Scheduler |
| `/providers/new` | `/providers` | POST | Create new provider | Admin |
| `/providers/[id]` | `/providers/:id` | GET | Get provider profile | Authenticated |
| `/providers/[id]` | `/providers/:id` | PATCH | Update provider | Admin, Self |
| `/providers/schedule` | `/sessions/provider/:id/schedule` | GET | Get provider schedule | Authenticated |
| `/providers/cases` | `/cases` (filtered by providerId) | GET | Get assigned cases | Provider, Admin |
| `/providers/cases/[id]/notes` | `/cases/:id/notes` | GET/POST | Case notes | Authenticated |
| `/providers/sessions/log` | `/sessions` | POST | Create session log | Provider |
| `/providers/sessions/log` | `/sessions/:id/complete` | PATCH | Mark session complete | Provider |
| `/providers/sessions/log` | `/sessions/:id/attendance` | PATCH | Record attendance | Provider |
| `/providers/sessions/history` | `/sessions/provider/:id` | GET | Session history | Authenticated |

### Query Parameters
- **GET /providers**: `page`, `pageSize`, `search`, `specialization`, `status`, `availability`
- **GET /sessions/provider/:id/schedule**: `startDate`, `endDate`
- **GET /sessions/provider/:id**: `page`, `pageSize`, `status`, `startDate`, `endDate`

### Request Bodies
```json
POST /providers
{
  "firstName": string,
  "lastName": string,
  "email": string,
  "phoneNumber": string,
  "licenseNumber": string,
  "licenseState": string,
  "specializations": string[],
  "credentials": string,
  "background": string,
  "availability": {
    "monday": { start: string, end: string, available: boolean },
    "tuesday": { ... },
    ...
  }
}

PATCH /providers/:id
{
  "phoneNumber": string,
  "specializations": string[],
  "availability": { ... },
  "status": "ACTIVE" | "INACTIVE" | "ON_LEAVE"
}

POST /sessions
{
  "providerId": string,
  "caseId": string,
  "employeeId": string,
  "sessionType": "COUNSELING" | "COACHING" | "CRISIS_SUPPORT",
  "sessionDate": ISO8601,
  "duration": number (minutes),
  "modality": "IN_PERSON" | "PHONE" | "VIDEO"
}

PATCH /sessions/:id/complete
{
  "completedAt": ISO8601,
  "notes": string,
  "followUpRequired": boolean
}

PATCH /sessions/:id/attendance
{
  "status": "ATTENDED" | "NO_SHOW" | "CANCELLED",
  "attendanceNotes": string
}
```

---

## Scheduling Module (/scheduling)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/scheduling` | `/sessions/unscheduled` | GET | List unassigned sessions | Scheduler |
| `/scheduling/assign` | `/sessions/:id/assign` | PATCH | Assign provider to session | Scheduler |
| `/scheduling/new` | `/sessions` | POST | Create new session | Scheduler, Admin |

### Query Parameters
- **GET /sessions/unscheduled**: `page`, `pageSize`, `employeeId`, `caseId`

### Request Bodies
```json
PATCH /sessions/:id/assign
{
  "providerId": string,
  "assignedDate": ISO8601,
  "notes": string
}

POST /sessions
{
  "employeeId": string,
  "caseId": string,
  "sessionType": string,
  "proposedDate": ISO8601,
  "proposedTime": string,
  "modality": string,
  "specialtyRequired": string
}
```

---

## Reports Module (/reports)

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/reports` | `/reports/dashboard` | GET | Main dashboard | Authenticated |
| `/reports/utilization` | `/reports/utilization` | GET | Utilization summary | Admin, Manager |
| `/reports/utilization-detailed` | `/reports/utilization/detailed` | GET | Detailed breakdown | Admin, Manager |
| `/reports/account` | `/reports/accounts/listing` | GET | Account listing report | Admin, Manager |
| `/reports/engagement` | `/reports/engagement` | GET | Engagement metrics | Admin, Manager |
| `/reports/surveys` | `/surveys/results` | GET | Survey results | Admin, Manager |
| (export) | `/reports/export` | POST | Export report | Admin, Manager |

### Query Parameters
- **GET /reports/dashboard**: `dateRange`, `accountId`
- **GET /reports/utilization**: `startDate`, `endDate`, `accountId`, `groupBy` (provider, account, category)
- **GET /reports/utilization/detailed**: `startDate`, `endDate`, `accountId`, `providerId`
- **GET /reports/accounts/listing**: `page`, `pageSize`, `status`, `sortBy`
- **GET /reports/engagement**: `startDate`, `endDate`, `accountId`, `metric`
- **GET /surveys/results**: `page`, `pageSize`, `surveyId`, `dateFrom`, `dateTo`

### Request Bodies
```json
POST /reports/export
{
  "reportType": "UTILIZATION" | "ENGAGEMENT" | "ACCOUNTS" | "CASES",
  "format": "CSV" | "XLSX" | "PDF",
  "filters": {
    "startDate": ISO8601,
    "endDate": ISO8601,
    "accountId": string,
    "providerId": string
  },
  "includeDetails": boolean
}
```

### Response Format
```json
GET /reports/dashboard
{
  "totalSessions": number,
  "totalCases": number,
  "averageSessionDuration": number,
  "utilizationRate": number,
  "topProviders": [...],
  "caseBreakdown": {...},
  "recentActivity": [...]
}
```

---

## Settings Module

| Page | Endpoint | Method | Purpose | Required Role |
|------|----------|--------|---------|----------------|
| `/settings/profile` | `/auth/profile` | GET | Get current user profile | Authenticated |
| `/settings/change-password` | `/auth/change-password` | POST | Change password | Authenticated |
| `/settings/audit-logs` | `/audit-logs` | GET | Query audit trail | Admin |
| `/settings/branding` | `/accounts/:id` | PATCH | Update account branding | Admin, Account Manager |
| `/settings/email-templates` | `/email-templates` | GET | List email templates | Admin |
| `/settings/email-templates` | `/email-templates` | POST | Create template | Admin |
| `/settings/email-templates` | `/email-templates/:id` | PATCH | Update template | Admin |
| `/settings/email-templates` | `/email-templates/:id` | DELETE | Delete template | Admin |
| `/settings/assessments` | `/assessments/account/:id/config` | GET | Get assessment config | Admin |
| `/settings/assessments` | `/assessments/account/:id/config` | PUT | Update assessment config | Admin |
| `/settings/hr-dashboard` | `/reports/hr-dashboard/:accountId` | GET | HR POC dashboard | HR POC |
| (roles page) | `/roles` | GET | List roles | Admin |
| (roles page) | `/roles` | POST | Create role | Admin |
| (roles page) | `/roles/:id` | PATCH | Update role | Admin |
| (roles page) | `/roles/:id` | DELETE | Delete role | Admin |
| (roles page) | `/roles/:id/permissions` | GET | Get role permissions | Admin |
| (roles page) | `/roles/:id/permissions` | POST | Assign permissions | Admin |

### Query Parameters
- **GET /audit-logs**: `page`, `pageSize`, `userId`, `action`, `resourceType`, `dateFrom`, `dateTo`
- **GET /email-templates**: `page`, `pageSize`, `category`, `status`
- **GET /roles**: `page`, `pageSize`, `search`

### Request Bodies
```json
POST /auth/change-password
{
  "currentPassword": string,
  "newPassword": string,
  "confirmPassword": string
}

PATCH /accounts/:id (branding)
{
  "logo": string (URL or base64),
  "primaryColor": string,
  "secondaryColor": string,
  "logoUrl": string
}

POST /email-templates
{
  "name": string,
  "category": string,
  "subject": string,
  "htmlContent": string,
  "textContent": string,
  "variables": string[],
  "status": "ACTIVE" | "DRAFT"
}

PATCH /email-templates/:id
{
  "name": string,
  "subject": string,
  "htmlContent": string,
  "textContent": string,
  "variables": string[],
  "status": string
}

PUT /assessments/account/:id/config
{
  "assessmentTools": string[],
  "frequencyDays": number,
  "mandatory": boolean,
  "scoringCriteria": { ... }
}

POST /roles
{
  "name": string,
  "description": string,
  "permissions": string[]
}

PATCH /roles/:id
{
  "name": string,
  "description": string
}

POST /roles/:id/permissions
{
  "permissionIds": string[]
}
```

---

## Shared/Global Endpoints

| Context | Endpoint | Method | Purpose | Required Role |
|---------|----------|--------|---------|----------------|
| Category dropdowns | `/category-sets` | GET | Problem categories | Authenticated |
| Service codes | (via accounts module) | GET | Available service codes | Authenticated |
| FAQ management | `/content/faqs` | GET | Get FAQs | Public |
| FAQ management | `/content/faqs` | POST | Create FAQ | Admin |
| FAQ management | `/content/faqs/:id` | PATCH | Update FAQ | Admin |
| FAQ management | `/content/faqs/:id` | DELETE | Delete FAQ | Admin |
| Health check | `/health` | GET | Service liveness | Public |

### Query Parameters
- **GET /category-sets**: `type`, `accountId`
- **GET /content/faqs**: `page`, `pageSize`, `category`, `search`

### Request Bodies
```json
POST /content/faqs
{
  "question": string,
  "answer": string,
  "category": string,
  "visibility": "PUBLIC" | "INTERNAL",
  "order": number
}

PATCH /content/faqs/:id
{
  "question": string,
  "answer": string,
  "category": string,
  "visibility": string,
  "order": number
}
```

### Response Format
```json
GET /health
{
  "status": "ok" | "degraded" | "down",
  "timestamp": ISO8601,
  "services": {
    "database": "ok" | "down",
    "cache": "ok" | "down",
    "auth": "ok" | "down"
  }
}
```

---

## Standard Response Formats

### Success Response (Single Resource)
```json
{
  "id": string,
  "name": string,
  "createdAt": ISO8601,
  "updatedAt": ISO8601,
  ...
}
```

### Success Response (Paginated)
```json
{
  "data": [
    { id: string, name: string, ... },
    { id: string, name: string, ... }
  ],
  "meta": {
    "total": number,
    "page": number,
    "pageSize": number,
    "totalPages": number
  }
}
```

### Error Response
```json
{
  "statusCode": 400 | 401 | 403 | 404 | 500,
  "message": "Human-readable error message",
  "error": "ERROR_CODE_CONSTANT"
}
```

### Validation Error Response
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "VALIDATION_ERROR",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

---

## Authentication & Authorization

### JWT Token Management
- **Token Location**: httpOnly cookie (automatically handled by client)
- **Token Refresh**: Automatic via `/auth/refresh` on 401 responses
- **Token Expiry**: 24 hours (configurable)
- **Refresh Token**: Stored in httpOnly cookie for refresh flow

### Protected Endpoints
All endpoints except the following require a valid JWT:
- `POST /auth/login`
- `GET /auth/entra/login`
- `POST /auth/verify-mfa`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /health`
- `GET /content/faqs`

### Role-Based Access Control
Roles determine which endpoints are accessible:
- **ADMIN**: Full system access
- **MANAGER**: Department/account level access
- **COUNSELOR**: Case and employee records
- **PROVIDER**: Own profile, assigned cases, sessions
- **HOTLINE_STAFF**: Call logs, quick registration
- **SCHEDULER**: Session scheduling and assignment
- **ACCOUNT_MANAGER**: Account and employee management
- **CRISIS_MANAGER**: Critical case handling
- **HR_POC**: HR dashboard and reporting

---

## Error Handling

### Common HTTP Status Codes
- **200 OK**: Successful GET/PATCH/PUT request
- **201 Created**: Successful POST request creating a resource
- **204 No Content**: Successful DELETE request
- **400 Bad Request**: Invalid request format or validation error
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Authenticated but not authorized for resource
- **404 Not Found**: Resource doesn't exist
- **409 Conflict**: Duplicate entry or state conflict
- **429 Too Many Requests**: Rate limit exceeded (100/min per IP)
- **500 Internal Server Error**: Server error
- **503 Service Unavailable**: Server maintenance or temporary outage

### Retry Logic
- **Retryable Status Codes**: 408, 429, 500, 502, 503, 504
- **Retry Strategy**: Exponential backoff with max 3 retries
- **Backoff Formula**: Wait = (2^attempt) * 1000ms + random(0-1000ms)

---

## Rate Limiting

- **Limit**: 100 requests per minute per IP address
- **Headers**:
  - `X-RateLimit-Limit: 100`
  - `X-RateLimit-Remaining: <remaining>`
  - `X-RateLimit-Reset: <unix_timestamp>`
- **Exceeded Response**: 429 Too Many Requests with Retry-After header

---

## API Versioning

Currently the API is at version 1 (implicit). All endpoints use:
- Base: `NEXT_PUBLIC_API_URL/api/v1` (or `NEXT_PUBLIC_API_URL` depending on backend setup)
- Future versions will follow: `/api/v2`, `/api/v3`, etc.

---

## Notes for Frontend Developers

1. **Always use environment variable** `NEXT_PUBLIC_API_URL` instead of hardcoding URLs
2. **Handle JWT refresh** automatically - setup axios/fetch interceptor for 401 responses
3. **Validate responses** against expected schema before using data
4. **Implement proper error handling** with user-friendly messages
5. **Use loading states** for all async operations
6. **Respect rate limits** and implement exponential backoff
7. **Log API errors** for debugging but don't expose sensitive details to users
8. **Test with backend** API before deploying changes
9. **Document any custom endpoints** that don't follow this mapping
10. **Keep this document updated** when new endpoints are added or modified

---

**Last Updated**: 2026-02-12
**Maintained By**: PowerVision Development Team
