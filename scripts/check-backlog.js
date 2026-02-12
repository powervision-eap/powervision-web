#!/usr/bin/env node
/**
 * Check all tickets in backlog and their sprint assignments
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

async function getAllIssues() {
  const query = `
    query GetAllIssues {
      issues(
        filter: { team: { key: { eq: "POW" } } }
        orderBy: createdAt
      ) {
        nodes {
          identifier
          title
          state {
            name
          }
          parent {
            identifier
          }
          labels {
            nodes {
              name
            }
          }
        }
      }
    }
  `;
  const data = await executeMutation(query);
  return data.issues.nodes;
}

async function main() {
  console.log('\n📋 BACKLOG REVIEW\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const allIssues = await getAllIssues();

  // Group by status
  const byStatus = {};
  allIssues.forEach(issue => {
    const status = issue.state.name;
    if (!byStatus[status]) byStatus[status] = [];
    byStatus[status].push(issue);
  });

  // Group by sprint
  const sprint1 = allIssues.filter(i =>
    i.labels.nodes.some(l => l.name === 'Sprint 1')
  );
  const sprint2 = allIssues.filter(i =>
    i.labels.nodes.some(l => l.name === 'Sprint 2')
  );
  const noSprint = allIssues.filter(i =>
    !i.labels.nodes.some(l => l.name === 'Sprint 1' || l.name === 'Sprint 2')
  );

  console.log('📊 BREAKDOWN BY STATUS:\n');
  Object.keys(byStatus).sort().forEach(status => {
    console.log(`${status}: ${byStatus[status].length} tickets`);
  });

  console.log('\n\n📅 BREAKDOWN BY SPRINT:\n');
  console.log(`Sprint 1: ${sprint1.length} tickets`);
  console.log(`Sprint 2: ${sprint2.length} tickets`);
  console.log(`No Sprint Label: ${noSprint.length} tickets`);

  console.log('\n\n═══════════════════════════════════════════════════════════════');
  console.log('📋 SPRINT 1 TICKETS (should be 22 total)');
  console.log('═══════════════════════════════════════════════════════════════\n');

  if (sprint1.length === 0) {
    console.log('⚠️  NO TICKETS HAVE "Sprint 1" LABEL!');
    console.log('\nLet me check which tickets SHOULD be Sprint 1...\n');

    // Expected Sprint 1 tickets
    const expectedSprint1 = [
      'POW-1', 'POW-2', 'POW-3', 'POW-4', 'POW-5', 'POW-6', 'POW-7', 'POW-8', 'POW-9',
      'POW-16', 'POW-17', 'POW-18', 'POW-19', 'POW-20', 'POW-21', 'POW-22',
      'POW-23', 'POW-24', 'POW-25', 'POW-26', 'POW-27', 'POW-28'
    ];

    const sprint1Issues = allIssues.filter(i => expectedSprint1.includes(i.identifier));

    console.log('Expected Sprint 1 tickets:\n');
    sprint1Issues.forEach(issue => {
      const hasLabel = issue.labels.nodes.some(l => l.name === 'Sprint 1');
      const status = hasLabel ? '✅' : '❌';
      const parent = issue.parent ? `(${issue.parent.identifier})` : '(Epic)';
      console.log(`${status} ${issue.identifier}: ${issue.title} ${parent}`);
    });
  } else {
    sprint1.forEach(issue => {
      const parent = issue.parent ? `(${issue.parent.identifier})` : '(Epic)';
      console.log(`✅ ${issue.identifier}: ${issue.title} ${parent}`);
    });
  }

  console.log('\n\n═══════════════════════════════════════════════════════════════');
  console.log('📋 SPRINT 2 TICKETS (should be 6 total)');
  console.log('═══════════════════════════════════════════════════════════════\n');

  if (sprint2.length > 0) {
    sprint2.forEach(issue => {
      console.log(`✅ ${issue.identifier}: ${issue.title}`);
    });
  } else {
    console.log('⚠️  No Sprint 2 tickets found');
  }

  console.log('\n\n═══════════════════════════════════════════════════════════════');
  console.log('📊 SUMMARY');
  console.log('═══════════════════════════════════════════════════════════════\n');

  console.log(`Total tickets: ${allIssues.length}`);
  console.log(`Sprint 1: ${sprint1.length} (expected: 22)`);
  console.log(`Sprint 2: ${sprint2.length} (expected: 6)`);
  console.log(`No sprint label: ${noSprint.length}\n`);

  if (sprint1.length !== 22) {
    console.log('⚠️  Sprint 1 tickets need "Sprint 1" label added!\n');
  }
}

main().catch(console.error);
