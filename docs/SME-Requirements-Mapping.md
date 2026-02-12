# SME Requirements Gathering - Sprint 1 Mapping

**Document Purpose**: Map Sprint 1 user stories to SME requirements gathering needs
**Template**: User Story and Acceptance Criteria Writing.xlsx
**Date**: February 9, 2026

---

## Template Review & Feedback

### ✅ Strengths of the Template

**Excellent structure** - Your 7-question framework covers all essential aspects:

1. **User Story Section** (Questions 1-3):
   - ✅ What/Who/Why format follows industry standard user story structure
   - ✅ Forces clear articulation of value proposition

2. **Context Section** (Question 4):
   - ✅ "When do they use this feature?" captures workflow timing
   - ✅ Helps identify integration points with other features

3. **Pain Points** (Question 5):
   - ✅ Critical for understanding current state problems
   - ✅ Helps prioritize solutions

4. **Acceptance Criteria** (Questions 6-7):
   - ✅ Success criteria ensures testable outcomes
   - ✅ Access controls/restrictions addresses security & compliance

### 📝 Suggested Enhancements

**Add these columns for CMS-specific requirements:**

| Column | Purpose | Example |
|--------|---------|---------|
| **8. Data/Fields Required** | What information needs to be captured/displayed? | "Session date, duration, counselor name, notes (encrypted), status" |
| **9. Compliance Requirements** | HIPAA, SOC 2, GDPR considerations | "PHI data - must be encrypted, audit logged, access restricted" |
| **10. Dependencies** | Other features this relies on or blocks | "Depends on: User authentication, Session creation" |
| **11. Priority (1-4)** | Urgency level | "1 - Urgent (blocker), 2 - High, 3 - Medium, 4 - Low" |
| **12. Estimated Complexity** | SME's initial complexity assessment | "Simple / Moderate / Complex" |

---

## Sprint 1: SME Requirements Status

### Legend
- ✅ **Complete**: User story + acceptance criteria + tasks defined (no SME input needed)
- 🟡 **Partial**: Technical requirements defined, SME review recommended
- 🔴 **Needs SME Input**: Critical - cannot proceed without SME requirements

---

## POW-6: Infrastructure (4 stories)

**Status**: ✅ **Complete** - Purely technical, no SME input needed

| Story | Status | Reason |
|-------|--------|--------|
| POW-17: Developer Environment & CI/CD | ✅ Complete | DevOps/Tech Lead knows requirements |
| POW-18: Database Schema & Migrations | ✅ Complete | Database architect knows requirements |
| POW-19: Docker, AKS Deployment | ✅ Complete | Infrastructure requirements clear |
| POW-1: Security Headers & CSP | ✅ Complete | Security/compliance requirements documented |

**SME Action**: None required

---

## POW-5: Authentication (4 stories)

**Status**: ✅ **Complete** - Standard auth flows, well-documented

| Story | Status | Reason |
|-------|--------|--------|
| POW-20: Login & OTP Verification | ✅ Complete | Standard authentication pattern |
| POW-21: Password Reset & Recovery | ✅ Complete | Standard password reset flow |
| POW-22: Session Management | ✅ Complete | Standard session handling |
| POW-2: Auth Audit Logging | 🟡 Partial | **Review recommended**: Verify what auth events need logging |

**SME Action**:
- **Optional**: Review POW-2 audit logging requirements
- **Questions to answer**:
  - What auth events must be logged? (login success/fail, password changes, OTP requests?)
  - How long should auth logs be retained? (7 years for compliance?)
  - Who can access auth audit logs?

---

## POW-7: User Management (3 stories)

**Status**: 🟡 **Partial** - Core CRUD defined, business rules need SME input

| Story | Status | Reason |
|-------|--------|--------|
| POW-23: User Listing & Search | 🟡 Partial | **SME input needed**: Search filters, sort options, what fields to display |
| POW-24: User Invitation & Onboarding | 🟡 Partial | **SME input needed**: Invitation workflow, email templates, onboarding steps |
| POW-3: User Profile Editing | 🟡 Partial | **SME input needed**: Which fields are editable? Approval workflows? |

**SME Action**: 🔴 **REQUIRED** - Use template for these 3 stories

