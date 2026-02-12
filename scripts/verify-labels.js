#!/usr/bin/env node
/**
 * Verify labels on Sprint 1 stories using GraphQL
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

const STORY_TICKETS = [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162];

async function getIssueWithLabels(number) {
  const query = `
    query GetIssue($number: Float!) {
      issues(filter: { number: { eq: $number } }, first: 1) {
        nodes {
          identifier
          title
          labels {
            nodes {
              name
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
  console.log('║              Verify Labels on Sprint 1 Stories               ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let hasUserStory = 0;
  let hasSME = 0;
  let hasBoth = 0;

  for (const number of STORY_TICKETS) {
    const issue = await getIssueWithLabels(number);

    if (!issue) {
      console.log(`❌ POW-${number} not found`);
      continue;
    }

    const labelNames = issue.labels.nodes.map(l => l.name);
    const hasUserStoryLabel = labelNames.includes('user-story');
    const hasSMELabel = labelNames.includes('SME');

    if (hasUserStoryLabel) hasUserStory++;
    if (hasSMELabel) hasSME++;
    if (hasUserStoryLabel && hasSMELabel) hasBoth++;

    const status = (hasUserStoryLabel && hasSMELabel) ? '✅' : '⚠️';
    console.log(`${status} ${issue.identifier}: ${labelNames.join(', ') || 'No labels'}`);
  }

  console.log('\n' + '='.repeat(70));
  console.log('SUMMARY');
  console.log('='.repeat(70));
  console.log(`Stories with 'user-story' label: ${hasUserStory}/13`);
  console.log(`Stories with 'SME' label: ${hasSME}/13`);
  console.log(`Stories with both labels: ${hasBoth}/13`);

  if (hasBoth === 13) {
    console.log('\n✅ All stories have both required labels!');
  } else {
    console.log(`\n⚠️  ${13 - hasBoth} stories missing one or both labels`);
  }
}

main();
