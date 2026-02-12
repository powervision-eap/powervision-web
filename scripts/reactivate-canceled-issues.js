#!/usr/bin/env node
/**
 * Reactivate canceled issues (POW-1, POW-2, POW-3, POW-4)
 * Change status from "Canceled" to "Backlog"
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

async function getWorkflowStates() {
  const query = `
    query {
      workflowStates {
        nodes {
          id
          name
          type
        }
      }
    }
  `;

  const data = await executeMutation(query);
  return data.workflowStates.nodes;
}

async function updateIssueState(issueId, stateId) {
  const query = `
    mutation IssueUpdate($id: String!, $input: IssueUpdateInput!) {
      issueUpdate(id: $id, input: $input) {
        success
        issue {
          id
          identifier
          title
          state {
            name
          }
        }
      }
    }
  `;

  const data = await executeMutation(query, {
    id: issueId,
    input: { stateId },
  });

  return data.issueUpdate;
}

async function main() {
  console.log('\n🔄 Reactivating canceled issues...\n');

  // Get available workflow states
  console.log('📋 Fetching workflow states...');
  const states = await getWorkflowStates();

  console.log('\nAvailable states:');
  states.forEach(state => {
    console.log(`  - ${state.name} (${state.type})`);
  });

  // Find the "Backlog" state
  const backlogState = states.find(s => s.name === 'Backlog');

  if (!backlogState) {
    console.error('\n❌ Could not find "Backlog" state. Available states:', states.map(s => s.name));

    // Try "Todo" as alternative
    const todoState = states.find(s => s.name === 'Todo' || s.name === 'To Do');
    if (todoState) {
      console.log(`\n✓ Using "${todoState.name}" state instead`);
      backlogState = todoState;
    } else {
      throw new Error('Could not find a suitable active state');
    }
  }

  console.log(`\n✓ Using state: ${backlogState.name} (ID: ${backlogState.id})\n`);

  // Issues to reactivate
  const issuesToReactivate = ['POW-1', 'POW-2', 'POW-3', 'POW-4'];

  for (const issueId of issuesToReactivate) {
    try {
      console.log(`📝 Reactivating ${issueId}...`);
      const result = await updateIssueState(issueId, backlogState.id);

      if (result.success) {
        console.log(`✅ ${result.issue.identifier}: ${result.issue.title}`);
        console.log(`   Status: Canceled → ${result.issue.state.name}\n`);
      } else {
        console.error(`❌ Failed to reactivate ${issueId}\n`);
      }

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error reactivating ${issueId}:`, error.message);
    }
  }

  console.log('✨ Done! Check Linear to verify the issues are now in Backlog.\n');
}

main().catch(console.error);
