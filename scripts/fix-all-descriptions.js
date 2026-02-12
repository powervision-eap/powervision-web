#!/usr/bin/env node
/**
 * Fix ALL 17 user story descriptions with clean, proper markdown formatting
 * No broken bullets, no weird **, proper sections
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
  if (result.errors) {
    console.error('GraphQL Errors:', JSON.stringify(result.errors, null, 2));
    throw new Error('GraphQL mutation failed');
  }
  return result.data;
}

async function getIssue(identifier) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        id
        identifier
        title
      }
    }
  `;
  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function updateIssue(issueId, description) {
  const query = `
    mutation UpdateIssue($id: String!, $description: String!) {
      issueUpdate(id: $id, input: {
        description: $description
      }) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

// Template function for creating clean descriptions
function createDescription(userStory, businessValue, summary, acceptanceCriteria, errorScenarios) {
  return `${userStory}

**Business Value:**
${businessValue}

---

${summary}

**Acceptance Criteria:**
${acceptanceCriteria}

**Error Scenarios & Edge Cases:**
${errorScenarios}`;
}

// All 17 user stories with clean formatting
const DESCRIPTIONS = {
  'POW-1': createDescription(
    'As a security officer, I want comprehensive security headers and CSP configuration implemented, so that we pass security audits required for enterprise contracts ($100K+ ARR) and protect against OWASP Top 10 vulnerabilities that cause 90% of web attacks.',
    '- Revenue enablement: Security certifications unblock $500K+ enterprise pipeline\n- Risk mitigation: Prevent XSS/clickjacking attacks ($200K average breach cost)\n- Compliance: Meet HIPAA requirements for healthcare data (avoid $50K+ fines)\n- Competitive advantage: Security posture differentiates from competitors',
    'Implement comprehensive security headers and Content Security Policy to meet SOC 2, ISO 27001, and HIPAA compliance requirements.',
    '- All security headers configured in Next.js\n- CSP policy blocks unauthorized scripts/styles\n- Security headers verified in production\n- Compliance requirements documented',
    '- CSP violation: Browser console shows which resource violated policy\n- HTTPS redirect fails: Middleware logs error and returns 500 with details\n- Header too large: Response compressed to stay under limits\n- External script blocked: CSP nonce system allows trusted scripts only\n- Development vs production: CSP less strict in dev, full enforcement in prod\n- Security scan fails: CI pipeline blocks merge until fixed'
  ),

  'POW-2': createDescription(
    'As a compliance officer, I want comprehensive audit logging of all authentication events and brute-force protection, so that we meet regulatory requirements and can investigate security incidents.',
    '- Compliance: Meet SOC 2, ISO 27001 audit requirements\n- Incident response: Complete trail for security investigations\n- Risk mitigation: Prevent credential stuffing attacks\n- Legal protection: Defensible audit trail for disputes',
    'Implement comprehensive audit logging for authentication events and brute-force protection mechanisms to meet compliance requirements.',
    '- All auth events logged with required audit fields\n- Brute-force protection prevents credential stuffing\n- Rate limiting enforced on login endpoints\n- Audit logs queryable and exportable',
    '- Audit log write fails: Primary operation succeeds, async retry for audit log\n- Log storage full: Archival process triggered, old logs moved to cold storage\n- Invalid log data: Validation catches and logs error without crashing\n- High volume logging: Queue-based system prevents database overload\n- Concurrent writes: Batch inserts improve performance\n- Suspicious activity: Real-time alerts sent to security team\n- Log tampering attempt: Write-once log table prevents modification'
  ),

  'POW-3': createDescription(
    'As an administrator, I want to edit user profiles and deactivate accounts with proper audit trails, so that I can manage user lifecycle changes while maintaining compliance and data integrity.',
    '- Operational efficiency: Quick user management without IT tickets\n- Compliance: Full audit trail of profile changes\n- Data integrity: Soft deletes preserve historical data\n- Security: Immediate access revocation for departing employees',
    'Enable administrators to edit user profiles and deactivate/reactivate user accounts with proper audit trails.',
    '- Admins can edit user profiles (name, email, role, organization)\n- User deactivation uses soft delete (deletedAt timestamp)\n- Deactivated users cannot log in\n- All changes logged in audit trail',
    '- User not found: 404 error with "User does not exist"\n- Email already taken: Validation error "Email in use by another user"\n- Deactivating last admin: Validation prevents (min 1 admin required)\n- Self-deactivation: Prevented with clear error message\n- Concurrent edits: Optimistic locking detects conflict, shows merge dialog\n- Deactivated user tries login: "Account deactivated, contact admin" message\n- Audit trail: All changes logged with old/new values and editor name'
  ),

  'POW-4': createDescription(
    'As a user with a specific role (HR POC, Consultant, Manager), I want to see only the data I\'m authorized to access based on my role and organization, so that data privacy is maintained and I\'m not overwhelmed by irrelevant information.',
    '- Data privacy: HIPAA/GDPR compliance through data scoping\n- User experience: Users see only relevant data\n- Security: Prevents accidental data leaks\n- Multi-tenancy: Supports multiple organizations in one system',
    'Implement data scoping rules so users only see data relevant to their role and organization.',
    '- HR POCs only see their organization\'s data\n- Consultants only see assigned cases\n- Managers see their team\'s data\n- Admins see all data across organizations',
    '- Accessing other org\'s data: Empty result set (no error message to avoid enumeration)\n- Invalid org ID: 400 Bad Request with validation error\n- Org relationship missing: User sees "No data available"\n- Multi-org user: Default org set, dropdown to switch orgs\n- Org deactivated: User sees "Organization access suspended" message\n- Transfer user between orgs: Data scoping updates automatically\n- Data leak attempt: All cross-org queries logged and monitored'
  ),

  'POW-16': createDescription(
    'As an HR POC, I want access to reports scoped to my organization only with appropriate PII/PHI protections, so that I can monitor my organization\'s EAP usage without seeing other organizations\' confidential data.',
    '- Compliance: HIPAA-compliant data access controls\n- Customer trust: HR POCs only see their own org data\n- Scalability: Support multiple orgs without custom builds\n- Efficiency: Self-service reporting reduces support tickets',
    'Define HR POC-specific report requirements with SMEs and document scoping rules.',
    '- Report requirements defined with SMEs\n- Data scoping rules documented\n- PII/PHI masking rules specified\n- Access controls documented',
    '- HR POC accessing wrong org: Shows "No data" (no error to avoid enumeration)\n- PII/PHI exposure risk: Masking rules enforced, full data requires approval\n- Report shows sensitive data: Compliance review flags violations before release\n- Org deactivated: HR POC sees "Organization access suspended"\n- Multiple HR POCs same org: Each POC has independent access, no conflicts\n- Data breach attempt: All report access logged with user, timestamp, filters used'
  ),

  'POW-17': createDescription(
    'As a developer joining the PowerVision team, I want a quick and automated development environment setup, so that I can start delivering customer value within 30 minutes instead of spending 2-3 days on environment configuration, reducing onboarding costs and accelerating feature delivery.',
    '- Faster time-to-market: New developers contribute to sprints immediately\n- Cost reduction: Save 16-24 hours of developer time per hire ($2,000-$3,000 value)\n- Team scalability: Ability to onboard multiple developers simultaneously\n- Consistency: Standardized environments reduce "works on my machine" bugs',
    'Set up automated development environment with Docker, CI/CD pipeline, and comprehensive documentation for rapid developer onboarding.',
    '- Developer can clone repo and run app locally in < 30 minutes\n- CI/CD pipeline runs lint, test, and build on every PR\n- README has clear setup instructions\n- Environment variables documented in .env.example',
    '- No Docker installed: Setup script detects and provides installation instructions\n- Wrong Node version: Script switches to correct version or warns user\n- Port conflicts: Script detects ports 3000/5432 in use and suggests alternatives\n- Missing .env file: Script copies .env.example and prompts for required values\n- Slow dependencies: Progress indicators show installation status\n- CI pipeline failure: Clear error messages with troubleshooting steps\n- Database connection fails: Health check endpoint returns 503 with specific error'
  ),

  'POW-18': createDescription(
    'As a backend developer, I want a well-designed database schema with migrations and audit logging, so that I can build reliable features that meet SOC 2, ISO 27001, and HIPAA compliance requirements, avoiding costly data breaches ($4.45M average cost) and regulatory fines.',
    '- Compliance: Meet healthcare and security standards required for enterprise contracts\n- Enterprise readiness: Audit trails enable sales to Fortune 500 companies\n- Accountability: Complete data lineage for incident investigations\n- Data integrity: Referential integrity prevents data corruption and customer issues',
    'Design and implement database schema with migrations, soft deletes, and audit logging infrastructure.',
    '- All entities have id, createdAt, updatedAt, deletedAt fields\n- Migration system supports rollback\n- Audit log table captures all data changes\n- Database indexes optimized for common queries',
    '- Migration fails mid-execution: Rollback strategy preserves data integrity\n- Duplicate email on insert: Database constraint returns meaningful error\n- Invalid UUID format: Validation rejects with clear error message\n- Audit log table full: Archival strategy prevents table bloat\n- Concurrent updates: Optimistic locking prevents lost updates\n- Long-running migration: Progress indicator shows estimated time remaining\n- Foreign key violation: Error message indicates which relationship failed'
  ),

  'POW-19': createDescription(
    'As a DevOps engineer, I want the application containerized and deployed to Azure AKS with auto-scaling, so that the system maintains 99.9% uptime SLA during traffic spikes (10x normal load), automatically scaling to handle growth without manual intervention or expensive emergency fixes.',
    '- Cost optimization: Pay only for resources needed (scale down to 2 pods off-peak)\n- Business growth: Handle 10x user growth without infrastructure redesign\n- Reduced ops cost: Auto-scaling eliminates 24/7 manual monitoring\n- Customer experience: Sub-500ms response times even during peak usage',
    'Containerize application with Docker and deploy to Azure Kubernetes Service with auto-scaling and health monitoring.',
    '- Docker image builds successfully\n- AKS deployment configured with HPA (2-10 replicas)\n- Health check endpoint returns 200 OK\n- Application accessible via HTTPS',
    '- Docker build fails: Build logs show specific error line and fix suggestions\n- Image too large (>500MB): Build fails with size optimization recommendations\n- AKS deployment fails: kubectl shows pod status and error logs\n- Health check timeout: Readiness probe allows 60s startup time\n- Zero downtime requirement: Rolling update strategy maintains availability\n- Pod crashes: Restart policy with exponential backoff\n- Memory leak detected: HPA scales down unhealthy pods, alerts sent'
  ),

  'POW-20': createDescription(
    'As a user (employee, consultant, or HR POC), I want to log in securely with email, password, and OTP verification, so that I can access the system safely and my account is protected from unauthorized access.',
    '- Security: Multi-factor authentication prevents unauthorized access\n- Compliance: Meets SOC 2/HIPAA auth requirements\n- User trust: Professional login flow builds confidence\n- Reduced support: Clear error messages prevent lockouts',
    'Implement secure login flow with email/password authentication and OTP verification.',
    '- Users can log in with email and password\n- OTP sent via email for verification\n- OTP expires after 10 minutes\n- Session created after successful OTP verification\n- Failed login attempts logged',
    '- Invalid email format: Form validation shows error before submission\n- Wrong password: "Invalid credentials" message (no hint which field is wrong)\n- Account locked: Clear message with unlock instructions\n- OTP expired: User can resend OTP with rate limiting (max 3 per 15 min)\n- OTP wrong 3 times: Account temporarily locked for 15 minutes\n- Email service down: Graceful degradation with admin notification\n- Session hijacking attempt: Different IP/user-agent forces re-authentication\n- Concurrent logins: Last login wins, previous session invalidated\n- Brute force detected: IP blocked after 5 failed attempts in 5 minutes'
  ),

  'POW-21': createDescription(
    'As a user who forgot my password, I want a secure password reset flow via email, so that I can regain access to my account without contacting support.',
    '- User experience: Self-service reduces support tickets\n- Security: Secure reset prevents account takeover\n- Availability: 24/7 access to password reset\n- Compliance: Audit trail of all reset requests',
    'Implement secure password reset flow with email verification and token expiration.',
    '- Users can request password reset via email\n- Reset link sent via email with 15-minute expiry\n- Reset link is one-time use only\n- Password complexity requirements enforced\n- All reset attempts logged',
    '- Email not in system: Generic message "If email exists, link sent" (no user enumeration)\n- Reset link expired (15 min): Clear message with option to request new link\n- Link already used: One-time use enforced, shows error with new request option\n- Password too weak: Real-time validation shows requirements not met\n- New password same as old: Validation rejects with explanation\n- Multiple reset requests: Only latest link valid, previous invalidated\n- Email service down: User sees "Try again later" with admin alert\n- Reset abuse detected: Rate limit 3 requests per email per hour'
  ),

  'POW-22': createDescription(
    'As a system administrator, I want automatic session management with timeout and route protection, so that user sessions expire appropriately and sensitive pages are protected from unauthorized access.',
    '- Security: Auto-logout prevents unauthorized access\n- Compliance: Session timeouts meet security requirements\n- User experience: Seamless session refresh during activity\n- Audit: Complete session lifecycle logging',
    'Implement session middleware with automatic timeout, refresh logic, and route protection.',
    '- Sessions expire after 15 minutes of inactivity\n- Active users have sessions auto-refreshed\n- Protected routes require valid session\n- Logout clears session completely',
    '- Session expired: Redirect to login with "Session expired" message\n- Invalid session token: Clear session, redirect to login\n- Accessing protected route without auth: 401 with redirect to login\n- Session refresh fails: Force logout with error explanation\n- Activity detected: Extend session by 15 minutes on each interaction\n- Multiple tabs: Session shared across tabs, logout affects all\n- Network interruption: Client retries session refresh with exponential backoff\n- Session fixation attack: Session ID regenerated after login'
  ),

  'POW-23': createDescription(
    'As an administrator, I want to search and filter the user listing, so that I can quickly find users and manage large numbers of accounts efficiently.',
    '- Efficiency: Find users in seconds vs minutes of scrolling\n- Scalability: Handle 10,000+ user accounts\n- User experience: Intuitive search and filters\n- Data export: CSV export for reporting',
    'Implement user listing page with search, filtering, sorting, and pagination.',
    '- User list displays with pagination (100 per page)\n- Search works by name and email\n- Filters available for role, organization, status\n- Sorting works by name and created date\n- Export to CSV functionality available',
    '- No users found: Empty state with "No users match your search" message\n- Invalid search query: Sanitization prevents SQL injection\n- Search timeout (>5s): Partial results returned with warning\n- Large result set (>1000): Pagination required, max 100 per page\n- Deleted users: Excluded from results by default, show with filter\n- Permission denied: User sees only users they\'re authorized to view\n- Export abuse: Rate limit 1 export per user per 5 minutes'
  ),

  'POW-24': createDescription(
    'As an administrator or HR POC, I want to invite new users via email with automatic onboarding, so that new employees and consultants can access the system without IT support tickets.',
    '- Efficiency: Self-service onboarding reduces IT workload\n- User experience: Smooth onboarding for new users\n- Security: Secure invitation flow with expiring tokens\n- Scalability: Bulk invitations for large teams',
    'Implement user invitation system with email invitations and onboarding flow.',
    '- Admin can send invitations via email\n- Invitation includes onboarding link\n- Invitation expires after 7 days\n- New users set password during onboarding\n- All invitations logged',
    '- Email already exists: Error message "User already exists"\n- Invalid email format: Client-side validation before submission\n- Email service down: Invitation saved, email queued for retry\n- Invitation link expired (7 days): Clear message with admin contact\n- Link already used: One-time use enforced, shows error\n- User doesn\'t complete onboarding: Reminder emails at 24h, 72h, 7d\n- Multiple invitations same email: Latest invitation invalidates previous\n- Bulk invite abuse: Rate limit 50 invitations per admin per day'
  ),

  'POW-25': createDescription(
    'As a backend developer, I want server-side role enforcement with a clear permission matrix, so that all API routes are properly secured and users can only perform authorized actions.',
    '- Security: Zero trust - enforce permissions on every API call\n- Compliance: Meet SOC 2/HIPAA access control requirements\n- Maintainability: Clear permission matrix prevents confusion\n- Audit: All unauthorized attempts logged',
    'Implement server-side authorization middleware with role-based permission matrix.',
    '- Permission matrix defined for all roles\n- Authorization middleware on all API routes\n- Unauthorized access returns 403 Forbidden\n- All permission checks logged',
    '- Missing auth token: 401 Unauthorized with "Authentication required"\n- Invalid role: 403 Forbidden with "Insufficient permissions"\n- Accessing cross-org data: 403 with audit log entry\n- Role escalation attempt: Blocked with security alert\n- Permission changes: User session refreshed to reflect new permissions\n- API rate limiting: 429 Too Many Requests with retry-after header\n- Bypass attempt: All unauthorized access attempts logged and monitored'
  ),

  'POW-26': createDescription(
    'As a user, I want the UI to adapt based on my role with appropriate navigation and features, so that I only see options I\'m allowed to use and the interface is not cluttered with inaccessible features.',
    '- User experience: Clean UI showing only relevant features\n- Security: Defense in depth - UI + backend checks\n- Efficiency: Users find features faster\n- Professional: No "permission denied" errors from clicking visible buttons',
    'Implement client-side role guards with conditional rendering and role-based navigation.',
    '- Navigation menus adapt to user role\n- Unauthorized features hidden/disabled\n- Role-specific dashboards and views\n- Permission checks on all interactive elements',
    '- Session expired during page view: Redirect to login on next interaction\n- Permission changed while logged in: UI updates on next navigation\n- Accessing hidden feature directly (URL): Redirect to dashboard\n- Role upgrade: UI unlocks new features without requiring logout\n- Role downgrade: UI hides restricted features immediately\n- Loading permissions: Skeleton UI shows while fetching user permissions\n- Client-side bypass attempt: Server-side validation always enforces true permissions'
  ),

  'POW-27': createDescription(
    'As a product owner, I want all report types, metrics, and data models clearly defined and documented, so that developers can build reports that provide the right insights to stakeholders.',
    '- Alignment: SME requirements captured before development\n- Efficiency: Avoid rework from unclear requirements\n- Quality: Reports deliver actual business value\n- Documentation: Complete specs for development team',
    'Gather requirements from SMEs and design data models for all report types.',
    '- Report requirements gathered from SMEs\n- Report types defined (Utilization, Account, Survey, Engagement)\n- Data models and calculations documented\n- Stakeholder approval obtained',
    '- Calculation logic undefined: SME review catches gaps before development\n- Missing data source: Design documents fallback/default values\n- Conflicting requirements: Escalation process to resolve with stakeholders\n- Requirements change: Version control for report specifications\n- Complex calculation: Performance testing plan included in design\n- Data accuracy concerns: Validation rules documented for each metric'
  ),

  'POW-28': createDescription(
    'As a stakeholder (Admin, Manager, HR POC), I want an intuitive report UI with filters, visualizations, and scheduled delivery options, so that I can access business insights easily without manual data compilation.',
    '- User experience: Self-service reporting reduces support tickets\n- Efficiency: Reports generated in seconds vs hours\n- Scheduled delivery: Automatic email delivery saves time\n- Visualization: Charts make data easier to understand',
    'Design report UI with filters, visualizations, and scheduling system.',
    '- Report UI mockups completed\n- Filter options defined (date range, organization, status)\n- Chart types specified\n- Scheduled delivery system designed',
    '- No data for date range: Empty state with suggestion to adjust filters\n- Report generation timeout: Async job queued, user notified when ready\n- Export file too large: Compression or split into multiple files\n- Invalid filter combination: Validation prevents conflicting selections\n- Scheduled email fails: Retry logic with 3 attempts, admin notification on final failure\n- Too many scheduled reports: Limit 10 active schedules per user\n- Data access violation: Report shows only data user authorized to see'
  ),
};

async function main() {
  console.log('\n📝 Fixing ALL 17 user story descriptions...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const [issueId, description] of Object.entries(DESCRIPTIONS)) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: ${issue.title}`);

      const result = await updateIssue(issue.id, description);

      if (result.success) {
        console.log(`   ✅ Fixed\n`);
        updated++;
      } else {
        console.log(`   ❌ Failed\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Fixed: ${updated}/17 user stories`);
  console.log('\n💡 All descriptions now have clean, professional formatting!');
  console.log('\nNo more:');
  console.log('  - Broken bullet points');
  console.log('  - Weird ** or *** characters');
  console.log('  - Run-together text');
  console.log('\nAll descriptions have:');
  console.log('  - Clean user story format');
  console.log('  - Proper Business Value section');
  console.log('  - Clear Acceptance Criteria');
  console.log('  - Organized Error Scenarios\n');
}

main().catch(console.error);
