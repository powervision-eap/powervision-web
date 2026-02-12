#!/usr/bin/env node
/**
 * Recreate missing labels that got accidentally deleted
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

async function getTeamId() {
  const query = `query { teams { nodes { id key } } }`;
  const data = await executeMutation(query);
  const team = data.teams.nodes.find(t => t.key === 'POW');
  return team ? team.id : data.teams.nodes[0].id;
}

async function createLabel(teamId, name, color) {
  const query = `
    mutation CreateLabel($teamId: String!, $name: String!, $color: String!) {
      issueLabelCreate(input: {
        teamId: $teamId
        name: $name
        color: $color
      }) {
        success
        issueLabel {
          id
          name
        }
      }
    }
  `;
  const data = await executeMutation(query, { teamId, name, color });
  return data.issueLabelCreate.issueLabel;
}

async function main() {
  console.log('\n🏷️  Recreating missing labels...\n');

  const teamId = await getTeamId();

  const labels = [
    { name: 'infrastructure', color: '#6366F1' }, // Indigo
    { name: 'backend', color: '#10B981' },        // Green
    { name: 'frontend', color: '#3B82F6' },       // Blue
    { name: 'fullstack', color: '#8B5CF6' },      // Purple
    { name: 'reports', color: '#F59E0B' },        // Amber
  ];

  for (const label of labels) {
    try {
      console.log(`Creating "${label.name}"...`);
      const created = await createLabel(teamId, label.name, label.color);
      console.log(`✅ Created: ${created.name}\n`);
      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (error) {
      console.error(`❌ Error creating ${label.name}:`, error.message);
    }
  }

  console.log('✅ All labels recreated!\n');
}

main().catch(console.error);
