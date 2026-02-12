# Linear Sprint 1 - Ticket Restructure Plan

**Date**: February 9, 2026
**Purpose**: Restructure Sprint 1 tickets so parents = epic summaries, subtasks = user stories (5-8 tasks each)

---

## Overview

This restructure converts:
- **5 Parents** → Epic-level summaries (remove task checklists)
- **17 Children** → User stories with 5-8 tasks each
- **Total**: 17 user stories, ~104 tasks

---

## A. Reuse 5 Canceled/Duplicate Issues → New Subtasks

### POW-1: Security Headers & CSP Configuration
**Parent**: POW-6 (Infrastructure)
**Status**: Todo
**Labels**: infrastructure, security, compliance

**Description**:
Implement comprehensive security headers and Content Security Policy to meet SOC 2, ISO 27001, and compliance requirements.

**Acceptance Criteria**:
- All security headers configured in Next.js
- CSP policy blocks unauthorized scripts/styles
- Security headers verified in production
- Compliance requirements documented

**Tasks**:
- [ ] Configure HSTS, X-Frame-Options, X-Content-Type-Options headers
- [ ] Implement Content Security Policy (CSP) with strict directives
- [ ] Add security.txt file for vulnerability reporting
- [ ] Configure CORS policies for API routes
- [ ] Test CSP in development and staging environments
- [ ] Document security headers configuration and rationale

---

### POW-2: Auth Audit Logging & Brute-Force Protection
**Parent**: POW-5 (Authentication)
**Status**: Todo
**Labels**: authentication, security, compliance, audit

**Description**:
Implement comprehensive audit logging for authentication events and brute-force protection mechanisms to meet compliance requirements.

**Acceptance Criteria**:
- All auth events logged with required audit fields
- Brute-force protection prevents credential stuffing
- Rate limiting enforced on login endpoints
- Audit logs queryable and exportable

**Tasks**:
- [ ] Design audit log schema (userId, action, entityType, entityId, changes, ipAddress, userAgent, timestamp)
- [ ] Implement audit logging for login, logout, password reset, OTP verification
- [ ] Add rate limiting middleware (max 5 failed login attempts per 15 minutes)
- [ ] Implement account lockout after repeated failures
- [ ] Create audit log query API with filtering and export
- [ ] Add audit log retention policy (7 years for compliance)

---

### POW-3: User Profile Editing & Deactivation
**Parent**: POW-7 (User Management)
**Status**: Todo
**Labels**: user-management, crud

**Description**:
Enable administrators to edit user profiles and deactivate/reactivate user accounts with proper audit trails.

**Acceptance Criteria**:
- Admins can edit user profiles (name, email, role, organization)
- User deactivation uses soft delete (deletedAt timestamp)
- Deactivated users cannot log in
- All changes logged in audit trail

**Tasks**:
- [ ] Create user profile edit form with validation (React Hook Form + Zod)
- [ ] Implement PATCH /api/users/:id endpoint with authorization checks
- [ ] Add soft delete functionality (deletedAt field)
- [ ] Implement user reactivation feature
- [ ] Log all profile changes in audit log
- [ ] Add user deactivation confirmation modal

---

### POW-4: Role-Based Data Scoping
**Parent**: POW-8 (RBAC)
**Status**: Todo
**Labels**: rbac, data-security

**Description**:
Implement data scoping rules so users only see data relevant to their role and organization.

**Acceptance Criteria**:
- HR POCs only see their organization's data
- Consultants only see assigned cases
- Managers see all cases in their region
- Admins see all data
- Data scoping enforced at database query level

**Tasks**:
- [ ] Define data scoping rules matrix (role → visible data)
- [ ] Implement database query filters based on user role
- [ ] Add organizationId filtering for HR POC queries
- [ ] Add assignedTo filtering for Consultant queries
- [ ] Create data scoping middleware for API routes
- [ ] Add unit tests for data scoping logic

---

### POW-16: HR POC Portal Report Scoping
**Parent**: POW-9 (Reports Planning)
**Status**: Todo
**Labels**: reports, hr-poc, scoping

**Description**:
Define which reports HR POCs can access and how data is scoped to their organization.

