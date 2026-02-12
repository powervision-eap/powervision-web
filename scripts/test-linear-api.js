#!/usr/bin/env node
/**
 * Test Linear API Connection
 *
 * This script tests the Linear API connection and retrieves POW-6 details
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

async function getIssueByIdentifier(identifier) {
  const query = `
    query GetIssueByIdentifier($identifier: String!) {
      issue(id: $identifier) {
        id
        identifier
        title
        description
        state {
          name
        }
        parent {
          id
          identifier
          title
        }
        children {
          nodes {
            id
            identifier
            title
          }
        }
      }
    }
  `;

  const data = await executeMutation(query, { identifier });
  return data.issue;
}

async function main() {
  console.log('\n🔍 Testing Linear API Connection...\n');

  try {
    // Test by fetching POW-6
    console.log('📝 Fetching POW-6 (Infrastructure)...\n');
    const issue = await getIssueByIdentifier('POW-6');

    if (issue) {
      console.log('✅ API Connection successful!\n');
      console.log('Issue Details:');
      console.log(`  ID: ${issue.id}`);
      console.log(`  Identifier: ${issue.identifier}`);
      console.log(`  Title: ${issue.title}`);
      console.log(`  State: ${issue.state.name}`);

      if (issue.parent) {
        console.log(`  Parent: ${issue.parent.identifier} - ${issue.parent.title}`);
      } else {
        console.log('  Parent: None (this is a parent issue)');
      }

      if (issue.children.nodes.length > 0) {
        console.log(`\n  Children (${issue.children.nodes.length}):`);
        issue.children.nodes.forEach(child => {
          console.log(`    - ${child.identifier}: ${child.title}`);
        });
      }

      console.log('\n📋 Description preview:');
      console.log(issue.description ? issue.description.substring(0, 200) + '...' : 'No description');

      console.log('\n✨ You can now run the update script:');
      console.log('   node scripts/update-linear-tickets.js --phase=1\n');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\nPlease check:');
    console.error('  1. Linear API key is correct');
    console.error('  2. You have access to the PowerVision workspace');
    console.error('  3. POW-6 ticket exists\n');
  }
}

main().catch(console.error);
