#!/usr/bin/env node
/**
 * Convert task checkboxes in descriptions to actual Linear sub-issues
 * This is the proper Linear structure: Parent story -> Child sub-issues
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

async function getBacklogStateId(teamId) {
  const query = `
    query GetStates($teamId: String!) {
      team(id: $teamId) {
        states {
          nodes {
            id
            name
          }
        }
      }
    }
  `;
  const data = await executeMutation(query, { teamId });
  const backlogState = data.team.states.nodes.find(s => s.name === 'Backlog');
  return backlogState?.id;
}

async function getAllUserStories() {
  const query = `
    query GetUserStories {
      issues(
        filter: {
          team: { key: { eq: "POW" } }
          labels: { name: { eq: "user-story" } }
        }
      ) {
        nodes {
          id
          identifier
          title
          description
          team {
            id
          }
          state {
            id
          }
        }
      }
    }
  `;
  const data = await executeMutation(query);
  return data.issues.nodes;
}

async function createSubIssue(parentId, teamId, stateId, title) {
  const query = `
    mutation CreateIssue($teamId: String!, $parentId: String!, $stateId: String!, $title: String!) {
      issueCreate(input: {
        teamId: $teamId
        parentId: $parentId
        stateId: $stateId
        title: $title
      }) {
        success
        issue {
          identifier
          title
        }
      }
    }
  `;
  const data = await executeMutation(query, { teamId, parentId, stateId, title });
  return data.issueCreate;
}

async function updateIssue(issueId, description) {
  const query = `
    mutation UpdateIssue($id: String!, $description: String!) {
      issueUpdate(id: $id, input: {
        description: $description
      }) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

function extractTasks(description) {
  // Extract tasks from "**Tasks**:" or "### Tasks" section
  const tasksSectionRegex = /\*\*Tasks\*\*:?(.*?)(?=###|$)/is;
  const match = description.match(tasksSectionRegex);

  if (!match) return { tasks: [], remainingDescription: description };

  const tasksSection = match[1];

  // Match each task line individually
  const taskRegex = /-\s*\\?\[\s*\\?\]\s*([^\n]+)/g;
  const taskLines = [];
  let taskMatch;

  while ((taskMatch = taskRegex.exec(tasksSection)) !== null) {
    const task = taskMatch[1].trim();
    if (task && task.length > 0) {
      taskLines.push(task);
    }
  }

  // Remove the entire Tasks section from description
  const remainingDescription = description.replace(tasksSectionRegex, '').trim();

  return { tasks: taskLines, remainingDescription };
}

// Handle phase-based tasks (e.g., "**Phase 1: Setup (2 tasks)**")
function extractPhasedTasks(description) {
  const phaseRegex = /\*\*Phase \d+:.*?\*\*\s*\n((?:- \[ \].*?\n?)+)/g;
  const tasks = [];
  let match;

  while ((match = phaseRegex.exec(description)) !== null) {
    const phaseTasks = match[1]
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('- [ ]') || line.startsWith('- []'))
      .map(line => line.replace(/^-\s*\[\s*\]\s*/, '').trim())
      .filter(Boolean);

    tasks.push(...phaseTasks);
  }

  if (tasks.length > 0) {
    // Remove phased tasks section
    const cleanedDescription = description.replace(/###?\s*Tasks.*?(?=###|$)/is, '').trim();
    return { tasks, remainingDescription: cleanedDescription };
  }

  return extractTasks(description);
}

async function main() {
  console.log('\n📋 Converting task checkboxes to sub-issues...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const teamId = await getTeamId();
  const stateId = await getBacklogStateId(teamId);

  if (!stateId) {
    console.error('❌ Could not find Backlog state');
    return;
  }

  const stories = await getAllUserStories();
  console.log(`Found ${stories.length} user stories\n`);

  let totalSubIssuesCreated = 0;
  let storiesUpdated = 0;

  for (const story of stories) {
    try {
      console.log(`📝 ${story.identifier}: ${story.title}`);

      const { tasks, remainingDescription } = extractPhasedTasks(story.description || '');

      if (tasks.length === 0) {
        console.log(`   ⚠️  No tasks found in description\n`);
        continue;
      }

      console.log(`   Found ${tasks.length} tasks to convert`);

      // Create sub-issues for each task
      for (const task of tasks) {
        try {
          const result = await createSubIssue(story.id, story.team.id, stateId, task);

          if (result.success) {
            console.log(`   ✅ Created sub-issue: ${result.issue.identifier}`);
            totalSubIssuesCreated++;
          }

          await new Promise(resolve => setTimeout(resolve, 300));
        } catch (error) {
          console.error(`   ❌ Error creating sub-issue: ${error.message}`);
        }
      }

      // Update parent story to remove tasks section
      console.log(`   Removing tasks section from description...`);
      const updateResult = await updateIssue(story.id, remainingDescription);

      if (updateResult.success) {
        console.log(`   ✅ Updated description\n`);
        storiesUpdated++;
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error processing ${story.identifier}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Stories updated: ${storiesUpdated}`);
  console.log(`✅ Sub-issues created: ${totalSubIssuesCreated}`);
  console.log('\n💡 Tasks are now proper Linear sub-issues!');
  console.log('   You can track them individually and link PRs to them.\n');
}

main().catch(console.error);
