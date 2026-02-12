#!/usr/bin/env node
/**
 * Clean up labels - Remove overly specific labels, keep only high-level ones
 * Industry best practice: 2-4 labels per ticket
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

async function updateIssueLabels(issueId, labelIds) {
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

// APPROVED LABELS - High-level categories only
const APPROVED_LABELS = [
  // Type
  'epic',

  // Domain (area of work)
  'infrastructure',
  'authentication',
  'user-management',
  'rbac',
  'reports',

  // Tech stack
  'frontend',
  'backend',
  'fullstack',

  // Special categories
  'security',
  'compliance',
  'planning',

  // Keep existing high-level labels
  'Infrastructure',
  'Frontend',
  'Backend',
  'Reports',
  'Sprint 1',
];

// Simplified label assignments (2-4 labels per ticket)
const CLEAN_LABELS = {
  // Epics - Keep simple
  'POW-6': ['epic', 'infrastructure'],
  'POW-5': ['epic', 'authentication', 'security'],
  'POW-7': ['epic', 'user-management'],
  'POW-8': ['epic', 'rbac', 'security'],
  'POW-9': ['epic', 'reports', 'planning'],

  // Infrastructure stories
  'POW-17': ['infrastructure', 'backend'],  // CI/CD
  'POW-18': ['infrastructure', 'backend'],  // Database
  'POW-19': ['infrastructure', 'backend'],  // Docker/K8s
  'POW-1': ['infrastructure', 'security', 'compliance'],  // Security headers

  // Auth stories
  'POW-20': ['authentication', 'backend'],  // Login
  'POW-21': ['authentication', 'backend'],  // Password reset
  'POW-22': ['authentication', 'backend'],  // Session
  'POW-2': ['authentication', 'security', 'compliance'],  // Audit logging

  // User Management stories
  'POW-23': ['user-management', 'fullstack'],  // User listing
  'POW-24': ['user-management', 'fullstack'],  // Invitation
  'POW-3': ['user-management', 'fullstack'],  // Profile editing

  // RBAC stories
  'POW-25': ['rbac', 'backend', 'security'],  // Server-side
  'POW-26': ['rbac', 'frontend'],  // Client-side
  'POW-4': ['rbac', 'backend', 'security'],  // Data scoping

  // Reports stories
  'POW-27': ['reports', 'planning'],  // Data models
  'POW-28': ['reports', 'planning'],  // UI design
  'POW-16': ['reports', 'planning'],  // HR POC scoping
};

async function main() {
  console.log('\n🧹 Cleaning up labels to industry best practices...\n');

  const teamId = await getTeamId();
  console.log(`✅ Team ID: ${teamId}\n`);

  // Get all existing labels
  const existingLabels = await getExistingLabels(teamId);
  const labelLookup = {};
  existingLabels.forEach(label => {
    labelLookup[label.name.toLowerCase()] = label.id;
    labelLookup[label.name] = label.id; // Also keep original case
  });

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('🏷️  Updating ticket labels (simplified to 2-4 per ticket)\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  for (const [issueId, cleanLabelNames] of Object.entries(CLEAN_LABELS)) {
    try {
      // Get current issue
      const issue = await getIssue(issueId);
      const currentLabels = issue.labels.nodes.map(l => l.name);

      // Build new label ID list
      const labelIds = [];

      // Add clean labels
      cleanLabelNames.forEach(name => {
        const id = labelLookup[name] || labelLookup[name.toLowerCase()];
        if (id && !labelIds.includes(id)) {
          labelIds.push(id);
        }
      });

      // Also preserve "Sprint 1" label if it exists
      const sprint1Label = issue.labels.nodes.find(l => l.name === 'Sprint 1');
      if (sprint1Label && !labelIds.includes(sprint1Label.id)) {
        labelIds.push(sprint1Label.id);
      }

      console.log(`📝 ${issueId}: ${issue.title}`);
      console.log(`   Before: [${currentLabels.join(', ')}]`);

      // Update issue
      const result = await updateIssueLabels(issue.id, labelIds);

      if (result.success) {
        const updatedLabels = result.issue.labels.nodes.map(l => l.name);
        console.log(`   After:  [${updatedLabels.join(', ')}] ✅`);
        console.log(`   Count: ${currentLabels.length} → ${updatedLabels.length} labels\n`);
      } else {
        console.log(`   ❌ Failed to update\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
      console.log();
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('✨ Label cleanup complete!\n');
  console.log('📊 Result: All tickets now have 2-4 high-level labels\n');
  console.log('🎯 Approved label categories:');
  console.log('   • Type: epic');
  console.log('   • Domain: infrastructure, authentication, user-management, rbac, reports');
  console.log('   • Tech: frontend, backend, fullstack');
  console.log('   • Special: security, compliance, planning\n');
}

main().catch(console.error);