### POW-23: User Listing & Search
**Template Questions to Answer**:
1. **What feature**: User listing with search/filter
2. **Who needs it**: Admin, Managers
3. **Why needed**: Find users quickly, manage large user base
4. **When used**: When adding to cases, checking user status, bulk operations
5. **Current pain**: (SME to describe current limitations)
6. **Success criteria**:
   - What search filters? (name, email, role, organization, status?)
   - What columns to display? (name, email, role, last login, status?)
   - Pagination? (25, 50, 100 per page?)
   - Export capability? (CSV, Excel?)
7. **Access controls**: Who can view? Edit? Deactivate?

### POW-24: User Invitation & Onboarding
**Template Questions to Answer**:
1. **What feature**: Invite new users via email
2. **Who needs it**: Admin, HR POCs
3. **Why needed**: Onboard employees/counselors without IT support
4. **When used**: When new employee joins, consultant onboarded, HR POC added
5. **Current pain**: (SME to describe current process)
6. **Success criteria**:
   - What information collected during invitation? (email, role, organization, department?)
   - Email template content? (branding, instructions, support contact?)
   - Invitation expiry? (7 days? 14 days?)
   - What happens on first login? (force password change, accept terms, tutorial?)
7. **Access controls**: Who can invite? Which roles can they assign?

### POW-3: User Profile Editing & Deactivation
**Template Questions to Answer**:
1. **What feature**: Edit user profiles, deactivate accounts
2. **Who needs it**: Admin, Managers
3. **Why needed**: Update user information, offboard users
4. **When used**: When user changes role, leaves company, info needs correction
5. **Current pain**: (SME to describe)
6. **Success criteria**:
   - Which fields editable? (name, email, role, organization, phone?)
   - Which fields locked? (system fields, audit fields?)
   - Deactivation vs deletion? (soft delete always?)
   - What happens to deactivated user's data? (cases, notes, assignments?)
7. **Access controls**: Who can edit what fields? Who can deactivate?

---

## POW-8: RBAC (3 stories)

**Status**: 🟡 **Partial** - Technical implementation clear, permission matrix needs SME input

| Story | Status | Reason |
|-------|--------|--------|
| POW-25: Server-Side Role Enforcement | 🟡 Partial | **SME input needed**: Complete permission matrix |
| POW-26: Client-Side Role Guards | ✅ Complete | Implements rules from POW-25 |
| POW-4: Role-Based Data Scoping | 🟡 Partial | **SME input needed**: Scoping rules per role |

**SME Action**: 🔴 **REQUIRED** - Define permission matrix and data scoping rules

### POW-25: Server-Side Role Enforcement (Permission Matrix)
**SME Must Provide**:

**Permission Matrix Template**:

| Role | Users | Cases | Sessions | Reports | Settings | Notes |
|------|-------|-------|----------|---------|----------|-------|
| **Admin** | Create, Read, Update, Delete all | All access | All access | All reports | Full access | All organizations |
| **Manager** | Read all, Update own org | All in region | All in region | Regional reports | Limited | Own region only |
| **Consultant** | Read basic info | Assigned cases only | Own sessions | Own stats | Profile only | Cases assigned to them |
| **HR POC** | Read own org | Own org only | No access | Own org reports | No access | Own organization only |

**Questions for SME**:
1. Are these 4 roles correct? Any missing roles?
2. For each role, what can they Create/Read/Update/Delete?
3. Any special permissions? (e.g., Manager can assign cases, Consultant can close own cases)
4. Any field-level permissions? (e.g., only Admin sees SSN)

### POW-4: Role-Based Data Scoping Rules
**SME Must Define**:

| Role | What Data They See | Filter Applied |
|------|---------------------|----------------|
| Admin | Everything | No filter |
| Manager | Region X data | WHERE region = user.region |
| Consultant | Assigned cases | WHERE assignedTo = user.id |
| HR POC | Organization ABC | WHERE organizationId = user.organizationId |

**Questions for SME**:
1. How is "region" defined? (geographic? organizational?)
2. Can Managers see other regions' data? (read-only? no access?)
3. Can HR POCs see historical data from employees who left?
4. What happens when a user changes roles? (data access changes immediately?)

---

## POW-9: Reports Planning (3 stories)

**Status**: 🔴 **CRITICAL - NEEDS FULL SME INPUT** - This is a planning epic, no implementation yet