**Acceptance Criteria**:
- HR POC report access matrix documented
- Reports filtered by organizationId automatically
- HR POCs cannot see other organizations' data
- Report parameters respect data scoping rules

**Tasks**:
- [ ] Document HR POC accessible reports (utilization, case summary, employee demographics)
- [ ] Define report filtering rules (organizationId, dateRange)
- [ ] Specify PII redaction rules for HR POC reports
- [ ] Create HR POC report access control list
- [ ] Document export permissions and formats

---

## B. Update 5 Parents → Epic Format

### POW-6: Infrastructure
**Status**: In Progress
**Labels**: epic, infrastructure

**Description**:
Establish foundational infrastructure including development environment, CI/CD pipeline, database setup, Docker containerization, and AKS deployment with security configurations.

**Scope**:
- Developer environment setup and tooling
- Database schema, migrations, and audit infrastructure
- Docker containerization and AKS deployment
- Security headers and CSP configuration

**Success Metrics**:
- Development environment setup time < 30 minutes
- CI/CD pipeline runs successfully on every commit
- Production deployment automated via AKS
- All security headers passing compliance checks

**Subtasks**: POW-17, POW-18, POW-19, POW-1

---

### POW-5: Authentication
**Status**: In Progress
**Labels**: epic, authentication, security

**Description**:
Implement secure authentication system with email/OTP login, password reset, session management, and comprehensive audit logging meeting HIPAA and SOC 2 requirements.

**Scope**:
- Login and OTP verification flow
- Password reset and recovery
- Session management and route protection
- Auth audit logging and brute-force protection

**Success Metrics**:
- Authentication success rate > 99%
- Session timeout enforced at 15 minutes
- All auth events logged in audit trail
- Zero hard-coded credentials in codebase

**Subtasks**: POW-20, POW-21, POW-22, POW-2

---

### POW-7: User Management
**Status**: Todo
**Labels**: epic, user-management

**Description**:
Build comprehensive user management system for administrators to list, search, invite, onboard, edit, and deactivate users with role assignments.

**Scope**:
- User listing and search functionality
- User invitation and onboarding flow
- User profile editing and deactivation

**Success Metrics**:
- User invitation flow completion rate > 90%
- User search returns results in < 500ms
- All user changes logged in audit trail
- Zero hard deletes (soft delete only)

**Subtasks**: POW-23, POW-24, POW-3

---

### POW-8: RBAC (Role-Based Access Control)
**Status**: Todo
**Labels**: epic, rbac, security

**Description**:
Implement comprehensive role-based access control system with server-side enforcement, client-side guards, and data scoping for Admin, Manager, Consultant, and HR POC roles.

**Scope**:
- Server-side role enforcement and permission matrix
- Client-side role guards and adaptive navigation
- Role-based data scoping

**Success Metrics**:
- 100% of API routes protected by RBAC middleware
- Unauthorized access attempts logged and blocked
- Navigation adapts correctly for each role
- Data scoping enforced at query level

**Subtasks**: POW-25, POW-26, POW-4

---

### POW-9: Reports Planning
**Status**: Todo
**Labels**: epic, reports, planning

**Description**:
Define report requirements, data models, UI specifications, and delivery mechanisms for all stakeholder reports (Admin, Manager, HR POC).

**Scope**:
- Report types, calculations, and data model design
- Report UI design and user experience
- HR POC portal report scoping and permissions

**Success Metrics**:
- All report requirements documented and approved by SMEs
- Data models support all report calculations
- UI mockups approved by stakeholders
- Scheduled delivery specifications defined

**Subtasks**: POW-27, POW-28, POW-16

---

## C. Update 12 Subtasks → User Story Format

### POW-17: Developer Environment & CI/CD Pipeline Setup
**Parent**: POW-6 (Infrastructure)
**Status**: In Progress
**Labels**: infrastructure, devops, ci-cd

**Description**:
Set up developer environment with Node.js, tooling, and automated CI/CD pipeline for testing, linting, and deployments.

**Acceptance Criteria**:
- Developers can set up local environment in < 30 minutes
- CI/CD pipeline runs on every push to main
- Automated tests run before deployment
- Environment variables managed securely

