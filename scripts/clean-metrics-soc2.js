#!/usr/bin/env node
/**
 * Clean up metrics - remove time/cost estimates
 * Keep only minimum SOC 2 compliance requirements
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
      issueUpdate(id: $id, input: { description: $description }) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

// Cleaned descriptions with minimum SOC 2 requirements
const CLEANED = {
  'POW-1': `As a security officer, I want comprehensive security headers and CSP configuration implemented, so that we pass security audits required for enterprise contracts and protect against OWASP Top 10 vulnerabilities.

**Business Value:**
- Revenue enablement: Security certifications unblock enterprise sales
- Risk mitigation: Prevent XSS/clickjacking attacks
- Compliance: Meet HIPAA requirements for healthcare data
- Competitive advantage: Security posture differentiates from competitors

---

Implement comprehensive security headers and Content Security Policy to meet SOC 2, ISO 27001, and HIPAA compliance requirements.

**Acceptance Criteria:**
- All security headers configured in Next.js
- CSP policy blocks unauthorized scripts/styles
- Security headers verified in production
- Compliance requirements documented

**Error Scenarios & Edge Cases:**
- CSP violation: Browser console shows which resource violated policy
- HTTPS redirect fails: Middleware logs error and returns 500 with details
- Header too large: Response compressed to stay under limits
- External script blocked: CSP nonce system allows trusted scripts only
- Development vs production: CSP less strict in dev, full enforcement in prod
- Security scan fails: CI pipeline blocks merge until fixed`,

  'POW-17': `As a developer joining the PowerVision team, I want a quick and automated development environment setup, so that I can start contributing to the project without lengthy manual configuration.

**Business Value:**
- Faster onboarding: New developers contribute immediately
- Cost reduction: Minimal time spent on environment setup
- Team scalability: Ability to onboard multiple developers simultaneously
- Consistency: Standardized environments reduce configuration issues

---

Set up automated development environment with Docker, CI/CD pipeline, and comprehensive documentation for rapid developer onboarding.

**Acceptance Criteria:**
- Developer can clone repo and run app locally with automated setup
- CI/CD pipeline runs lint, test, and build on every PR
- README has clear setup instructions
- Environment variables documented in .env.example

**Error Scenarios & Edge Cases:**
- No Docker installed: Setup script detects and provides installation instructions
- Wrong Node version: Script switches to correct version or warns user
- Port conflicts: Script detects ports in use and suggests alternatives
- Missing .env file: Script copies .env.example and prompts for required values
- Slow dependencies: Progress indicators show installation status
- CI pipeline failure: Clear error messages with troubleshooting steps
- Database connection fails: Health check endpoint returns 503 with specific error`,

  'POW-18': `As a backend developer, I want a well-designed database schema with migrations and audit logging, so that I can build reliable features that meet SOC 2, ISO 27001, and HIPAA compliance requirements.

**Business Value:**
- Compliance: Meet healthcare and security standards required for enterprise contracts
- Enterprise readiness: Audit trails enable sales to Fortune 500 companies
- Accountability: Complete data lineage for incident investigations
- Data integrity: Referential integrity prevents data corruption and customer issues

---

Design and implement database schema with migrations, soft deletes, and audit logging infrastructure.

**Acceptance Criteria:**
- All entities have id, createdAt, updatedAt, deletedAt fields
- Migration system supports rollback
- Audit log table captures all data changes
- Database indexes optimized for common queries

**Error Scenarios & Edge Cases:**
- Migration fails mid-execution: Rollback strategy preserves data integrity
- Duplicate email on insert: Database constraint returns meaningful error
- Invalid UUID format: Validation rejects with clear error message
- Audit log table full: Archival strategy prevents table bloat
- Concurrent updates: Optimistic locking prevents lost updates
- Long-running migration: Progress indicator shows estimated time remaining
- Foreign key violation: Error message indicates which relationship failed`,

  'POW-19': `As a DevOps engineer, I want the application containerized and deployed to Azure AKS with auto-scaling, so that the system maintains high availability during traffic spikes and scales automatically without manual intervention.

**Business Value:**
- Cost optimization: Pay only for resources needed (scale down during off-peak)
- Business growth: Handle user growth without infrastructure redesign
- Reduced ops cost: Auto-scaling eliminates 24/7 manual monitoring
- Customer experience: Responsive performance even during peak usage

---

Containerize application with Docker and deploy to Azure Kubernetes Service with auto-scaling and health monitoring.

**Acceptance Criteria:**
- Docker image builds successfully
- AKS deployment configured with HPA (minimum 2 replicas for high availability per SOC 2)
- Health check endpoint returns 200 OK
- Application accessible via HTTPS

**Minimum SOC 2 Infrastructure Requirements:**
- **High Availability**: Minimum 2 replicas (if one pod fails, service remains available)
- **Auto-scaling**: HPA configured to scale based on CPU/memory utilization
- **Health Monitoring**: Liveness and readiness probes configured
- **HTTPS Only**: All traffic encrypted in transit

**Error Scenarios & Edge Cases:**
- Docker build fails: Build logs show specific error line and fix suggestions
- Image too large: Build fails with size optimization recommendations
- AKS deployment fails: kubectl shows pod status and error logs
- Health check timeout: Readiness probe allows adequate startup time
- Zero downtime requirement: Rolling update strategy maintains availability
- Pod crashes: Restart policy with exponential backoff
- Memory leak detected: HPA scales down unhealthy pods, alerts sent`,

  'POW-20': `As a user (employee, consultant, or HR POC), I want to log in securely with email, password, and OTP verification, so that I can access the system safely and my account is protected from unauthorized access.

**Business Value:**
- Security: Multi-factor authentication prevents unauthorized access
- Compliance: Meets SOC 2/HIPAA auth requirements
- User trust: Professional login flow builds confidence
- Reduced support: Clear error messages prevent lockouts

---

Implement secure login flow with email/password authentication and OTP verification.

**Acceptance Criteria:**
- Users can log in with email and password
- OTP sent via email for verification
- OTP expires after reasonable time
- Session created after successful OTP verification
- Failed login attempts logged

**SOC 2 Requirements:**
- **Multi-factor Authentication**: OTP required after password
- **Rate Limiting**: Prevent brute force attacks (limit failed attempts)
- **Account Lockout**: Temporary lockout after repeated failures
- **Audit Logging**: All login attempts logged with IP and timestamp

**Error Scenarios & Edge Cases:**
- Invalid email format: Form validation shows error before submission
- Wrong password: "Invalid credentials" message (no hint which field is wrong)
- Account locked: Clear message with unlock instructions
- OTP expired: User can resend OTP with rate limiting
- OTP wrong multiple times: Account temporarily locked
- Email service down: Graceful degradation with admin notification
- Session hijacking attempt: Different IP/user-agent forces re-authentication
- Concurrent logins: Last login wins, previous session invalidated
- Brute force detected: IP blocked after multiple failed attempts`,

  'POW-22': `As a system administrator, I want automatic session management with timeout and route protection, so that user sessions expire appropriately and sensitive pages are protected from unauthorized access.

**Business Value:**
- Security: Auto-logout prevents unauthorized access
- Compliance: Session timeouts meet security requirements
- User experience: Seamless session refresh during activity
- Audit: Complete session lifecycle logging

---

Implement session middleware with automatic timeout, refresh logic, and route protection.

**Acceptance Criteria:**
- Sessions expire after period of inactivity (per SOC 2 requirements)
- Active users have sessions auto-refreshed
- Protected routes require valid session
- Logout clears session completely

**SOC 2 Requirements:**
- **Session Timeout**: 15-30 minutes of inactivity (configurable)
- **Automatic Logout**: Users logged out after timeout period
- **Secure Tokens**: HttpOnly cookies, no localStorage
- **Session Regeneration**: New session ID after login (prevents fixation attacks)

**Error Scenarios & Edge Cases:**
- Session expired: Redirect to login with "Session expired" message
- Invalid session token: Clear session, redirect to login
- Accessing protected route without auth: 401 with redirect to login
- Session refresh fails: Force logout with error explanation
- Activity detected: Extend session on each interaction
- Multiple tabs: Session shared across tabs, logout affects all
- Network interruption: Client retries session refresh with exponential backoff
- Session fixation attack: Session ID regenerated after login`,
};

async function main() {
  console.log('\n🧹 Cleaning up metrics - keeping only SOC 2 minimums...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const [issueId, description] of Object.entries(CLEANED)) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: ${issue.title}`);
      console.log(`   Removing: time/cost estimates`);
      console.log(`   Keeping: SOC 2 minimum requirements`);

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
  console.log(`✅ Cleaned: ${updated} tickets\n`);
  console.log('📋 SOC 2 Minimum Requirements Kept:\n');
  console.log('  Infrastructure:');
  console.log('  - Minimum 2 replicas (high availability)');
  console.log('  - Auto-scaling configured');
  console.log('  - HTTPS only\n');
  console.log('  Authentication:');
  console.log('  - Multi-factor authentication (OTP)');
  console.log('  - Rate limiting and account lockout');
  console.log('  - Audit logging\n');
  console.log('  Session Management:');
  console.log('  - 15-30 minute session timeout');
  console.log('  - Automatic logout');
  console.log('  - Secure token storage (HttpOnly cookies)');
  console.log('  - Session ID regeneration after login\n');
}

main().catch(console.error);
