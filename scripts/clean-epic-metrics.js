#!/usr/bin/env node
/**
 * Clean epic success metrics - remove arbitrary numbers, keep compliance requirements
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

const CLEANED_EPICS = {
  'POW-5': `Implement secure authentication system with email/OTP login, password reset, session management, and comprehensive audit logging meeting HIPAA and SOC 2 requirements.

**Scope**:

* Login and OTP verification flow
* Password reset and recovery
* Session management and route protection
* Auth audit logging and brute-force protection

**Success Metrics**:

* Session timeout enforced (15-30 minutes per SOC 2)
* All auth events logged in audit trail
* Zero hard-coded credentials in codebase
* Multi-factor authentication (MFA) required`,

  'POW-6': `Establish foundational infrastructure including development environment, CI/CD pipeline, database setup, Docker containerization, and AKS deployment with security configurations.

**Scope**:

* Developer environment setup and tooling
* Database schema, migrations, and audit infrastructure
* Docker containerization and AKS deployment
* Security headers and CSP configuration

**Success Metrics**:

* CI/CD pipeline runs successfully on every commit
* Production deployment automated via AKS
* All security headers passing compliance checks
* Minimum 2 replicas for high availability (SOC 2)`,

  'POW-7': `Build comprehensive user management system for administrators to list, search, invite, onboard, edit, and deactivate users with role assignments.

**Scope**:

* User listing and search functionality
* User invitation and onboarding flow
* User profile editing and deactivation

**Success Metrics**:

* All user changes logged in audit trail
* Zero hard deletes (soft delete only)
* Email invitations sent successfully
* User search with pagination support`,

  'POW-8': `Implement comprehensive role-based access control system with server-side enforcement, client-side guards, and data scoping for Admin, Manager, Consultant, and HR POC roles.

**Scope**:

* Server-side role enforcement and permission matrix
* Client-side role guards and adaptive navigation
* Role-based data scoping

**Success Metrics**:

* All API routes protected by RBAC middleware
* Unauthorized access attempts logged and blocked
* Navigation adapts correctly for each role
* Data scoping enforced at query level`,
};

async function main() {
  console.log('\n🧹 Cleaning Epic Success Metrics...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const [issueId, description] of Object.entries(CLEANED_EPICS)) {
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
  console.log(`✅ Total cleaned: ${updated} epics\n`);
  console.log('Removed:\n');
  console.log('  ❌ "Authentication success rate > 99%"');
  console.log('  ❌ "Development environment setup time < 30 minutes"');
  console.log('  ❌ "User invitation flow completion rate > 90%"');
  console.log('  ❌ "User search returns results in < 500ms"\n');
  console.log('Kept:\n');
  console.log('  ✅ "Session timeout enforced (15-30 minutes per SOC 2)"');
  console.log('  ✅ "Minimum 2 replicas for high availability (SOC 2)"');
  console.log('  ✅ "All API routes protected by RBAC middleware"\n');
}

main().catch(console.error);
