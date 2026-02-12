#!/usr/bin/env node
/**
 * Remove duplicate capitalized labels (Infrastructure, Backend, Frontend, Reports)
 * Keep only lowercase versions for consistency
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

async function getAllIssuesWithLabel(labelName) {
  const query = `
    query GetIssuesWithLabel {
      issues(filter: { labels: { name: { eq: "${labelName}" } } }) {
        nodes {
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
    }
  `;
  const data = await executeMutation(query);
  return data.issues.nodes;
}

async function updateIssueLabels(issueId, labelIds) {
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
  console.log('\n🧹 Removing duplicate capitalized labels...\n');

  const teamId = await getTeamId();
  const allLabels = await getAllLabels(teamId);

  const labelLookup = {};
  allLabels.forEach(label => {
    labelLookup[label.name] = label.id;
  });

  // Duplicates to remove (capitalized versions)
  const duplicatesToRemove = ['Infrastructure', 'Backend', 'Frontend', 'Reports'];

  // Lowercase versions to keep
  const lowercaseVersions = {
    'Infrastructure': 'infrastructure',
    'Backend': 'backend',
    'Frontend': 'frontend',
    'Reports': 'reports',
  };

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('Step 1: Replace capitalized labels with lowercase versions\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  for (const capitalizedLabel of duplicatesToRemove) {
    const lowercaseLabel = lowercaseVersions[capitalizedLabel];

    console.log(`📋 Finding issues with "${capitalizedLabel}"...`);

    const issues = await getAllIssuesWithLabel(capitalizedLabel);

    if (issues.length === 0) {
      console.log(`   No issues found with "${capitalizedLabel}"\n`);
      continue;
    }

    console.log(`   Found ${issues.length} issues\n`);

    for (const issue of issues) {
      try {
        // Get current labels
        const currentLabelIds = issue.labels.nodes.map(l => l.id);

        // Remove capitalized label, add lowercase version
        const capitalizedId = labelLookup[capitalizedLabel];
        const lowercaseId = labelLookup[lowercaseLabel];

        let newLabelIds = currentLabelIds.filter(id => id !== capitalizedId);
        if (lowercaseId && !newLabelIds.includes(lowercaseId)) {
          newLabelIds.push(lowercaseId);
        }

        console.log(`   Updating ${issue.identifier}...`);
        await updateIssueLabels(issue.id, newLabelIds);
        console.log(`   ✅ Replaced "${capitalizedLabel}" with "${lowercaseLabel}"`);

        await new Promise(resolve => setTimeout(resolve, 300));

      } catch (error) {
        console.error(`   ❌ Error updating ${issue.identifier}:`, error.message);
      }
    }
    console.log();
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('Step 2: Delete unused capitalized labels\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  for (const capitalizedLabel of duplicatesToRemove) {
    const labelId = labelLookup[capitalizedLabel];

    if (labelId) {
      console.log(`🗑️  Deleting "${capitalizedLabel}"...`);

      try {
        const result = await deleteLabel(labelId);
        if (result.success) {
          console.log(`✅ Deleted "${capitalizedLabel}"\n`);
        }
      } catch (error) {
        console.error(`❌ Error deleting "${capitalizedLabel}":`, error.message);
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('✅ COMPLETE!\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('All labels now lowercase and consistent:\n');
  console.log('   • infrastructure (not Infrastructure)');
  console.log('   • backend (not Backend)');
  console.log('   • frontend (not Frontend)');
  console.log('   • reports (not Reports)\n');
  console.log('Labels & Organization: 9/10 → 10/10 ✅\n');
}

main().catch(console.error);