**Tasks**:
- [ ] Create .nvmrc file with Node.js 24.11.1
- [ ] Document local setup instructions in docs/GUIDES/setup.md
- [ ] Configure ESLint and Prettier with project standards
- [ ] Set up GitHub Actions CI/CD pipeline
- [ ] Implement automated testing in CI pipeline
- [ ] Configure environment variable management (dotenv, secrets)

---

### POW-18: Database Schema, Migrations & Audit Infrastructure
**Parent**: POW-6 (Infrastructure)
**Status**: In Progress
**Labels**: infrastructure, database, migrations

**Description**:
Design and implement database schema with migrations, soft deletes, and audit logging infrastructure.

**Acceptance Criteria**:
- All entities have id, createdAt, updatedAt, deletedAt fields
- Migration system supports rollback
- Audit log table captures all data changes
- Database indexes optimized for common queries

**Tasks**:
- [ ] Design core database schema (users, organizations, roles, sessions)
- [ ] Create initial migration scripts
- [ ] Implement soft delete functionality (deletedAt timestamp)
- [ ] Create audit_logs table with required fields
- [ ] Add database indexes for performance
- [ ] Document migration workflow and rollback procedures
- [ ] Set up database seeding for development

---

### POW-19: Docker, AKS Deployment & Health Monitoring
**Parent**: POW-6 (Infrastructure)
**Status**: In Progress
**Labels**: infrastructure, docker, kubernetes, deployment

**Description**:
Containerize application with Docker and deploy to Azure Kubernetes Service with auto-scaling and health monitoring.

**Acceptance Criteria**:
- Docker image builds successfully
- AKS deployment configured with HPA (2-10 replicas)
- Health check endpoint returns 200 OK
- Application accessible via HTTPS

**Tasks**:
- [ ] Create optimized Dockerfile for Next.js production build
- [ ] Write docker-compose.yml for local testing
- [ ] Create Kubernetes manifests (deployment, service, ingress, HPA)
- [ ] Implement /api/health endpoint for liveness/readiness probes
- [ ] Configure HPA with CPU/memory triggers (70% threshold)
- [ ] Document deployment and rollback procedures

---

### POW-20: Login & OTP Verification Flow
**Parent**: POW-5 (Authentication)
**Status**: In Progress
**Labels**: authentication, login, otp

**Description**:
Implement secure login flow with email/password authentication and OTP verification.

**Acceptance Criteria**:
- Users can log in with email and password
- OTP sent via email for verification
- OTP expires after 10 minutes
- Session created after successful OTP verification
- Failed login attempts logged

**Tasks**:
- [ ] Create login page UI with email/password form
- [ ] Implement POST /api/auth/login endpoint with password validation
- [ ] Generate 6-digit OTP and store with expiration
- [ ] Send OTP email via email service (e.g., SendGrid, AWS SES)
- [ ] Create OTP verification page with input and countdown timer
- [ ] Implement POST /api/auth/verify-otp endpoint
- [ ] Create session token (JWT) and set httpOnly cookie
- [ ] Redirect to dashboard after successful verification

---

### POW-21: Password Reset & Recovery Flow
**Parent**: POW-5 (Authentication)
**Status**: Todo
**Labels**: authentication, password-reset

**Description**:
Implement secure password reset flow with email verification and token expiration.

**Acceptance Criteria**:
- Users can request password reset via email
- Reset token expires after 1 hour
- Users can set new password with token
- Old passwords cannot be reused (last 5)
- All password changes logged

**Tasks**:
- [ ] Create forgot password page with email input
- [ ] Implement POST /api/auth/forgot-password endpoint
- [ ] Generate secure reset token and store with expiration
- [ ] Send password reset email with token link
- [ ] Create reset password page with token validation
- [ ] Implement POST /api/auth/reset-password endpoint with password strength validation
- [ ] Prevent password reuse (store password history hashes)

---

### POW-22: Session Management & Route Protection
**Parent**: POW-5 (Authentication)
**Status**: Todo
**Labels**: authentication, session, middleware

**Description**:
Implement session management with automatic timeout, refresh, and route protection middleware.

**Acceptance Criteria**:
- Sessions expire after 15 minutes of inactivity
- Users redirected to login when session expires
- Protected routes require authentication
- Session tokens stored in httpOnly cookies

