#!/usr/bin/env node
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
        parent {
          identifier
          title
        }
      }
    }
  `;
  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function getChildren(parentId) {
  const query = `
    query GetChildren($parentId: String!) {
      issue(id: $parentId) {
        children {
          nodes {
            identifier
            title
          }
        }
      }
    }
  `;
  const data = await executeMutation(query, { parentId });
  return data.issue.children.nodes;
}

async function main() {
  const issue = await getIssue('POW-19');
  console.log('\n=== POW-19 ===');
  console.log(`Title: ${issue.title}`);

  const children = await getChildren(issue.id);
  console.log(`\nSub-issues (${children.length}):`);
  children.forEach(child => {
    console.log(`  - ${child.identifier}: ${child.title}`);
  });
}

main().catch(console.error);
