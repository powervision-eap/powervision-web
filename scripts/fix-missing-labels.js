#!/usr/bin/env node
/**
 * Add missing labels to POW-17, 18, 19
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

async function getLabels(teamId) {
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

async function updateLabels(issueId, labelIds) {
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
  console.log('\n🏷️  Fixing missing labels...\n');

  const teamId = await getTeamId();
  const allLabels = await getLabels(teamId);

  const labelLookup = {};
  allLabels.forEach(label => {
    labelLookup[label.name] = label.id;
  });

  const updates = {
    'POW-17': ['infrastructure'],
    'POW-18': ['infrastructure'],
    'POW-19': ['infrastructure'],
  };

  for (const [issueId, newLabelNames] of Object.entries(updates)) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: ${issue.title}`);
      console.log(`   Current labels: [${issue.labels.nodes.map(l => l.name).join(', ')}]`);
      console.log(`   Adding: [${newLabelNames.join(', ')}]`);

      // Get existing label IDs + new label IDs
      const existingLabelIds = issue.labels.nodes.map(l => l.id);
      const newLabelIds = newLabelNames.map(name => labelLookup[name]).filter(Boolean);
      const allLabelIds = [...existingLabelIds, ...newLabelIds];

      const result = await updateLabels(issue.id, allLabelIds);

      if (result.success) {
        console.log(`   ✅ Fixed\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`❌ Error: ${error.message}`);
    }
  }

  console.log('✅ All labels fixed!\n');
}

main().catch(console.error);