| Story | Status | Reason |
|-------|--------|--------|
| POW-27: Report Types & Data Models | 🔴 Needs SME | **CRITICAL**: SME must define all reports |
| POW-28: Report UI & Scheduling | 🔴 Needs SME | **CRITICAL**: SME must define UI and delivery |
| POW-16: HR POC Report Scoping | 🔴 Needs SME | **CRITICAL**: SME must define HR POC access |

**SME Action**: 🔴 **MOST CRITICAL** - Use template extensively for all 3 stories

### POW-27: Report Types, Calculations & Data Models

**Your template MUST be used for EACH report type**. Recommended approach:

**Create one template row per report**. Example:

#### Report 1: Utilization Report
1. **What feature**: Utilization rate report showing employee usage of EAP services
2. **Who needs it**: Admin, Managers, HR POCs
3. **Why needed**: Track EAP program effectiveness, justify budget, identify underutilized organizations
4. **When used**: Monthly review, quarterly board meetings, annual planning
5. **Current pain**: (SME describes current manual process)
6. **Success criteria**:
   - Calculation: `(Employees with sessions / Total eligible employees) × 100`
   - Metrics: Utilization %, sessions per employee, cases opened, cases closed
   - Grouping: By organization, by department, by month/quarter/year
   - Filters: Date range, organization, department
   - Visualization: Line chart (trend), bar chart (by org), summary numbers
7. **Access controls**:
   - Admin: All data
   - Manager: Regional data
   - HR POC: Own organization only

**SME Must Define ALL Reports**:
- Utilization Report
- Case Summary Report
- Employee Demographics Report
- Counselor Performance Report
- Session Volume Report
- Financial/Billing Report (if applicable)
- Compliance Report (if applicable)
- Any other critical reports

**For EACH report, SME provides**:
- Who needs it
- Why they need it
- What metrics/KPIs to show
- How to calculate each metric
- What filters/date ranges
- What visualizations (charts, tables)
- Export formats (PDF, Excel, CSV)
- Who can access (role-based)

### POW-28: Report UI Design & Scheduled Delivery Specs

**Template Questions for SME**:
1. **What feature**: Report generation UI and scheduled delivery
2. **Who needs it**: Report consumers (Admin, Managers, HR POCs)
3. **Why needed**: Access insights without manual data compilation
4. **When used**:
   - Ad-hoc: Anytime user needs current data
   - Scheduled: Daily/weekly/monthly automated delivery
5. **Current pain**: (SME describes current reporting process)
6. **Success criteria**:
   - **UI Requirements**:
     - Filter panel: Date range, organization, department (what else?)
     - Generate button: Real-time or queued? How long does generation take?
     - Preview: Show data before export?
     - Export buttons: PDF, Excel, CSV (which formats?)
   - **Scheduled Delivery**:
     - Frequency options: Daily, weekly (Monday?), monthly (1st of month?)
     - Delivery method: Email, in-app notification, both?
     - Email format: PDF attachment? Excel? Link to download?
     - Recipients: Single user, distribution list, role-based auto?
     - Filters: Can scheduled reports have pre-set filters?
7. **Access controls**: Who can create scheduled reports? Who can receive them?

### POW-16: HR POC Portal Report Scoping

**Template Questions for SME**:
1. **What feature**: HR POC-specific report access with org-scoped data
2. **Who needs it**: HR POC users (HR representatives at client organizations)
3. **Why needed**: Allow HR POCs to monitor their org's EAP usage without seeing other orgs
4. **When used**: Monthly check-ins, quarterly reviews, when concerns arise
5. **Current pain**: (SME describes - likely manual reports from Admin?)
6. **Success criteria**:
   - **Reports HR POCs Can Access**:
     - Utilization Report (own org only)
     - Case Summary (anonymized? aggregated only?)
     - Employee Demographics (own org only)
     - Which others? (SME decides)
   - **Reports HR POCs CANNOT Access**:
     - Individual employee details (PII/PHI protection)
     - Counselor performance (not their concern)
     - Financial reports (if sensitive)
     - Cross-org comparisons (privacy)
   - **Data Scoping**:
     - Auto-filter: organizationId = HR POC's organization
     - Cannot change org filter (enforced by backend)
     - Date range: Flexible or restricted?
   - **PII/PHI Redaction**:
     - Employee names: Show initials only? Aggregate counts only?
     - Session notes: Never visible to HR POC
     - Counselor names: Visible or hidden?
