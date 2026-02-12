#!/usr/bin/env node
/**
 * Delete unused micro-labels from Linear workspace
 * Keep only the 12 core approved labels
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

async function getAllLabels(teamId) {
  const query = `
    query GetLabels($teamId: String!) {
      team(id: $teamId) {
        labels {
          nodes {
            id
            name
            color
          }
        }
      }
    }
  `;

  const data = await executeMutation(query, { teamId });
  return data.team.labels.nodes;
}

async function deleteLabel(labelId) {
  const query = `
    mutation DeleteLabel($id: String!) {
      issueLabelDelete(id: $id) {
        success
      }
    }
  `;

  const data = await executeMutation(query, { id: labelId });
  return data.issueLabelDelete;
}

// Labels to KEEP (approved list)
const KEEP_LABELS = [
  // Core labels (lowercase)
  'epic',
  'infrastructure',
  'authentication',
  'user-management',
  'rbac',
  'reports',
  'backend',
  'frontend',
  'fullstack',
  'security',
  'compliance',
  'planning',

  // Legacy labels (capitalized - keep for compatibility)
  'Infrastructure',
  'Frontend',
  'Backend',
  'Reports',
  'Sprint 1',
];

async function main() {
  console.log('\n🗑️  Deleting unused micro-labels...\n');

  const teamId = await getTeamId();
  console.log(`✅ Team ID: ${teamId}\n`);

  // Get all existing labels
  const allLabels = await getAllLabels(teamId);
  console.log(`📋 Found ${allLabels.length} total labels in workspace\n`);

  // Determine which labels to delete
  const labelsToDelete = allLabels.filter(label =>
    !KEEP_LABELS.includes(label.name) &&
    !KEEP_LABELS.includes(label.name.toLowerCase())
  );

  const labelsToKeep = allLabels.filter(label =>
    KEEP_LABELS.includes(label.name) ||
    KEEP_LABELS.includes(label.name.toLowerCase())
  );

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Keeping ${labelsToKeep.length} approved labels:\n`);
  labelsToKeep.forEach(label => {
    console.log(`   • ${label.name}`);
  });

  console.log('\n═══════════════════════════════════════════════════════════════\n');
  console.log(`🗑️  Deleting ${labelsToDelete.length} micro-labels:\n`);

  if (labelsToDelete.length === 0) {
    console.log('   (No labels to delete - already clean!)\n');
    return;
  }

  labelsToDelete.forEach(label => {
    console.log(`   • ${label.name}`);
  });

  console.log('\n═══════════════════════════════════════════════════════════════\n');
  console.log('⚠️  Starting deletion...\n');

  let deleted = 0;
  let failed = 0;

  for (const label of labelsToDelete) {
    try {
      console.log(`Deleting: ${label.name}...`);
      const result = await deleteLabel(label.id);

      if (result.success) {
        console.log(`✅ Deleted: ${label.name}\n`);
        deleted++;
      } else {
        console.log(`❌ Failed to delete: ${label.name}\n`);
        failed++;
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error deleting ${label.name}:`, error.message);
      failed++;
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 DELETION SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Successfully deleted: ${deleted}`);
  console.log(`❌ Failed to delete: ${failed}`);
  console.log(`📋 Remaining labels: ${labelsToKeep.length}`);
  console.log('\n✨ Workspace cleaned!\n');
}

main().catch(console.error);