**Tasks**:
- [ ] Implement session creation and token generation (JWT)
- [ ] Create session verification utility function
- [ ] Implement Next.js middleware for route protection
- [ ] Configure protected and public route lists
- [ ] Implement session timeout (15 minutes idle, 8 hours max)
- [ ] Add session refresh mechanism on user activity
- [ ] Create logout functionality (clear session cookie)

---

### POW-23: User Listing & Search
**Parent**: POW-7 (User Management)
**Status**: Todo
**Labels**: user-management, crud, search

**Description**:
Build user listing page with search, filtering, pagination, and role-based display.

**Acceptance Criteria**:
- Users displayed in paginated table (25 per page)
- Search by name, email, organization
- Filter by role, status (active/inactive)
- Soft-deleted users excluded by default

**Tasks**:
- [ ] Create users listing page UI with table component
- [ ] Implement GET /api/users endpoint with pagination, search, filters
- [ ] Add search input with debounced API calls
- [ ] Implement role and status filter dropdowns
- [ ] Add pagination controls (prev/next, page numbers)
- [ ] Display user status badges (active, inactive, pending)

---

### POW-24: User Invitation & Onboarding
**Parent**: POW-7 (User Management)
**Status**: Todo
**Labels**: user-management, onboarding

**Description**:
Implement user invitation flow where admins invite users via email, and users complete onboarding by setting their password.

**Acceptance Criteria**:
- Admins can invite users with email and role
- Invitation email sent with secure token
- Users can set password and complete profile
- Invitation expires after 7 days

**Tasks**:
- [ ] Create user invitation form with email, role, organization inputs
- [ ] Implement POST /api/users/invite endpoint with role validation
- [ ] Generate secure invitation token with expiration
- [ ] Send invitation email with onboarding link
- [ ] Create onboarding page for new users (set password, complete profile)
- [ ] Implement POST /api/users/onboard endpoint to activate account

---

### POW-25: Server-Side Role Enforcement & Permission Matrix
**Parent**: POW-8 (RBAC)
**Status**: Todo
**Labels**: rbac, backend, security

**Description**:
Implement server-side RBAC enforcement with permission matrix and middleware for API route protection.

**Acceptance Criteria**:
- Permission matrix defines all role capabilities
- All API routes protected by RBAC middleware
- Unauthorized access returns 403 Forbidden
- Permission checks logged in audit trail

**Tasks**:
- [ ] Define permission matrix (role → actions → resources)
- [ ] Create RBAC utility functions (hasPermission, hasRole, canAccess)
- [ ] Implement RBAC middleware for API routes
- [ ] Add role checks to all protected endpoints
- [ ] Log unauthorized access attempts in audit trail
- [ ] Document permission matrix and enforcement strategy

---

### POW-26: Client-Side Role Guards & Adaptive Navigation
**Parent**: POW-8 (RBAC)
**Status**: Todo
**Labels**: rbac, frontend, navigation

**Description**:
Implement client-side role guards to show/hide UI elements and adapt navigation based on user role.

**Acceptance Criteria**:
- Navigation menu adapts to user role
- Unauthorized UI elements hidden
- Role guards applied to client components
- Role information available in client context

**Tasks**:
- [ ] Create useAuth hook to access user role
- [ ] Implement RoleGuard component for conditional rendering
- [ ] Build adaptive sidebar navigation based on role
- [ ] Hide unauthorized action buttons (edit, delete, etc.)
- [ ] Create role-specific dashboard pages
- [ ] Document role guard usage patterns

---

### POW-27: Report Types, Calculations & Data Model Design
**Parent**: POW-9 (Reports Planning)
**Status**: Todo
**Labels**: reports, planning, data-model

**Description**:
Define all report types, required calculations, metrics, and underlying data models for stakeholder reports.

**Acceptance Criteria**:
- All report types documented with purpose and audience
- Data models support all required calculations
- Calculations and formulas defined
- SMEs review and approve report specifications

**Tasks**:
- [ ] Document report types (Utilization, Case Summary, Employee Demographics, etc.)
- [ ] Define metrics and KPIs for each report
- [ ] Design data models and database views for reports
- [ ] Specify calculation formulas (e.g., utilization rate = cases / employees)
- [ ] Create report specification documents for SME review

---

