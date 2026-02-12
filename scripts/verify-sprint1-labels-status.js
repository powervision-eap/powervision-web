#!/usr/bin/env node
/**
 * Verify Sprint 1 tickets have correct labels and status
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

// Sprint 1 tickets
const SPRINT1_STORIES = [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162];
const SPRINT1_EPICS = [176, 177, 178, 179, 180];

async function getIssueDetails(number) {
  const query = `
    query GetIssue($number: Float!) {
      issues(filter: { number: { eq: $number } }, first: 1) {
        nodes {
          identifier
          title
          state { name }
          labels {
            nodes {
              name
              color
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

async function checkTicket(number, type) {
  const issue = await getIssueDetails(number);

  if (!issue) {
    console.log(`❌ POW-${number} not found`);
    return { hasIssues: true };
  }

  const labelNames = issue.labels.nodes.map(l => l.name);
  const hasUserStory = labelNames.includes('user-story');
  const hasSME = labelNames.includes('SME');
  const isForPlanning = issue.state.name === 'For Planning';

  const issues = [];

  if (type === 'story' && !hasUserStory) issues.push('Missing: user-story');
  if (type === 'story' && !hasSME) issues.push('Missing: SME');
  if (!isForPlanning) issues.push(`Wrong status: ${issue.state.name}`);

  const status = issues.length === 0 ? '✅' : '❌';

  console.log(`${status} POW-${number}: ${issue.state.name}`);
  if (labelNames.length > 0) {
    console.log(`   Labels: ${labelNames.join(', ')}`);
  } else {
    console.log(`   Labels: (none)`);
  }

  if (issues.length > 0) {
    issues.forEach(i => console.log(`   ⚠️  ${i}`));
  }

  return { hasIssues: issues.length > 0 };
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║       Sprint 1: Verify Labels and Status                     ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  console.log('Expected Configuration:');
  console.log('  Status: For Planning');
  console.log('  Labels: user-story, SME\n');

  console.log('='.repeat(70));
  console.log('USER STORIES (POW-150 to POW-162)');
  console.log('='.repeat(70));

  let storyIssues = 0;
  for (const number of SPRINT1_STORIES) {
    const result = await checkTicket(number, 'story');
    if (result.hasIssues) storyIssues++;
  }

  console.log('\n' + '='.repeat(70));
  console.log('EPIC TICKETS (POW-176 to POW-180)');
  console.log('='.repeat(70));

  let epicIssues = 0;
  for (const number of SPRINT1_EPICS) {
    const result = await checkTicket(number, 'epic');
    if (result.hasIssues) epicIssues++;
  }

  console.log('\n' + '='.repeat(70));
  console.log('SUMMARY');
  console.log('='.repeat(70));
  console.log(`User Stories: ${storyIssues === 0 ? '✅' : '❌'} ${13 - storyIssues}/13 correct`);
  console.log(`Epic Tickets: ${epicIssues === 0 ? '✅' : '❌'} ${5 - epicIssues}/5 correct`);

  if (storyIssues === 0 && epicIssues === 0) {
    console.log('\n✅ All Sprint 1 tickets are properly configured!');
    console.log('   SMEs can filter by "SME" label to find all Excel user stories.');
  } else {
    console.log(`\n⚠️  ${storyIssues + epicIssues} ticket(s) need attention`);
  }
}

main();
