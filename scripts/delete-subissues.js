#!/usr/bin/env node
/**
 * Delete incorrectly created sub-issues (POW-29 to POW-45)
 * They have all tasks concatenated into one title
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
      }
    }
  `;
  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function deleteIssue(issueId) {
  const query = `
    mutation DeleteIssue($id: String!) {
      issueDelete(id: $id) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId });
  return data.issueDelete;
}

async function main() {
  console.log('\n🗑️  Deleting incorrectly created sub-issues...\n');

  const issueIds = Array.from({ length: 17 }, (_, i) => `POW-${29 + i}`);

  let deleted = 0;

  for (const issueId of issueIds) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: Deleting...`);

      const result = await deleteIssue(issue.id);

      if (result.success) {
        console.log(`   ✅ Deleted\n`);
        deleted++;
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`❌ Error deleting ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Deleted: ${deleted}/17 sub-issues\n`);
}

main().catch(console.error);
