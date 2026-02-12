#!/usr/bin/env node
/**
 * Add "Sprint 2" label to report implementation tickets (POW-10 through POW-15)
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
  const query = `
    query {
      teams {
        nodes {
          id
          key
        }
      }
    }
  `;
  const data = await executeMutation(query);
  const team = data.teams.nodes.find(t => t.key === 'POW');
  return team ? team.id : data.teams.nodes[0].id;
}

async function getExistingLabels(teamId) {
  const query = `
    query GetLabels($teamId: String!) {
      team(id: $teamId) {
        labels {
          nodes {
            id
            name
          }
        }
      }
    }
  `;
  const data = await executeMutation(query, { teamId });
  return data.team.labels.nodes;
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

async function getIssue(identifier) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        id
        identifier
        title
        labels {
          nodes {
            id
            name
          }
        }
      }
    }
  `;
  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function addLabelsToIssue(issueId, labelIds) {
  const query = `
    mutation UpdateIssue($id: String!, $labelIds: [String!]!) {
      issueUpdate(id: $id, input: {
        labelIds: $labelIds
      }) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, labelIds });
  return data.issueUpdate;
}

async function main() {
  console.log('\n🏷️  Adding "Sprint 2" label to report implementation tickets...\n');

  const teamId = await getTeamId();
  console.log(`✅ Team ID: ${teamId}\n`);

  // Get existing labels
  const existingLabels = await getExistingLabels(teamId);
  const labelLookup = {};
  existingLabels.forEach(label => {
    labelLookup[label.name] = label.id;
  });

  // Create "Sprint 2" label if it doesn't exist
  let sprint2LabelId = labelLookup['Sprint 2'];

  if (!sprint2LabelId) {
    console.log('📝 Creating "Sprint 2" label...');
    const newLabel = await createLabel(teamId, 'Sprint 2', '#06B6D4'); // Cyan color
    sprint2LabelId = newLabel.id;
    console.log(`✅ Created: ${newLabel.name} (${newLabel.id})\n`);
  } else {
    console.log('✅ "Sprint 2" label already exists\n');
  }

  // Add to POW-10 through POW-15
  const sprint2Tickets = [
    'POW-10', 'POW-11', 'POW-12',
    'POW-13', 'POW-14', 'POW-15'
  ];

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('Adding "Sprint 2" label to report implementation tickets...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const issueId of sprint2Tickets) {
    try {
      const issue = await getIssue(issueId);

      // Get existing label IDs
      const existingLabelIds = issue.labels.nodes.map(l => l.id);

      // Add Sprint 2 label if not already present
      if (!existingLabelIds.includes(sprint2LabelId)) {
        const allLabelIds = [...existingLabelIds, sprint2LabelId];

        console.log(`📝 ${issueId}: ${issue.title}`);
        console.log(`   Adding "Sprint 2" label...`);

        const result = await addLabelsToIssue(issue.id, allLabelIds);

        if (result.success) {
          console.log(`   ✅ Added "Sprint 2" label\n`);
          updated++;
        } else {
          console.log(`   ❌ Failed\n`);
        }
      } else {
        console.log(`📋 ${issueId}: ${issue.title}`);
        console.log(`   ⚠️  Already has "Sprint 2" label\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated} tickets`);
  console.log('\n📋 Sprint Structure:\n');
  console.log('   Sprint 1A (2 weeks):');
  console.log('   • Infrastructure (POW-6)');
  console.log('   • Authentication (POW-5)');
  console.log('\n   Sprint 1B (2 weeks):');
  console.log('   • User Management (POW-7)');
  console.log('   • RBAC (POW-8)');
  console.log('   • Reports PLANNING (POW-9) - Design & Requirements');
  console.log('\n   Sprint 2 (2-4 weeks):');
  console.log('   • Reports IMPLEMENTATION (POW-10-15) - Build Reports');
  console.log('\n💡 Now you can filter:');
  console.log('   • Sprint 1: label:"Sprint 1"');
  console.log('   • Sprint 2: label:"Sprint 2"\n');
}

main().catch(console.error);
