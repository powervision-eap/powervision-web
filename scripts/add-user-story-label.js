#!/usr/bin/env node
/**
 * Add "user-story" label to all user stories
 * This helps distinguish them from epics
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
        issue {
          identifier
          labels {
            nodes {
              name
            }
          }
        }
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, labelIds });
  return data.issueUpdate;
}

async function main() {
  console.log('\n🏷️  Adding "user-story" label...\n');

  const teamId = await getTeamId();
  console.log(`✅ Team ID: ${teamId}\n`);

  // Get existing labels
  const existingLabels = await getExistingLabels(teamId);
  const labelLookup = {};
  existingLabels.forEach(label => {
    labelLookup[label.name.toLowerCase()] = label.id;
    labelLookup[label.name] = label.id;
  });

  // Create "user-story" label if it doesn't exist
  let userStoryLabelId = labelLookup['user-story'];

  if (!userStoryLabelId) {
    console.log('📝 Creating "user-story" label...');
    const newLabel = await createLabel(teamId, 'user-story', '#A855F7'); // Purple color
    userStoryLabelId = newLabel.id;
    console.log(`✅ Created: ${newLabel.name} (${newLabel.id})\n`);
  } else {
    console.log('✅ "user-story" label already exists\n');
  }

  // Add to all 17 user stories
  const userStories = [
    'POW-1', 'POW-2', 'POW-3', 'POW-4',
    'POW-16', 'POW-17', 'POW-18', 'POW-19',
    'POW-20', 'POW-21', 'POW-22', 'POW-23',
    'POW-24', 'POW-25', 'POW-26', 'POW-27', 'POW-28'
  ];

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('Adding "user-story" label to all 17 user stories...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const issueId of userStories) {
    try {
      const issue = await getIssue(issueId);

      // Get existing label IDs
      const existingLabelIds = issue.labels.nodes.map(l => l.id);

      // Add user-story label if not already present
      if (!existingLabelIds.includes(userStoryLabelId)) {
        const allLabelIds = [...existingLabelIds, userStoryLabelId];

        console.log(`📝 ${issueId}: Adding "user-story" label`);

        const result = await addLabelsToIssue(issue.id, allLabelIds);

        if (result.success) {
          const labels = result.issue.labels.nodes.map(l => l.name);
          console.log(`   ✅ Labels: [${labels.join(', ')}]\n`);
          updated++;
        } else {
          console.log(`   ❌ Failed\n`);
        }
      } else {
        console.log(`📋 ${issueId}: Already has "user-story" label\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated} user stories`);
  console.log('\n🏷️  Label Structure:\n');
  console.log('   Type Labels:');
  console.log('   • epic (for epics - 5 tickets)');
  console.log('   • user-story (for user stories - 17 tickets)');
  console.log('\n   Domain Labels:');
  console.log('   • infrastructure, authentication, user-management, rbac, reports');
  console.log('\n   Tech Labels:');
  console.log('   • backend, frontend, fullstack');
  console.log('\n   Special Labels:');
  console.log('   • security, compliance, planning\n');
  console.log('💡 You can now filter:');
  console.log('   • All epics: label:"epic"');
  console.log('   • All user stories: label:"user-story"\n');
}

main().catch(console.error);
