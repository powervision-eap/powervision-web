#!/usr/bin/env node
/**
 * Check what actually exists in Linear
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
    throw new Error('GraphQL failed');
  }
  return result.data;
}

async function main() {
  console.log('\n🔍 WHAT EXISTS IN LINEAR?\n');

  // Get all POW issues without filters
  const query = `
    query {
      issues(
        filter: {
          team: { key: { eq: "POW" } }
        }
        first: 200
      ) {
        nodes {
          identifier
          number
          title
          state { name }
          parent { identifier }
        }
      }
    }
  `;

  const data = await executeMutation(query);
  const issues = data.issues.nodes.sort((a, b) => a.number - b.number);

  console.log(`Total issues found: ${issues.length}\n`);

  // Group by number range
  const range1to28 = issues.filter(i => i.number >= 1 && i.number <= 28);
  const range29to45 = issues.filter(i => i.number >= 29 && i.number <= 45);
  const range46plus = issues.filter(i => i.number >= 46);

  console.log(`POW-1 to POW-28 (Epics + Stories): ${range1to28.length}`);
  console.log(`POW-29 to POW-45: ${range29to45.length}`);
  console.log(`POW-46+ (Sub-tasks): ${range46plus.length}\n`);

  if (range1to28.length > 0) {
    console.log('📋 POW-1 to POW-28:\n');
    range1to28.forEach(i => {
      const type = i.parent ? 'Story' : 'Epic ';
      console.log(`${type} ${i.identifier}: ${i.title.substring(0, 50)}... [${i.state.name}]`);
    });
  } else {
    console.log('⚠️  NO ISSUES FOUND IN RANGE POW-1 to POW-28\n');
  }

  console.log(`\n📋 Sample POW-46+ (first 10):\n`);
  range46plus.slice(0, 10).forEach(i => {
    console.log(`Task  ${i.identifier}: ${i.title.substring(0, 50)}... [${i.state.name}] (Parent: ${i.parent?.identifier || 'NONE'})`);
  });
}

main().catch(console.error);
