#!/usr/bin/env node
/**
 * List only Sprint 1 tickets from Excel (POW-176-180 epics, POW-150-162 stories)
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

// Sprint 1 Epic tickets
const SPRINT1_EPICS = [176, 177, 178, 179, 180];

async function getIssueWithChildren(number) {
  const query = `
    query GetIssue($number: Float!) {
      issues(filter: { number: { eq: $number } }, first: 1) {
        nodes {
          identifier
          title
          state { name }
          parent { identifier title }
          children {
            nodes {
              identifier
              title
              state { name }
            }
          }
        }
      }
    }
  `;

  const response = await fetch(LINEAR_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': LINEAR_API_KEY,
    },
    body: JSON.stringify({
      query,
      variables: { number }
    }),
  });

  const result = await response.json();
  return result.data.issues.nodes[0];
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║              Sprint 1 Tickets (Excel Source)                 ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let totalStories = 0;

  for (const number of SPRINT1_EPICS) {
    const epic = await getIssueWithChildren(number);

    if (!epic) {
      console.log(`❌ POW-${number} not found\n`);
      continue;
    }

    const storyCount = epic.children.nodes.length;
    totalStories += storyCount;

    console.log('='.repeat(80));
    console.log(`${epic.identifier}: ${epic.title}`);
    console.log('='.repeat(80));
    console.log(`Parent: ${epic.parent?.identifier} - ${epic.parent?.title}`);
    console.log(`Status: ${epic.state.name}`);
    console.log(`User Stories (${storyCount}):`);

    if (storyCount > 0) {
      epic.children.nodes.forEach(story => {
        console.log(`  └─ ${story.identifier}: ${story.title} [${story.state.name}]`);
      });
    } else {
      console.log('  (No stories)');
    }

    console.log();
  }

  console.log('='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));
  console.log(`Total Sprint 1 Epics: ${SPRINT1_EPICS.length}`);
  console.log(`Total Sprint 1 Stories: ${totalStories}`);
  console.log('\nStory Tickets: POW-150 to POW-162');
  console.log('Epic Tickets: POW-176 to POW-180');
}

main();
