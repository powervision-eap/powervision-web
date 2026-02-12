#!/usr/bin/env node
/**
 * Create sub-issues from original plan data
 * This is more reliable than parsing descriptions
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

async function getTeamId() {
  const query = `
    query {
      teams {
        nodes {
          id
          key
        }
      }
    }
  `;
  const data = await executeMutation(query);
  const team = data.teams.nodes.find(t => t.key === 'POW');
  return team ? team.id : data.teams.nodes[0].id;
}

async function getBacklogStateId(teamId) {
  const query = `
    query GetStates($teamId: String!) {
      team(id: $teamId) {
        states {
          nodes {
            id
            name
          }
        }
      }
    }
  `;
  const data = await executeMutation(query, { teamId });
  const backlogState = data.team.states.nodes.find(s => s.name === 'Backlog');
  return backlogState?.id;
}

async function getIssue(identifier) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        id
        identifier
        title
        team {
          id
        }
      }
    }
  `;
  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function createSubIssue(parentId, teamId, stateId, title) {
  const query = `
    mutation CreateIssue($teamId: String!, $parentId: String!, $stateId: String!, $title: String!) {
      issueCreate(input: {
        teamId: $teamId
        parentId: $parentId
        stateId: $stateId
        title: $title
      }) {
        success
        issue {
          identifier
          title
        }
      }
    }
  `;
  const data = await executeMutation(query, { teamId, parentId, stateId, title });
  return data.issueCreate;
}

// Original task data from restructure plan
const STORY_TASKS = {
  'POW-1': [
    'Configure HSTS, X-Frame-Options, X-Content-Type-Options headers',
    'Implement Content Security Policy (CSP) with strict directives',
    'Add security.txt file for vulnerability reporting',
    'Configure CORS policies for API routes',
    'Test CSP in development and staging environments',
    'Document security headers configuration and rationale',
  ],
  'POW-2': [
    'Design audit log schema (userId, action, entityType, entityId, changes, ipAddress, userAgent, timestamp)',
    'Implement audit logging for login, logout, password reset, OTP verification',
    'Add rate limiting middleware (max 5 failed login attempts per 15 minutes)',
    'Implement account lockout after repeated failures',
    'Create audit log query API with filtering and export',
    'Add audit log retention policy (7 years for compliance)',
  ],
  'POW-3': [
    'Create user profile edit form with validation (React Hook Form + Zod)',
    'Implement PATCH /api/users/:id endpoint with authorization checks',
    'Add soft delete functionality (deletedAt field)',
    'Implement user reactivation feature',
    'Log all profile changes in audit log',
    'Add user deactivation confirmation modal',
  ],
  'POW-4': [
    'Define data scoping rules per role (Admin: all data, HR POC: own org, Consultant: assigned cases)',
    'Implement database query filters based on user role and organization',
    'Add middleware to inject scoping filters on all API routes',
    'Test data isolation between organizations',
    'Implement "organization switcher" for multi-org users',
    'Add audit logging for data access attempts',
  ],
  'POW-16': [
    'Define HR POC-specific report requirements with SMEs',
    'Design report data scoping rules (organization-level access only)',
    'Specify PII/PHI masking rules for HR POC reports',
    'Document HR POC report access controls',
    'Create wireframes for HR POC report portal',
  ],
  'POW-17': [
    'Create .nvmrc and document Node version (24.11.1)',
    'Write comprehensive README with setup instructions',
    'Create docker-compose.yml for local PostgreSQL',
    'Configure environment variables (.env.example)',
    'Set up GitHub Actions CI/CD pipeline (lint, test, build)',
    'Document deployment process to Azure AKS',
  ],
  'POW-18': [
    'Design database schema (users, sessions, audit_logs, organizations, roles)',
    'Create Prisma schema with proper relationships and constraints',
    'Write initial migration scripts',
    'Implement audit logging triggers/middleware',
    'Add database seed script for development data',
    'Configure connection pooling and query optimization',
    'Document schema design decisions',
  ],
  'POW-19': [
    'Create optimized Dockerfile for Next.js production build',
    'Write docker-compose.yml for local testing',
    'Create Kubernetes manifests (deployment, service, ingress, HPA)',
    'Implement /api/health endpoint for liveness/readiness probes',
    'Configure HPA with CPU/memory triggers (70% threshold)',
    'Document deployment and rollback procedures',
  ],
  'POW-20': [
    'Design and implement login form UI with email/password fields, "Forgot Password?" link, and loading states',
    'Add client-side form validation (email format, password min length, display errors)',
    'Create POST /api/auth/login endpoint: verify credentials against database, hash password comparison',
    'Generate 6-digit OTP, store in Redis with 10-min expiry, send via email service with error handling',
    'Build OTP verification screen: 6-digit code input, resend OTP button, countdown timer, error display',
    'Create POST /api/auth/verify-otp endpoint: validate OTP, check expiry, rate limit (max 3 attempts)',
    'Generate JWT session token with user claims, set httpOnly cookie with secure flags, 15-min expiry',
    'Write comprehensive tests: unit tests for endpoints, E2E tests for login flow, error scenario tests',
  ],
  'POW-21': [
    'Design password reset request form (email input)',
    'Create POST /api/auth/forgot-password endpoint (generate reset token, send email)',
    'Implement reset token generation (UUID, 15-minute expiry, one-time use)',
    'Design password reset form with new password fields',
    'Create POST /api/auth/reset-password endpoint (validate token, update password)',
    'Implement email templates for password reset',
    'Write tests for reset flow and edge cases',
  ],
  'POW-22': [
    'Implement session middleware to verify JWT on protected routes',
    'Add session refresh logic (extend expiry on activity)',
    'Create automatic logout after 15 minutes of inactivity',
    'Implement route guards for authenticated routes',
    'Add "session expired" redirect logic',
    'Create session management utilities (getSession, destroySession)',
    'Write tests for session lifecycle',
  ],
  'POW-23': [
    'Design user list table with columns (name, email, role, organization, status)',
    'Implement GET /api/users with pagination (100 per page)',
    'Add search functionality (by name, email)',
    'Add filter dropdowns (by role, organization, status)',
    'Implement sorting (by name, created date)',
    'Add export to CSV functionality',
  ],
  'POW-24': [
    'Design user invitation form (email, role, organization)',
    'Create POST /api/users/invite endpoint (generate invitation token)',
    'Implement invitation email with onboarding link',
    'Design onboarding flow (set password, accept terms)',
    'Create GET /api/invitations/:token to validate invitation',
    'Implement invitation expiry (7 days)',
  ],
  'POW-25': [
    'Define role permission matrix (Admin, Manager, Consultant, HR POC)',
    'Implement authorization middleware for API routes',
    'Add role-based checks on all sensitive operations',
    'Create permission testing utilities',
    'Document permission matrix in codebase',
    'Write authorization tests for each role',
  ],
  'POW-26': [
    'Create role-based route guards for frontend',
    'Implement conditional rendering based on user role',
    'Hide/disable UI elements user cannot access',
    'Add role-specific navigation menus',
    'Implement permission checking hooks',
    'Add loading states while checking permissions',
  ],
  'POW-27': [
    'Gather report requirements from SMEs (what metrics, KPIs, filters)',
    'Define report types (Utilization, Account, Survey Analytics, Engagement)',
    'Design data models and calculation formulas',
    'Document report specifications and business rules',
    'Get stakeholder approval on report designs',
  ],
  'POW-28': [
    'Design report UI mockups with filters and visualizations',
    'Define report filtering options (date range, organization, status)',
    'Specify chart types and data visualizations',
    'Design report scheduling system (daily, weekly, monthly)',
    'Design email delivery format for scheduled reports',
  ],
};

async function main() {
  console.log('\n📋 Creating sub-issues from original plan data...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const teamId = await getTeamId();
  const stateId = await getBacklogStateId(teamId);

  if (!stateId) {
    console.error('❌ Could not find Backlog state');
    return;
  }

  let totalSubIssuesCreated = 0;

  for (const [storyId, tasks] of Object.entries(STORY_TASKS)) {
    try {
      const story = await getIssue(storyId);
      console.log(`📝 ${story.identifier}: ${story.title}`);
      console.log(`   Creating ${tasks.length} sub-issues...`);

      for (const task of tasks) {
        try {
          const result = await createSubIssue(story.id, story.team.id, stateId, task);

          if (result.success) {
            console.log(`   ✅ ${result.issue.identifier}: ${task.substring(0, 60)}...`);
            totalSubIssuesCreated++;
          }

          await new Promise(resolve => setTimeout(resolve, 300));
        } catch (error) {
          console.error(`   ❌ Error creating sub-issue: ${error.message}`);
        }
      }

      console.log();
      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error processing ${storyId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Sub-issues created: ${totalSubIssuesCreated}`);
  console.log('\n💡 All tasks are now proper Linear sub-issues!');
  console.log('   Each task can be tracked individually and linked to PRs.\n');
}

main().catch(console.error);
