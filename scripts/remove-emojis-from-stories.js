#!/usr/bin/env node
/**
 * Remove all emojis from user story descriptions to make them look more professional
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

function removeEmojis(text) {
  // Remove emojis and their surrounding spaces
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F000}-\u{1F02F}\u{1F0A0}-\u{1F0FF}\u{1F100}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2300}-\u{23FF}\u{2B50}\u{2B55}\u{231A}\u{231B}\u{2328}\u{23CF}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{24C2}\u{25AA}\u{25AB}\u{25B6}\u{25C0}\u{25FB}-\u{25FE}\u{2600}-\u{2604}\u{260E}\u{2611}\u{2614}\u{2615}\u{2618}\u{261D}\u{2620}\u{2622}\u{2623}\u{2626}\u{262A}\u{262E}\u{262F}\u{2638}-\u{263A}\u{2640}\u{2642}\u{2648}-\u{2653}\u{2660}\u{2663}\u{2665}\u{2666}\u{2668}\u{267B}\u{267F}\u{2692}-\u{2697}\u{2699}\u{269B}\u{269C}\u{26A0}\u{26A1}\u{26AA}\u{26AB}\u{26B0}\u{26B1}\u{26BD}\u{26BE}\u{26C4}\u{26C5}\u{26C8}\u{26CE}\u{26CF}\u{26D1}\u{26D3}\u{26D4}\u{26E9}\u{26EA}\u{26F0}-\u{26F5}\u{26F7}-\u{26FA}\u{26FD}\u{2702}\u{2705}\u{2708}-\u{270D}\u{270F}\u{2712}\u{2714}\u{2716}\u{271D}\u{2721}\u{2728}\u{2733}\u{2734}\u{2744}\u{2747}\u{274C}\u{274E}\u{2753}-\u{2755}\u{2757}\u{2763}\u{2764}\u{2795}-\u{2797}\u{27A1}\u{27B0}\u{27BF}\u{2934}\u{2935}\u{2B05}-\u{2B07}\u{2B1B}\u{2B1C}\u{2B50}\u{2B55}\u{3030}\u{303D}\u{3297}\u{3299}]/gu;

  return text
    .replace(emojiRegex, '')
    .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
    .trim();
}

async function main() {
  console.log('\n🧹 Removing emojis from user stories...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const stories = await getAllUserStories();
  console.log(`Found ${stories.length} user stories\n`);

  let updated = 0;

  for (const story of stories) {
    try {
      console.log(`📝 ${story.identifier}: ${story.title}`);

      const originalDesc = story.description || '';
      const cleanedDesc = removeEmojis(originalDesc);

      if (originalDesc !== cleanedDesc) {
        console.log(`   Removing emojis...`);

        const result = await updateIssue(story.id, cleanedDesc);

        if (result.success) {
          console.log(`   ✅ Cleaned\n`);
          updated++;
        } else {
          console.log(`   ❌ Failed\n`);
        }
      } else {
        console.log(`   ⚠️  No emojis found\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${story.identifier}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Cleaned: ${updated}/${stories.length} stories`);
  console.log('\n💡 All emojis removed - descriptions now look professional!\n');
}

main().catch(console.error);
