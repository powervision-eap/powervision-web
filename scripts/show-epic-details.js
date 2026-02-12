#!/usr/bin/env node
const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function getEpic(number) {
  const query = `
    query GetIssues($filter: IssueFilter) {
      issues(filter: $filter, first: 1) {
        nodes {
          id
          identifier
          title
          description
          state { name }
          parent { identifier title }
          children { nodes { identifier title } }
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
      variables: {
        filter: { number: { eq: number } }
      }
    }),
  });

  const result = await response.json();
  return result.data.issues.nodes[0];
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║              Epic Ticket Details (Sample)                    ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  const epicsToCheck = [176, 177, 180]; // Login & Auth, Forgot Password, User Management

  for (const number of epicsToCheck) {
    const epic = await getEpic(number);

    if (!epic) continue;

    console.log(`\n${'='.repeat(80)}`);
    console.log(`${epic.identifier}: ${epic.title}`);
    console.log('='.repeat(80));
    console.log(`Parent: ${epic.parent?.identifier} - ${epic.parent?.title}`);
    console.log(`Status: ${epic.state.name}`);
    console.log(`Children: ${epic.children.nodes.length} story(ies)`);
    epic.children.nodes.forEach(child => {
      console.log(`  └─ ${child.identifier}: ${child.title}`);
    });
    console.log(`\nDescription:\n`);
    console.log(epic.description);
  }
}

main();
