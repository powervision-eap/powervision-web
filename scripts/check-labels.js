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
  if (result.errors) throw new Error('GraphQL failed');
  return result.data;
}

async function getIssue(id) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        identifier
        labels { nodes { name } }
      }
    }
  `;
  const data = await executeMutation(query, { id });
  return data.issue;
}

async function main() {
  for (const id of ['POW-17', 'POW-18', 'POW-19']) {
    const issue = await getIssue(id);
    const labels = issue.labels.nodes.map(l => l.name);
    console.log(`${issue.identifier}: [${labels.join(', ')}]`);
  }
}

main().catch(console.error);
