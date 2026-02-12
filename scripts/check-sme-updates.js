#!/usr/bin/env node
/**
 * Check SME requirements updates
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

async function main() {
  console.log('\n📋 Checking SME Requirements Updates...\n');

  const checkTickets = ['POW-27', 'POW-28', 'POW-25'];

  for (const id of checkTickets) {
    const issue = await getIssue(id);

    console.log(`═══════════════════════════════════════════════════════════════`);
    console.log(`${issue.identifier}: ${issue.title}`);
    console.log(`═══════════════════════════════════════════════════════════════`);

    if (issue.description.includes('SME INPUT REQUIRED')) {
      console.log('✅ SME requirements section added\n');
      // Show first 500 characters
      console.log('Description preview:');
      console.log(issue.description.substring(0, 600) + '...\n');
    } else {
      console.log('❌ SME requirements section NOT found\n');
    }

    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log('✨ Check complete!\n');
}

main().catch(console.error);
