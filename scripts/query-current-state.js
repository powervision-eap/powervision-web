#!/usr/bin/env node
/**
 * Query Current Linear Sprint 1 State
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
    throw new Error('GraphQL query failed');
  }

  return result.data;
}

async function getIssues(identifiers) {
  const results = {};

  for (const id of identifiers) {
    const query = `
      query GetIssue($id: String!) {
        issue(id: $id) {
          id
          identifier
          title
          state { name }
          parent {
            identifier
            title
          }
          children {
            nodes {
              identifier
              title
            }
          }
        }
      }
    `;

    try {
      const data = await executeMutation(query, { id });
      results[id] = data.issue;
      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (error) {
      console.error(`❌ Error fetching ${id}:`, error.message);
      results[id] = null;
    }
  }

  return results;
}

async function main() {
  console.log('\n🔍 Querying Current Sprint 1 Ticket State...\n');

  const allIssues = [
    'POW-1', 'POW-2', 'POW-3', 'POW-4', 'POW-5',
    'POW-6', 'POW-7', 'POW-8', 'POW-9',
    'POW-16', 'POW-17', 'POW-18', 'POW-19',
    'POW-20', 'POW-21', 'POW-22', 'POW-23',
    'POW-24', 'POW-25', 'POW-26', 'POW-27', 'POW-28'
  ];

  const issues = await getIssues(allIssues);

  console.log('═══════════════════════════════════════════════════════\n');
  console.log('PARENT ISSUES (Should become Epics):\n');

  ['POW-6', 'POW-5', 'POW-7', 'POW-8', 'POW-9'].forEach(id => {
    const issue = issues[id];
    if (issue) {
      console.log(`${issue.identifier}: ${issue.title}`);
      console.log(`  State: ${issue.state.name}`);
      if (issue.children.nodes.length > 0) {
        console.log(`  Current Children (${issue.children.nodes.length}):`);
        issue.children.nodes.forEach(c => {
          console.log(`    - ${c.identifier}: ${c.title}`);
        });
      } else {
        console.log('  Current Children: None');
      }
      console.log();
    } else {
      console.log(`${id}: NOT FOUND\n`);
    }
  });

  console.log('═══════════════════════════════════════════════════════\n');
  console.log('ISSUES TO REPURPOSE (Currently canceled/duplicate):\n');

  ['POW-1', 'POW-2', 'POW-3', 'POW-4', 'POW-16'].forEach(id => {
    const issue = issues[id];
    if (issue) {
      console.log(`${issue.identifier}: ${issue.title}`);
      console.log(`  State: ${issue.state.name}`);
      console.log(`  Parent: ${issue.parent ? issue.parent.identifier + ': ' + issue.parent.title : 'None'}`);
      console.log();
    } else {
      console.log(`${id}: NOT FOUND\n`);
    }
  });

  console.log('═══════════════════════════════════════════════════════\n');
  console.log('EXISTING SUBTASKS:\n');

  const subtasks = ['POW-17', 'POW-18', 'POW-19', 'POW-20', 'POW-21', 'POW-22',
                    'POW-23', 'POW-24', 'POW-25', 'POW-26', 'POW-27', 'POW-28'];

  subtasks.forEach(id => {
    const issue = issues[id];
    if (issue) {
      console.log(`${issue.identifier}: ${issue.title}`);
      console.log(`  State: ${issue.state.name}`);
      console.log(`  Parent: ${issue.parent ? issue.parent.identifier + ': ' + issue.parent.title : 'None'}`);
      console.log();
    } else {
      console.log(`${id}: NOT FOUND\n`);
    }
  });

  console.log('═══════════════════════════════════════════════════════\n');
}

main().catch(console.error);
