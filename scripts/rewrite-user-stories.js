#!/usr/bin/env node
/**
 * Rewrite user stories in proper Agile format
 * Format: "As a [role], I want [feature], so that [benefit]"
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
        description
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
        issue {
          identifier
          title
        }
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

// User story format rewrites
const USER_STORY_FORMATS = {
  'POW-17': {
    userStory: `**As a** developer joining the PowerVision team,
**I want** a quick and automated development environment setup,
**so that** I can start contributing code within 30 minutes without manual configuration.`,
  },

  'POW-18': {
    userStory: `**As a** backend developer,
**I want** a well-designed database schema with migrations and audit logging,
**so that** I can build features on a solid data foundation that meets compliance requirements.`,
  },

  'POW-19': {
    userStory: `**As a** DevOps engineer,
**I want** the application containerized and deployed to Azure AKS with auto-scaling,
**so that** the system can handle production traffic reliably with minimal manual intervention.`,
  },

  'POW-1': {
    userStory: `**As a** security officer,
**I want** comprehensive security headers and CSP configuration implemented,
**so that** the application meets SOC 2, ISO 27001, and HIPAA security requirements.`,
  },

  'POW-20': {
    userStory: `**As a** user (employee, consultant, or HR POC),
**I want** to log in securely with email, password, and OTP verification,
**so that** I can access the system safely and my account is protected from unauthorized access.`,
  },

  'POW-21': {
    userStory: `**As a** user who forgot my password,
**I want** a secure password reset flow via email,
**so that** I can regain access to my account without contacting support.`,
  },

  'POW-22': {
    userStory: `**As a** system administrator,
**I want** automatic session management with timeout and route protection,
**so that** user sessions expire appropriately and sensitive pages are protected from unauthorized access.`,
  },

  'POW-2': {
    userStory: `**As a** compliance officer,
**I want** comprehensive audit logging of all authentication events and brute-force protection,
**so that** we meet regulatory requirements and can investigate security incidents.`,
  },

  'POW-23': {
    userStory: `**As an** administrator,
**I want** to search and filter the user listing,
**so that** I can quickly find users and manage large numbers of accounts efficiently.`,
  },

  'POW-24': {
    userStory: `**As an** administrator or HR POC,
**I want** to invite new users via email with automatic onboarding,
**so that** new employees and consultants can access the system without IT support tickets.`,
  },

  'POW-3': {
    userStory: `**As an** administrator,
**I want** to edit user profiles and deactivate accounts with proper audit trails,
**so that** I can manage user lifecycle changes while maintaining compliance and data integrity.`,
  },

  'POW-25': {
    userStory: `**As a** backend developer,
**I want** server-side role enforcement with a clear permission matrix,
**so that** all API routes are properly secured and users can only perform authorized actions.`,
  },

  'POW-26': {
    userStory: `**As a** user,
**I want** the UI to adapt based on my role with appropriate navigation and features,
**so that** I only see options I'm allowed to use and the interface is not cluttered with inaccessible features.`,
  },

  'POW-4': {
    userStory: `**As a** user with a specific role (HR POC, Consultant, Manager),
**I want** to see only the data I'm authorized to access based on my role and organization,
**so that** data privacy is maintained and I'm not overwhelmed by irrelevant information.`,
  },

  'POW-27': {
    userStory: `**As a** product owner,
**I want** all report types, metrics, and data models clearly defined and documented,
**so that** developers can build reports that provide the right insights to stakeholders.`,
  },

  'POW-28': {
    userStory: `**As a** stakeholder (Admin, Manager, HR POC),
**I want** an intuitive report UI with filters, visualizations, and scheduled delivery options,
**so that** I can access business insights easily without manual data compilation.`,
  },

  'POW-16': {
    userStory: `**As an** HR POC,
**I want** access to reports scoped to my organization only with appropriate PII/PHI protections,
**so that** I can monitor my organization's EAP usage without seeing other organizations' confidential data.`,
  },
};

async function main() {
  console.log('\n✍️  Rewriting user stories in proper Agile format...\n');
  console.log('Format: "As a [role], I want [feature], so that [benefit]"\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const userStories = Object.keys(USER_STORY_FORMATS);
  let updated = 0;

  for (const issueId of userStories) {
    try {
      console.log(`📝 ${issueId}: Fetching current description...`);

      const issue = await getIssue(issueId);
      const newFormat = USER_STORY_FORMATS[issueId];

      // Prepend user story format to existing description
      const newDescription = `${newFormat.userStory}\n\n---\n\n${issue.description}`;

      console.log(`   Adding user story format...`);

      const result = await updateIssue(issue.id, newDescription);

      if (result.success) {
        console.log(`   ✅ ${issueId}: ${issue.title}\n`);
        updated++;
      } else {
        console.log(`   ❌ Failed to update\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated}/17 user stories`);
  console.log('\n✨ All user stories now follow proper Agile format:\n');
  console.log('   "As a [role], I want [feature], so that [benefit]"\n');
  console.log('   This helps communicate:\n');
  console.log('   • WHO needs the feature (role/persona)');
  console.log('   • WHAT they need (capability/feature)');
  console.log('   • WHY they need it (business value)\n');
}

main().catch(console.error);
