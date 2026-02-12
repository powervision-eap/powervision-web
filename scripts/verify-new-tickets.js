#!/usr/bin/env node
const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function getTicket(identifier) {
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
          labels { nodes { name } }
        }
      }
    }
  `;

  const number = parseInt(identifier.replace('POW-', ''));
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
  console.log('║           Verify New Individual Story Tickets                ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  const ticketsToCheck = ['POW-150', 'POW-155', 'POW-158'];

  for (const id of ticketsToCheck) {
    const ticket = await getTicket(id);

    console.log(`\n${'='.repeat(80)}`);
    console.log(`${ticket.identifier}: ${ticket.title}`);
    console.log('='.repeat(80));
    console.log(`Parent: ${ticket.parent.identifier} - ${ticket.parent.title}`);
    console.log(`Status: ${ticket.state.name}`);
    console.log(`Labels: ${ticket.labels.nodes.map(l => l.name).join(', ')}`);
    console.log(`\nDescription Preview:\n${ticket.description.substring(0, 300)}...`);
  }
}

main();
