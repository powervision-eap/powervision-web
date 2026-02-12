#!/usr/bin/env node
const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function getMainEpic(number) {
  const query = `
    query GetIssues($filter: IssueFilter) {
      issues(filter: $filter, first: 1) {
        nodes {
          id
          identifier
          title
          children {
            nodes {
              identifier
              title
              state { name }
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
  console.log('║           Sprint 1: Epics and User Stories List              ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  // Get POW-5 (Authentication) and POW-7 (User Management)
  const pow5 = await getMainEpic(5);
  const pow7 = await getMainEpic(7);

  console.log(`\n${'='.repeat(100)}`);
  console.log(`${pow5.identifier}: ${pow5.title}`);
  console.log('='.repeat(100));

  // Filter for active Epics (not canceled)
  const activeEpics5 = pow5.children.nodes
    .filter(child =>
      child.state.name !== 'Canceled'
    )
    .sort((a, b) => a.identifier.localeCompare(b.identifier));

  console.log(`\nTotal Epics: ${activeEpics5.length}\n`);

  activeEpics5.forEach((epic, index) => {
    console.log(`${index + 1}. ${epic.identifier}: ${epic.title}`);
    console.log(`   Status: ${epic.state.name}`);

    if (epic.children.nodes.length > 0) {
      console.log(`   User Stories (${epic.children.nodes.length}):`);
      epic.children.nodes.forEach(story => {
        console.log(`      └─ ${story.identifier}: ${story.title} [${story.state.name}]`);
      });
    } else {
      console.log(`   ⚠️  No user stories linked`);
    }
    console.log();
  });

  console.log(`\n${'='.repeat(100)}`);
  console.log(`${pow7.identifier}: ${pow7.title}`);
  console.log('='.repeat(100));

  // Filter for active Epics (not canceled)
  const activeEpics7 = pow7.children.nodes
    .filter(child =>
      child.state.name !== 'Canceled'
    )
    .sort((a, b) => a.identifier.localeCompare(b.identifier));

  console.log(`\nTotal Epics: ${activeEpics7.length}\n`);

  activeEpics7.forEach((epic, index) => {
    console.log(`${index + 1}. ${epic.identifier}: ${epic.title}`);
    console.log(`   Status: ${epic.state.name}`);

    if (epic.children.nodes.length > 0) {
      console.log(`   User Stories (${epic.children.nodes.length}):`);
      epic.children.nodes.forEach(story => {
        console.log(`      └─ ${story.identifier}: ${story.title} [${story.state.name}]`);
      });
    } else {
      console.log(`   ⚠️  No user stories linked`);
    }
    console.log();
  });

  console.log('='.repeat(100));
  console.log('SUMMARY');
  console.log('='.repeat(100));
  console.log(`Total Epics under POW-5: ${activeEpics5.length}`);
  console.log(`Total Epics under POW-7: ${activeEpics7.length}`);
  console.log(`Grand Total: ${activeEpics5.length + activeEpics7.length} Epics`);

  const totalStories5 = activeEpics5.reduce((sum, epic) => sum + epic.children.nodes.length, 0);
  const totalStories7 = activeEpics7.reduce((sum, epic) => sum + epic.children.nodes.length, 0);
  console.log(`Total User Stories: ${totalStories5 + totalStories7}`);
}

main();
