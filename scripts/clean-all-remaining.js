#!/usr/bin/env node
/**
 * Clean all remaining tickets - remove time/cost, keep SOC 2 minimums
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function executeMutation(query, variables = {}) {
  const response = await fetch(LINEAR_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': LINEAR_API_KEY,
    },
    body: JSON.stringify({ query, variables }),
  });
  const result = await response.json();
  if (result.errors) throw new Error('GraphQL failed');
  return result.data;
}

async function getIssue(id) {
  const query = `query GetIssue($id: String!) { issue(id: $id) { id identifier title } }`;
  const data = await executeMutation(query, { id });
  return data.issue;
}

async function updateIssue(issueId, description) {
  const query = `
    mutation UpdateIssue($id: String!, $description: String!) {
      issueUpdate(id: $id, input: { description: $description }) { success }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

const CLEANED = {
  'POW-2': `As a compliance officer, I want comprehensive audit logging of all authentication events and brute-force protection, so that we meet regulatory requirements and can investigate security incidents.

**Business Value:**
- Compliance: Meet SOC 2, ISO 27001 audit requirements
- Incident response: Complete trail for security investigations
- Risk mitigation: Prevent credential stuffing attacks
- Legal protection: Defensible audit trail for disputes

---

Implement comprehensive audit logging for authentication events and brute-force protection mechanisms to meet compliance requirements.

**Acceptance Criteria:**
- All auth events logged with required audit fields
- Brute-force protection prevents credential stuffing
- Rate limiting enforced on login endpoints
- Audit logs queryable and exportable

**SOC 2 Requirements:**
- **Audit Log Fields**: userId, action, timestamp, IP address, user agent, result
- **Log Retention**: 7 years minimum for compliance
- **Immutable Logs**: Write-once, cannot be modified
- **Rate Limiting**: Prevent brute force attacks
- **Account Lockout**: Temporary lockout after repeated failures

**Error Scenarios & Edge Cases:**
- Audit log write fails: Primary operation succeeds, async retry for audit log
- Log storage full: Archival process triggered, old logs moved to cold storage
- Invalid log data: Validation catches and logs error without crashing
- High volume logging: Queue-based system prevents database overload
- Concurrent writes: Batch inserts improve performance
- Suspicious activity: Real-time alerts sent to security team
- Log tampering attempt: Write-once log table prevents modification`,

  'POW-3': `As an administrator, I want to edit user profiles and deactivate accounts with proper audit trails, so that I can manage user lifecycle changes while maintaining compliance and data integrity.

**Business Value:**
- Operational efficiency: Quick user management without IT tickets
- Compliance: Full audit trail of profile changes
- Data integrity: Soft deletes preserve historical data
- Security: Immediate access revocation for departing employees

---

Enable administrators to edit user profiles and deactivate/reactivate user accounts with proper audit trails.

**Acceptance Criteria:**
- Admins can edit user profiles (name, email, role, organization)
- User deactivation uses soft delete (deletedAt timestamp)
- Deactivated users cannot log in
- All changes logged in audit trail

**SOC 2 Requirements:**
- **Soft Delete**: Never hard delete user data
- **Audit Trail**: Log all changes with before/after values
- **Access Control**: Only authorized admins can deactivate
- **Immediate Effect**: Deactivated users locked out immediately

**Error Scenarios & Edge Cases:**
- User not found: 404 error with "User does not exist"
- Email already taken: Validation error "Email in use by another user"
- Deactivating last admin: Validation prevents (min 1 admin required)
- Self-deactivation: Prevented with clear error message
- Concurrent edits: Optimistic locking detects conflict, shows merge dialog
- Deactivated user tries login: "Account deactivated, contact admin" message
- Audit trail: All changes logged with old/new values and editor name`,

  'POW-4': `As a user with a specific role (HR POC, Consultant, Manager), I want to see only the data I'm authorized to access based on my role and organization, so that data privacy is maintained and I'm not overwhelmed by irrelevant information.

**Business Value:**
- Data privacy: HIPAA/GDPR compliance through data scoping
- User experience: Users see only relevant data
- Security: Prevents accidental data leaks
- Multi-tenancy: Supports multiple organizations in one system

---

Implement data scoping rules so users only see data relevant to their role and organization.

**Acceptance Criteria:**
- HR POCs only see their organization's data
- Consultants only see assigned cases
- Managers see their team's data
- Admins see all data across organizations

**SOC 2 Requirements:**
- **Data Isolation**: Users cannot access other organizations' data
- **Query-Level Filtering**: Scoping enforced at database query level
- **Audit Logging**: All data access attempts logged
- **No Data Leakage**: Empty results vs error messages (no enumeration)

**Error Scenarios & Edge Cases:**
- Accessing other org's data: Empty result set (no error message to avoid enumeration)
- Invalid org ID: 400 Bad Request with validation error
- Org relationship missing: User sees "No data available"
- Multi-org user: Default org set, dropdown to switch orgs
- Org deactivated: User sees "Organization access suspended" message
- Transfer user between orgs: Data scoping updates automatically
- Data leak attempt: All cross-org queries logged and monitored`,

  'POW-16': `As an HR POC, I want access to reports scoped to my organization only with appropriate PII/PHI protections, so that I can monitor my organization's EAP usage without seeing other organizations' confidential data.

**Business Value:**
- Compliance: HIPAA-compliant data access controls
- Customer trust: HR POCs only see their own org data
- Scalability: Support multiple orgs without custom builds
- Efficiency: Self-service reporting reduces support tickets

---

Define HR POC-specific report requirements with SMEs and document scoping rules.

**Acceptance Criteria:**
- Report requirements defined with SMEs
- Data scoping rules documented
- PII/PHI masking rules specified
- Access controls documented

**SOC 2 Requirements:**
- **Organization Scoping**: HR POCs see only their org's data
- **PII/PHI Masking**: Sensitive data masked by default
- **Access Logging**: All report access logged with parameters
- **Role-Based Access**: Reports enforce role permissions

**Error Scenarios & Edge Cases:**
- HR POC accessing wrong org: Shows "No data" (no error to avoid enumeration)
- PII/PHI exposure risk: Masking rules enforced, full data requires approval
- Report shows sensitive data: Compliance review flags violations before release
- Org deactivated: HR POC sees "Organization access suspended"
- Multiple HR POCs same org: Each POC has independent access, no conflicts
- Data breach attempt: All report access logged with user, timestamp, filters used`,

  'POW-21': `As a user who forgot my password, I want a secure password reset flow via email, so that I can regain access to my account without contacting support.

**Business Value:**
- User experience: Self-service reduces support tickets
- Security: Secure reset prevents account takeover
- Availability: 24/7 access to password reset
- Compliance: Audit trail of all reset requests

---

Implement secure password reset flow with email verification and token expiration.

**Acceptance Criteria:**
- Users can request password reset via email
- Reset link sent via email with expiration
- Reset link is one-time use only
- Password complexity requirements enforced
- All reset attempts logged

**SOC 2 Requirements:**
- **Token Expiration**: Reset links expire after reasonable time
- **One-Time Use**: Tokens invalidated after use
- **No User Enumeration**: Generic message "If email exists, link sent"
- **Rate Limiting**: Prevent reset abuse
- **Audit Logging**: All reset attempts logged

**Error Scenarios & Edge Cases:**
- Email not in system: Generic message "If email exists, link sent" (no user enumeration)
- Reset link expired: Clear message with option to request new link
- Link already used: One-time use enforced, shows error with new request option
- Password too weak: Real-time validation shows requirements not met
- New password same as old: Validation rejects with explanation
- Multiple reset requests: Only latest link valid, previous invalidated
- Email service down: User sees "Try again later" with admin alert
- Reset abuse detected: Rate limit per email per hour`,

  'POW-23': `As an administrator, I want to search and filter the user listing, so that I can quickly find users and manage large numbers of accounts efficiently.

**Business Value:**
- Efficiency: Find users quickly
- Scalability: Handle large number of user accounts
- User experience: Intuitive search and filters
- Data export: CSV export for reporting

---

Implement user listing page with search, filtering, sorting, and pagination.

**Acceptance Criteria:**
- User list displays with pagination
- Search works by name and email
- Filters available for role, organization, status
- Sorting works by name and created date
- Export to CSV functionality available

**SOC 2 Requirements:**
- **Role-Based Access**: Users see only accounts they're authorized to view
- **Audit Logging**: Search/export actions logged
- **Data Protection**: Export rate limited to prevent abuse
- **Pagination Required**: Prevent full database dumps

**Error Scenarios & Edge Cases:**
- No users found: Empty state with "No users match your search" message
- Invalid search query: Sanitization prevents SQL injection
- Search timeout: Partial results returned with warning
- Large result set: Pagination required
- Deleted users: Excluded from results by default, show with filter
- Permission denied: User sees only users they're authorized to view
- Export abuse: Rate limit per user`,

  'POW-24': `As an administrator or HR POC, I want to invite new users via email with automatic onboarding, so that new employees and consultants can access the system without IT support tickets.

**Business Value:**
- Efficiency: Self-service onboarding reduces IT workload
- User experience: Smooth onboarding for new users
- Security: Secure invitation flow with expiring tokens
- Scalability: Bulk invitations for large teams

---

Implement user invitation system with email invitations and onboarding flow.

**Acceptance Criteria:**
- Admin can send invitations via email
- Invitation includes onboarding link
- Invitation expires after reasonable period
- New users set password during onboarding
- All invitations logged

**SOC 2 Requirements:**
- **Token Expiration**: Invitations expire after period
- **One-Time Use**: Invitation links single-use only
- **Audit Logging**: All invitations logged
- **Rate Limiting**: Prevent invitation abuse

**Error Scenarios & Edge Cases:**
- Email already exists: Error message "User already exists"
- Invalid email format: Client-side validation before submission
- Email service down: Invitation saved, email queued for retry
- Invitation link expired: Clear message with admin contact
- Link already used: One-time use enforced, shows error
- User doesn't complete onboarding: Reminder emails sent
- Multiple invitations same email: Latest invitation invalidates previous
- Bulk invite abuse: Rate limit per admin`,

  'POW-25': `As a backend developer, I want server-side role enforcement with a clear permission matrix, so that all API routes are properly secured and users can only perform authorized actions.

**Business Value:**
- Security: Zero trust - enforce permissions on every API call
- Compliance: Meet SOC 2/HIPAA access control requirements
- Maintainability: Clear permission matrix prevents confusion
- Audit: All unauthorized attempts logged

---

Implement server-side authorization middleware with role-based permission matrix.

**Acceptance Criteria:**
- Permission matrix defined for all roles
- Authorization middleware on all API routes
- Unauthorized access returns 403 Forbidden
- All permission checks logged

**SOC 2 Requirements:**
- **Deny by Default**: All routes require explicit permission grant
- **Server-Side Only**: Never trust client-side checks
- **Audit Logging**: All access attempts logged
- **Role Hierarchy**: Clear permission matrix documented

**Error Scenarios & Edge Cases:**
- Missing auth token: 401 Unauthorized with "Authentication required"
- Invalid role: 403 Forbidden with "Insufficient permissions"
- Accessing cross-org data: 403 with audit log entry
- Role escalation attempt: Blocked with security alert
- Permission changes: User session refreshed to reflect new permissions
- API rate limiting: 429 Too Many Requests with retry-after header
- Bypass attempt: All unauthorized access attempts logged and monitored`,

  'POW-26': `As a user, I want the UI to adapt based on my role with appropriate navigation and features, so that I only see options I'm allowed to use and the interface is not cluttered with inaccessible features.

**Business Value:**
- User experience: Clean UI showing only relevant features
- Security: Defense in depth - UI + backend checks
- Efficiency: Users find features faster
- Professional: No "permission denied" errors from clicking visible buttons

---

Implement client-side role guards with conditional rendering and role-based navigation.

**Acceptance Criteria:**
- Navigation menus adapt to user role
- Unauthorized features hidden/disabled
- Role-specific dashboards and views
- Permission checks on all interactive elements

**SOC 2 Requirements:**
- **Client-Side is UX Only**: Server must always enforce permissions
- **No Sensitive Data Exposure**: Don't render unauthorized data in hidden elements
- **Graceful Degradation**: Handle permission changes during session

**Error Scenarios & Edge Cases:**
- Session expired during page view: Redirect to login on next interaction
- Permission changed while logged in: UI updates on next navigation
- Accessing hidden feature directly (URL): Redirect to dashboard
- Role upgrade: UI unlocks new features without requiring logout
- Role downgrade: UI hides restricted features immediately
- Loading permissions: Skeleton UI shows while fetching user permissions
- Client-side bypass attempt: Server-side validation always enforces true permissions`,

  'POW-27': `As a product owner, I want all report types, metrics, and data models clearly defined and documented, so that developers can build reports that provide the right insights to stakeholders.

**Business Value:**
- Alignment: SME requirements captured before development
- Efficiency: Avoid rework from unclear requirements
- Quality: Reports deliver actual business value
- Documentation: Complete specs for development team

---

Gather requirements from SMEs and design data models for all report types.

**Acceptance Criteria:**
- Report requirements gathered from SMEs
- Report types defined (Utilization, Account, Survey, Engagement)
- Data models and calculations documented
- Stakeholder approval obtained

**Error Scenarios & Edge Cases:**
- Calculation logic undefined: SME review catches gaps before development
- Missing data source: Design documents fallback/default values
- Conflicting requirements: Escalation process to resolve with stakeholders
- Requirements change: Version control for report specifications
- Complex calculation: Performance testing plan included in design
- Data accuracy concerns: Validation rules documented for each metric`,

  'POW-28': `As a stakeholder (Admin, Manager, HR POC), I want an intuitive report UI with filters, visualizations, and scheduled delivery options, so that I can access business insights easily without manual data compilation.

**Business Value:**
- User experience: Self-service reporting reduces support tickets
- Efficiency: Reports generated quickly
- Scheduled delivery: Automatic email delivery saves time
- Visualization: Charts make data easier to understand

---

Design report UI with filters, visualizations, and scheduling system.

**Acceptance Criteria:**
- Report UI mockups completed
- Filter options defined (date range, organization, status)
- Chart types specified
- Scheduled delivery system designed

**Error Scenarios & Edge Cases:**
- No data for date range: Empty state with suggestion to adjust filters
- Report generation timeout: Async job queued, user notified when ready
- Export file too large: Compression or split into multiple files
- Invalid filter combination: Validation prevents conflicting selections
- Scheduled email fails: Retry logic with attempts, admin notification on failure
- Too many scheduled reports: Limit active schedules per user
- Data access violation: Report shows only data user authorized to see`,
};

async function main() {
  console.log('\n🧹 Cleaning ALL remaining tickets...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const [issueId, description] of Object.entries(CLEANED)) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: ${issue.title}`);

      const result = await updateIssue(issue.id, description);

      if (result.success) {
        console.log(`   ✅ Cleaned\n`);
        updated++;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Total cleaned: ${updated} tickets\n`);
  console.log('All user stories now have:\n');
  console.log('  ❌ No time estimates removed');
  console.log('  ❌ No cost estimates removed');
  console.log('  ✅ SOC 2 minimum requirements kept');
  console.log('  ✅ Realistic acceptance criteria\n');
}

main().catch(console.error);
