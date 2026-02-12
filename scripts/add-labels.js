#!/usr/bin/env node
/**
 * Add proper labels to all Sprint 1 tickets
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
          name
          key
        }
      }
    }
  `;

  const data = await executeMutation(query);
  // Find the team with POW prefix (PowerVision)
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
            color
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

async function addLabelsToIssue(issueId, labelIds) {
  const query = `
    mutation UpdateIssue($id: String!, $labelIds: [String!]!) {
      issueUpdate(id: $id, input: {
        labelIds: $labelIds
      }) {
        success
        issue {
          id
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

// Label definitions with colors
const LABEL_DEFINITIONS = {
  'epic': '#8B5CF6',           // purple
  'infrastructure': '#3B82F6',  // blue
  'authentication': '#10B981',  // green
  'security': '#EF4444',        // red
  'compliance': '#F59E0B',      // orange
  'user-management': '#06B6D4', // cyan
  'rbac': '#8B5CF6',           // purple
  'reports': '#6366F1',         // indigo
  'planning': '#84CC16',        // lime
  'devops': '#0EA5E9',         // sky
  'ci-cd': '#14B8A6',          // teal
  'database': '#3B82F6',       // blue
  'migrations': '#6366F1',     // indigo
  'docker': '#2563EB',         // blue
  'kubernetes': '#326CE5',     // k8s blue
  'deployment': '#059669',     // emerald
  'login': '#10B981',          // green
  'otp': '#22C55E',            // green
  'password-reset': '#84CC16', // lime
  'session': '#65A30D',        // lime
  'middleware': '#7C3AED',     // violet
  'audit': '#F59E0B',          // orange
  'crud': '#06B6D4',           // cyan
  'search': '#0891B2',         // cyan
  'onboarding': '#14B8A6',     // teal
  'backend': '#6366F1',        // indigo
  'frontend': '#8B5CF6',       // purple
  'navigation': '#A855F7',     // purple
  'data-security': '#DC2626',  // red
  'data-model': '#3B82F6',     // blue
  'ui': '#EC4899',             // pink
  'scheduling': '#F97316',     // orange
  'hr-poc': '#84CC16',         // lime
  'scoping': '#A3E635',        // lime
};

// Expected labels for each ticket
const TICKET_LABELS = {
  'POW-6': ['epic', 'infrastructure'],
  'POW-5': ['epic', 'authentication', 'security'],
  'POW-7': ['epic', 'user-management'],
  'POW-8': ['epic', 'rbac', 'security'],
  'POW-9': ['epic', 'reports', 'planning'],

  'POW-17': ['infrastructure', 'devops', 'ci-cd'],
  'POW-18': ['infrastructure', 'database', 'migrations'],
  'POW-19': ['infrastructure', 'docker', 'kubernetes', 'deployment'],
  'POW-1': ['infrastructure', 'security', 'compliance'],

  'POW-20': ['authentication', 'login', 'otp'],
  'POW-21': ['authentication', 'password-reset'],
  'POW-22': ['authentication', 'session', 'middleware'],
  'POW-2': ['authentication', 'security', 'compliance', 'audit'],

  'POW-23': ['user-management', 'crud', 'search'],
  'POW-24': ['user-management', 'onboarding'],
  'POW-3': ['user-management', 'crud'],

  'POW-25': ['rbac', 'backend', 'security'],
  'POW-26': ['rbac', 'frontend', 'navigation'],
  'POW-4': ['rbac', 'data-security'],

  'POW-27': ['reports', 'planning', 'data-model'],
  'POW-28': ['reports', 'planning', 'ui', 'scheduling'],
  'POW-16': ['reports', 'hr-poc', 'scoping'],
};

async function main() {
  console.log('\n🏷️  Adding labels to Sprint 1 tickets...\n');

  // Get team ID
  console.log('📋 Getting team information...');
  const teamId = await getTeamId();
  console.log(`✅ Team ID: ${teamId}\n`);

  // Get existing labels
  console.log('📋 Fetching existing labels...');
  const existingLabels = await getExistingLabels(teamId);
  console.log(`✅ Found ${existingLabels.length} existing labels\n`);

  // Create label lookup
  const labelLookup = {};
  existingLabels.forEach(label => {
    labelLookup[label.name.toLowerCase()] = label.id;
  });

  // Determine which labels need to be created
  const allNeededLabels = new Set();
  Object.values(TICKET_LABELS).forEach(labels => {
    labels.forEach(label => allNeededLabels.add(label));
  });

  const labelsToCreate = Array.from(allNeededLabels).filter(
    label => !labelLookup[label.toLowerCase()]
  );

  // Create missing labels
  if (labelsToCreate.length > 0) {
    console.log(`📝 Creating ${labelsToCreate.length} missing labels...\n`);

    for (const labelName of labelsToCreate) {
      try {
        const color = LABEL_DEFINITIONS[labelName] || '#6B7280'; // gray default
        console.log(`  Creating "${labelName}" (${color})...`);
        const newLabel = await createLabel(teamId, labelName, color);
        labelLookup[labelName.toLowerCase()] = newLabel.id;
        console.log(`  ✅ Created: ${newLabel.name} (${newLabel.id})`);
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`  ❌ Failed to create "${labelName}":`, error.message);
      }
    }
    console.log();
  } else {
    console.log('✅ All required labels already exist\n');
  }

  // Add labels to tickets
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('🏷️  Adding labels to tickets...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  for (const [issueId, labelNames] of Object.entries(TICKET_LABELS)) {
    try {
      console.log(`📝 ${issueId}: Adding [${labelNames.join(', ')}]`);

      // Get current issue
      const issue = await getIssue(issueId);

      // Get label IDs for this ticket
      const labelIds = labelNames
        .map(name => labelLookup[name.toLowerCase()])
        .filter(id => id); // Filter out any undefined

      if (labelIds.length === 0) {
        console.log(`  ⚠️  No valid label IDs found, skipping...\n`);
        continue;
      }

      // Merge with existing labels to avoid losing any
      const existingLabelIds = issue.labels.nodes.map(l => l.id);
      const allLabelIds = [...new Set([...existingLabelIds, ...labelIds])];

      // Update issue
      const result = await addLabelsToIssue(issue.id, allLabelIds);

      if (result.success) {
        const updatedLabels = result.issue.labels.nodes.map(l => l.name);
        console.log(`  ✅ Labels updated: [${updatedLabels.join(', ')}]\n`);
      } else {
        console.log(`  ❌ Failed to update labels\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
      console.log();
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('✨ Label updates complete!\n');
  console.log('Run audit again to verify: node scripts/audit-status-labels.js\n');
}

main().catch(console.error);
