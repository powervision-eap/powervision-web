#!/usr/bin/env node
/**
 * Set all Sprint 1 user stories to "Planning" status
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
    throw new Error('GraphQL failed');
  }
  return result.data;
}

async function getTeamStates() {
  const query = `
    query GetTeamStates {
      team(id: "0f95c629-c3d3-4f0b-a816-047f87221e02") {
        states {
          nodes {
            id
            name
            type
          }
        }
      }
    }
  `;
  const data = await executeMutation(query);
  return data.team.states.nodes;
}

async function getIssue(id) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        id
        identifier
        title
        state { name }
        parent { identifier }
      }
    }
  `;
  const data = await executeMutation(query, { id });
  return data.issue;
}

async function updateIssueState(issueId, stateId) {
  const query = `
    mutation UpdateIssue($id: String!, $stateId: String!) {
      issueUpdate(id: $id, input: { stateId: $stateId }) {
        success
        issue {
          identifier
          state { name }
        }
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, stateId });
  return data.issueUpdate;
}

const SPRINT_1_USER_STORIES = [
  'POW-1', 'POW-2', 'POW-3', 'POW-4',
  'POW-16', 'POW-17', 'POW-18', 'POW-19', 'POW-20', 'POW-21', 'POW-22',
  'POW-23', 'POW-24', 'POW-25', 'POW-26', 'POW-27', 'POW-28'
];

async function main() {
  console.log('\n📋 Setting Sprint 1 User Stories to "Planning" Status\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  // Get all team states
  const states = await getTeamStates();
  const planningState = states.find(s => s.name === 'Planning' || s.name === 'For Planning');

  if (!planningState) {
    console.error('❌ Could not find "Planning" or "For Planning" state');
    console.log('\nAvailable states:');
    states.forEach(s => console.log(`  - ${s.name} (${s.type})`));
    return;
  }

  console.log(`✅ Found state: "${planningState.name}" (${planningState.id})\n`);

  let updated = 0;

  for (const issueId of SPRINT_1_USER_STORIES) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: ${issue.title}`);
      console.log(`   Current: ${issue.state.name} → Planning`);

      const result = await updateIssueState(issue.id, planningState.id);

      if (result.success) {
        console.log(`   ✅ Updated\n`);
        updated++;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`❌ Error updating ${issueId}: ${error.message}\n`);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated}/${SPRINT_1_USER_STORIES.length} user stories\n`);
  console.log('All Sprint 1 user stories are now in "Planning" status,');
  console.log('ready for team review before sprint planning.\n');
}

main().catch(console.error);