7. **Access controls**:
   - HR POCs can view, export (what formats?)
   - HR POCs cannot schedule reports (or can they?)
   - HR POCs cannot see other organizations' data (enforced)

---

## Summary: SME Action Items by Priority

### 🔴 CRITICAL (Must Complete Before Sprint 1)

**POW-9: Reports Planning (3 stories)** - Cannot proceed without SME input
- [ ] Define all report types (Utilization, Case Summary, Demographics, etc.)
- [ ] For each report: metrics, calculations, filters, visualizations
- [ ] Define report UI requirements (filters, export, preview)
- [ ] Define scheduled delivery specs (frequency, format, recipients)
- [ ] Define HR POC report access matrix (what they can/cannot see)

**Estimated SME Time**: 4-6 hours (1 hour per report type × 3-5 reports + UI/delivery specs)

**Recommended Approach**:
1. Schedule 2-hour SME workshop to identify all report types
2. SME fills out template for each report (async, 2-3 days)
3. 1-hour review session to finalize requirements

---

### 🟡 HIGH PRIORITY (Should Complete During Sprint 1)

**POW-8: RBAC (2 stories)** - Can start implementation, but needs refinement
- [ ] Complete permission matrix (all roles × all resources × all actions)
- [ ] Define data scoping rules per role (what each role can see)
- [ ] Confirm 4 roles are sufficient (Admin, Manager, Consultant, HR POC)
- [ ] Identify any special permissions or exceptions

**Estimated SME Time**: 2-3 hours

---

### 🟢 MEDIUM PRIORITY (Review During Sprint 1)

**POW-7: User Management (3 stories)** - Can implement with assumptions, but SME review recommended
- [ ] User Listing: Confirm search filters, display columns, export format
- [ ] User Invitation: Finalize email template, onboarding flow, invitation expiry
- [ ] User Profile Editing: Confirm editable fields, deactivation workflow

**Estimated SME Time**: 1-2 hours (quick review)

**POW-5: Authentication (1 story)**
- [ ] Auth Audit Logging: Confirm events to log, retention period, access controls

**Estimated SME Time**: 30 minutes

---

## Recommended Workflow

### Week 1: Reports Planning (Critical Path)
1. **Day 1-2**: SME workshop - Identify all report types
2. **Day 3-5**: SME fills out template for each report (using your xlsx)
3. **Day 6-7**: Review session - Dev team clarifies technical questions

### Week 2-3: RBAC & User Management
4. **Day 8-9**: SME completes permission matrix and data scoping rules
5. **Day 10-11**: SME reviews user management workflows
6. **Day 12**: Final review - Dev team validates all requirements

---

## Template Recommendation

**Your template is excellent!** Here's how to use it:

### For Reports (POW-9):
- **Create one row per report type** in the spreadsheet
- Use all 7 columns + suggested additions (Data/Fields, Compliance, Dependencies)
- Example: Row 1 = Utilization Report, Row 2 = Case Summary Report, etc.

### For RBAC (POW-8):
- **Use template + add permission matrix table**
- Create separate worksheet in same file: "Permission Matrix"
- Columns: Role, Resource, Create, Read, Update, Delete, Notes

### For User Management (POW-7):
- **Use template as-is** - one row per user story (3 rows total)
- Focus on business rules and workflows

---

## Next Steps

1. **Review this mapping with Ms. Jean and Mikee**
2. **Schedule SME workshop** for POW-9 (Reports Planning)
3. **Share your template** with SMEs, pre-filled with this mapping
4. **Collect requirements** using the template
5. **Dev team reviews** and asks clarifying questions
6. **Update Linear tickets** with SME-provided requirements

**Questions for Ms. Jean and Mikee**:
- Is this prioritization correct? (Reports as most critical)
- Are there other SMEs who should be involved? (Finance, Compliance, etc.)
- What's the timeline for SME input? (before Sprint 1 starts?)
- Should we schedule a workshop or gather async?

---

**Template Grade: A** - Excellent starting point, minor enhancements suggested! 🎯
