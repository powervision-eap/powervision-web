#!/usr/bin/env node
/**
 * Fix formatting of user story descriptions
 * Add proper line breaks, headers, and structure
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

async function getAllUserStories() {
  const query = `
    query GetUserStories {
      issues(
        filter: {
          team: { key: { eq: "POW" } }
          labels: { name: { eq: "user-story" } }
        }
      ) {
        nodes {
          id
          identifier
          title
          description
        }
      }
    }
  `;
  const data = await executeMutation(query);
  return data.issues.nodes;
}

async function updateIssue(issueId, description) {
  const query = `
    mutation UpdateIssue($id: String!, $description: String!) {
      issueUpdate(id: $id, input: {
        description: $description
      }) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

function reformatDescription(desc) {
  if (!desc) return desc;

  // Fix the formatting by adding proper line breaks and structure
  let formatted = desc
    // Add line breaks before major sections
    .replace(/\s*Business Value:\s*/g, '\n\n**Business Value:**\n\n')
    .replace(/\s*---\s*/g, '\n\n---\n\n')
    .replace(/\s*Acceptance Criteria:\s*/g, '\n\n**Acceptance Criteria:**\n\n')
    .replace(/\s*###\s*Error Scenarios & Edge Cases\s*/g, '\n\n### Error Scenarios & Edge Cases\n\n')

    // Fix bullet points (asterisks to dashes)
    .replace(/\s*\\\*\s*/g, '\n* ')
    .replace(/\s*\*\s*\*\s*/g, '\n* **')

    // Clean up multiple spaces
    .replace(/\s{2,}/g, ' ')

    // Clean up multiple newlines (max 2)
    .replace(/\n{3,}/g, '\n\n')

    .trim();

  return formatted;
}

async function main() {
  console.log('\n🔧 Fixing description formatting...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const stories = await getAllUserStories();
  console.log(`Found ${stories.length} user stories\n`);

  let updated = 0;

  for (const story of stories) {
    try {
      console.log(`📝 ${story.identifier}: ${story.title}`);

      const originalDesc = story.description || '';
      const formattedDesc = reformatDescription(originalDesc);

      if (originalDesc !== formattedDesc) {
        console.log(`   Fixing formatting...`);

        const result = await updateIssue(story.id, formattedDesc);

        if (result.success) {
          console.log(`   ✅ Fixed\n`);
          updated++;
        } else {
          console.log(`   ❌ Failed\n`);
        }
      } else {
        console.log(`   ⚠️  No changes needed\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${story.identifier}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Fixed: ${updated}/${stories.length} stories`);
  console.log('\n💡 Descriptions now have proper formatting and structure!\n');
}

main().catch(console.error);
