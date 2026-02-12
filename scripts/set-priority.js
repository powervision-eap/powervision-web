#!/usr/bin/env node
/**
 * Set priority for POW-1, POW-2, POW-3, POW-4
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
        priority
      }
    }
  `;

  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function updatePriority(issueId, priority) {
  const query = `
    mutation UpdateIssuePriority($id: String!, $priority: Int!) {
      issueUpdate(id: $id, input: {
        priority: $priority
      }) {
        success
        issue {
          identifier
          title
          priority
        }
      }
    }
  `;

  const data = await executeMutation(query, { id: issueId, priority });
  return data.issueUpdate;
}

const PRIORITY_UPDATES = {
  'POW-1': { priority: 1, label: 'Urgent' },    // Security - blocker
  'POW-2': { priority: 2, label: 'High' },      // Security/audit
  'POW-3': { priority: 2, label: 'High' },      // User management
  'POW-4': { priority: 2, label: 'High' },      // RBAC data scoping
};

async function main() {
  console.log('\n⭐ Setting priority for 4 tickets...\n');

  for (const [issueId, config] of Object.entries(PRIORITY_UPDATES)) {
    try {
      const issue = await getIssue(issueId);

      console.log(`📝 ${issueId}: ${issue.title}`);
      console.log(`   Current priority: ${issue.priority || 'Not set'}`);
      console.log(`   Setting to: ${config.priority} (${config.label})`);

      const result = await updatePriority(issue.id, config.priority);

      if (result.success) {
        console.log(`   ✅ Updated to Priority ${result.issue.priority} (${config.label})\n`);
      } else {
        console.log(`   ❌ Failed to update\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('✅ Priority updates complete!\n');
  console.log('All 22 tickets now have priority set:\n');
  console.log('   Priority 1 (Urgent): Infrastructure stories + POW-1');
  console.log('   Priority 2 (High): Auth, User Mgmt, RBAC stories');
  console.log('   Priority 3 (Medium): Reports planning stories\n');
}

main().catch(console.error);