### POW-28: Report UI Design & Scheduled Delivery Specs
**Parent**: POW-9 (Reports Planning)
**Status**: Todo
**Labels**: reports, planning, ui, scheduling

**Description**:
Design report UI mockups, user experience flows, and scheduled delivery specifications.

**Acceptance Criteria**:
- Report UI mockups created and approved
- Report generation flow defined
- Export formats specified (PDF, Excel, CSV)
- Scheduled delivery specs documented

**Tasks**:
- [ ] Create report UI wireframes (filters, charts, tables, export)
- [ ] Define report generation flow (parameters → preview → export)
- [ ] Specify export formats and templates
- [ ] Document scheduled delivery requirements (frequency, recipients, format)
- [ ] Get stakeholder approval on UI mockups

---

## Final Structure Summary

### POW-6: Infrastructure (4 stories, ~25 tasks)
1. POW-17: Developer Environment & CI/CD Pipeline Setup (6 tasks)
2. POW-18: Database Schema, Migrations & Audit Infrastructure (7 tasks)
3. POW-19: Docker, AKS Deployment & Health Monitoring (6 tasks)
4. POW-1: Security Headers & CSP Configuration (6 tasks)

### POW-5: Authentication (4 stories, ~28 tasks)
1. POW-20: Login & OTP Verification Flow (8 tasks)
2. POW-21: Password Reset & Recovery Flow (7 tasks)
3. POW-22: Session Management & Route Protection (7 tasks)
4. POW-2: Auth Audit Logging & Brute-Force Protection (6 tasks)

### POW-7: User Management (3 stories, ~18 tasks)
1. POW-23: User Listing & Search (6 tasks)
2. POW-24: User Invitation & Onboarding (6 tasks)
3. POW-3: User Profile Editing & Deactivation (6 tasks)

### POW-8: RBAC (3 stories, ~18 tasks)
1. POW-25: Server-Side Role Enforcement & Permission Matrix (6 tasks)
2. POW-26: Client-Side Role Guards & Adaptive Navigation (6 tasks)
3. POW-4: Role-Based Data Scoping (6 tasks)

### POW-9: Reports Planning (3 stories, ~15 tasks)
1. POW-27: Report Types, Calculations & Data Model Design (5 tasks)
2. POW-28: Report UI Design & Scheduled Delivery Specs (5 tasks)
3. POW-16: HR POC Portal Report Scoping (5 tasks)

**TOTAL: 17 user stories, ~104 tasks**

---

## Implementation Steps

### Phase 1: POW-6 Sample (Review First)
1. Update POW-6 to epic format (remove task checklist)
2. Update POW-17, POW-18, POW-19 to user story format
3. Repurpose POW-1 to user story format under POW-6
4. **User reviews in Linear**
5. **If approved, proceed to Phase 2**

### Phase 2: Remaining Epics
6. Update POW-5 to epic format
7. Update POW-20, POW-21, POW-22 to user story format
8. Repurpose POW-2 to user story format under POW-5
9. Update POW-7 to epic format
10. Update POW-23, POW-24 to user story format
11. Repurpose POW-3 to user story format under POW-7
12. Update POW-8 to epic format
13. Update POW-25, POW-26 to user story format
14. Repurpose POW-4 to user story format under POW-8
15. Update POW-9 to epic format
16. Update POW-27, POW-28 to user story format
17. Repurpose POW-16 to user story format under POW-9

---

## Linear API Commands (if using CLI)

```bash
# Update parent to epic format (remove description tasks, keep high-level)
linear issue update POW-6 --title "Infrastructure" --description "Epic description here..."

# Update child to user story format
linear issue update POW-17 --title "Developer Environment & CI/CD Pipeline Setup" --description "User story description with tasks..."

# Repurpose canceled issue to new subtask
linear issue update POW-1 --title "Security Headers & CSP Configuration" --parent "POW-6" --status "Todo" --description "..."

# Set parent relationship
linear issue update POW-17 --parent "POW-6"
```

---

## Notes
- All tasks use markdown checkboxes `- [ ]` in description
- Acceptance criteria clearly defined for each story
- Labels help filter and track work
- Status reflects current state (In Progress, Todo)
- SMEs should review and add business context to placeholders
