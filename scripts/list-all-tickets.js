#!/usr/bin/env node
/**
 * List all tickets in Linear to verify sprint assignments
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
          id
          identifier
          title
          state {
            name
          }
          parent {
            identifier
            title
          }
          labels {
            nodes {
              name
            }
          }
          description
        }
      }
    }
  `;
  const data = await executeMutation(query);
  return data.issues.nodes;
}

async function main() {
  console.log('\n📋 Listing all tickets in Linear (POW team)...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const issues = await getAllIssues();

  console.log(`Total tickets: ${issues.length}\n`);

  // Group by epic (parent)
  const epics = issues.filter(i => !i.parent);
  const stories = issues.filter(i => i.parent);

  console.log('📊 EPICS:\n');
  epics.forEach(epic => {
    const epicLabels = epic.labels.nodes.map(l => l.name).join(', ');
    console.log(`${epic.identifier}: ${epic.title}`);
    console.log(`   Status: ${epic.state.name}`);
    console.log(`   Labels: [${epicLabels}]`);
    console.log();
  });

  console.log('\n📝 USER STORIES:\n');
  stories.forEach(story => {
    const storyLabels = story.labels.nodes.map(l => l.name).join(', ');
    const parentInfo = story.parent ? `(${story.parent.identifier})` : '(no parent)';
    console.log(`${story.identifier}: ${story.title} ${parentInfo}`);
    console.log(`   Status: ${story.state.name}`);
    console.log(`   Labels: [${storyLabels}]`);
    console.log();
  });

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`Total Epics: ${epics.length}`);
  console.log(`Total User Stories: ${stories.length}`);
  console.log(`Total Tickets: ${issues.length}`);

  // Check for Sprint 1 identification
  const sprint1Keywords = ['infrastructure', 'authentication', 'user-management', 'rbac', 'reports'];
  const sprint1Tickets = issues.filter(i => {
    const description = i.description || '';
    const labels = i.labels.nodes.map(l => l.name.toLowerCase());
    return sprint1Keywords.some(kw => labels.includes(kw) || description.toLowerCase().includes('sprint 1'));
  });

  console.log(`\n🎯 Sprint 1 Related: ${sprint1Tickets.length}/${issues.length}`);

  const nonSprint1 = issues.filter(i => !sprint1Tickets.includes(i));
  if (nonSprint1.length > 0) {
    console.log(`\n⚠️  Non-Sprint 1 Tickets: ${nonSprint1.length}`);
    nonSprint1.forEach(ticket => {
      console.log(`   - ${ticket.identifier}: ${ticket.title}`);
    });
  } else {
    console.log('\n✅ All tickets appear to be Sprint 1 related');
  }
}

main().catch(console.error);
