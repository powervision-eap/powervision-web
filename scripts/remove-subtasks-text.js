#!/usr/bin/env node
/**
 * Remove "Subtasks:" text line from epic descriptions
 * Linear already shows Sub-issues, so this is redundant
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

async function main() {
  console.log('\n🧹 Removing "Subtasks:" text from epic descriptions...\n');

  const epics = ['POW-5', 'POW-6', 'POW-7', 'POW-8', 'POW-9'];
  let updated = 0;

  for (const epicId of epics) {
    try {
      console.log(`📋 ${epicId}: Fetching description...`);

      const issue = await getIssue(epicId);

      // Remove the "Subtasks:" line and everything after it until the end or next section
      let newDescription = issue.description;

      // Pattern to match: "Subtasks:" followed by any text until we hit a newline with no content or end of string
      // This will remove lines like:
      // "Subtasks: POW-17, POW-18, POW-19, POW-1"
      // or
      // "**Subtasks**: POW-17, POW-18, POW-19, POW-1"
      const subtasksPattern = /\*?\*?Subtasks\*?\*?:\s*[^\n]+(\n|$)/gi;

      if (subtasksPattern.test(issue.description)) {
        newDescription = issue.description.replace(subtasksPattern, '');

        // Clean up any extra blank lines
        newDescription = newDescription.replace(/\n\n\n+/g, '\n\n').trim();

        console.log(`   Removing "Subtasks:" line...`);

        const result = await updateIssue(issue.id, newDescription);

        if (result.success) {
          console.log(`   ✅ ${epicId}: ${issue.title} - Cleaned up\n`);
          updated++;
        } else {
          console.log(`   ❌ Failed to update ${epicId}\n`);
        }
      } else {
        console.log(`   ℹ️  No "Subtasks:" line found in ${epicId}\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${epicId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated} epics`);
  console.log('\n✨ Epics now show only:');
  console.log('   • High-level description');
  console.log('   • Scope');
  console.log('   • Success Metrics');
  console.log('\n📋 Sub-issues are shown in Linear\'s built-in section (no duplication)\n');
}

main().catch(console.error);
