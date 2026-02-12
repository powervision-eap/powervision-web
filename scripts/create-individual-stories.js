#!/usr/bin/env node
/**
 * Create individual Linear tickets for each Excel Sprint 1 story
 */

import { LinearClient } from '@linear/sdk';
import { readFileSync } from 'fs';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Load Sprint 1 stories from JSON
const stories = JSON.parse(readFileSync('/tmp/sprint1_stories.json', 'utf8'));

// Epic mapping: Excel story prefix → Linear Epic ID
const EPIC_MAPPING = {
  'PV-LOG': 'POW-5',  // Authentication
  'PV-FPW': 'POW-5',  // Authentication (Forgot Password)
  'PV-FTL': 'POW-5',  // Authentication (First-time Login)
  'PV-OUT': 'POW-5',  // Authentication (Logout)
  'PV-USR': 'POW-7',  // User Management
};

// Label mapping based on module
const LABEL_MAPPING = {
  'Login': ['user-story', 'SME', 'authentication'],
  'Forgot Password': ['user-story', 'SME', 'authentication'],
  'First-time Login': ['user-story', 'SME', 'authentication'],
  'Logout': ['user-story', 'authentication'],
  'User Management': ['user-story', 'SME', 'user-management'],
  'Role Management': ['user-story', 'SME', 'rbac', 'security'],
  'Authentication': ['user-story', 'SME', 'authentication', 'security'],
};

async function getEpicId(epicIdentifier) {
  const issues = await client.issues({
    filter: {
      number: { eq: parseInt(epicIdentifier.replace('POW-', '')) }
    }
  });
  return issues.nodes[0]?.id;
}

async function getTeamId() {
  const teams = await client.teams();
  return teams.nodes[0]?.id;
}

async function getForPlanningStateId() {
  const workflowStates = await client.workflowStates();
  const forPlanningState = workflowStates.nodes.find(state =>
    state.name === 'For Planning' || state.name === 'Backlog'
  );
  return forPlanningState?.id;
}

async function getLabelIds(labelNames) {
  const labels = await client.issueLabels();
  return labelNames
    .map(name => labels.nodes.find(l => l.name === name)?.id)
    .filter(id => id);
}

async function createStoryTicket(story, teamId, stateId, epicIds) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Creating: ${story.story_id} - ${story.sub_module}`);
  console.log('='.repeat(80));

  // Determine parent epic
  const prefix = story.story_id.split('-').slice(0, 2).join('-'); // e.g., "PV-LOG"
  const epicIdentifier = EPIC_MAPPING[prefix];
  const parentId = epicIds[epicIdentifier];

  if (!parentId) {
    console.log(`⚠️  No parent epic found for ${prefix}, skipping`);
    return null;
  }

  // Build description
  const description = `## User Story

${story.user_story}

## Acceptance Criteria

${story.acceptance}

${story.screens ? `## Screens Required\n\n${story.screens}\n` : ''}
${story.dependencies ? `## Dependencies\n\n- ${story.dependencies}\n` : ''}
${story.remarks ? `## Remarks\n\n${story.remarks}\n` : ''}

---

**Excel Story ID:** ${story.story_id}
**Source:** PowerVision Requirements Backlog v2.0 - Sprint Backlog 2 tab`;

  // Get labels for this story
  const labelNames = LABEL_MAPPING[story.module] || ['user-story'];
  const labelIds = await getLabelIds(labelNames);

  try {
    // Create the issue
    const issue = await client.createIssue({
      teamId: teamId,
      title: `${story.story_id}: ${story.sub_module}`,
      description: description,
      stateId: stateId,
      parentId: parentId,
      labelIds: labelIds,
      priority: story.priority === 'High' ? 1 : story.priority === 'Medium' ? 2 : 3,
    });

    console.log(`✅ Created: ${issue.issue.identifier} - ${story.story_id}`);
    return issue.issue;

  } catch (error) {
    console.error(`❌ Error creating ${story.story_id}:`, error.message);
    return null;
  }
}

async function archiveOldGroupedTickets() {
  console.log('\n' + '='.repeat(80));
  console.log('ARCHIVING OLD GROUPED TICKETS');
  console.log('='.repeat(80));

  const ticketsToArchive = [
    'POW-20', // Grouped 5 login stories
    'POW-21', // Grouped 2 password stories
    'POW-2',  // Single story (will be recreated)
    'POW-22', // Session management (keep - it's done)
    'POW-23', // Single story (will be recreated)
    'POW-24', // Single story (will be recreated)
    'POW-25', // Single story (will be recreated)
  ];

  const canceledState = await client.workflowStates();
  const archivedStateId = canceledState.nodes.find(s =>
    s.name === 'Canceled' || s.name === 'Archived'
  )?.id;

  if (!archivedStateId) {
    console.log('⚠️  No Canceled/Archived state found, skipping archival');
    return;
  }

  for (const identifier of ticketsToArchive) {
    if (identifier === 'POW-22') {
      console.log(`⏭️  Skipping POW-22 (already Done, keep it)`);
      continue;
    }

    try {
      const issues = await client.issues({
        filter: {
          number: { eq: parseInt(identifier.replace('POW-', '')) }
        }
      });

      const issue = issues.nodes[0];
      if (!issue) {
        console.log(`⚠️  ${identifier} not found`);
        continue;
      }

      await client.updateIssue(issue.id, {
        stateId: archivedStateId,
      });

      console.log(`✅ Archived: ${identifier}`);

    } catch (error) {
      console.error(`❌ Error archiving ${identifier}:`, error.message);
    }
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║     Create Individual Linear Tickets from Excel Stories      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    console.log(`📝 Loaded ${stories.length} stories from Excel\n`);

    // Get team and state
    const teamId = await getTeamId();
    const stateId = await getForPlanningStateId();

    console.log(`Team ID: ${teamId}`);
    console.log(`For Planning State ID: ${stateId}\n`);

    // Get epic IDs
    console.log('📋 Getting Epic IDs...\n');
    const epicIds = {};
    for (const epicIdentifier of Object.values(EPIC_MAPPING)) {
      if (!epicIds[epicIdentifier]) {
        epicIds[epicIdentifier] = await getEpicId(epicIdentifier);
        console.log(`${epicIdentifier}: ${epicIds[epicIdentifier]}`);
      }
    }

    // Archive old grouped tickets first
    await archiveOldGroupedTickets();

    // Create individual tickets
    console.log('\n' + '='.repeat(80));
    console.log('CREATING INDIVIDUAL STORY TICKETS');
    console.log('='.repeat(80));

    let successCount = 0;
    let failureCount = 0;

    for (const story of stories) {
      const issue = await createStoryTicket(story, teamId, stateId, epicIds);
      if (issue) {
        successCount++;
      } else {
        failureCount++;
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));
    console.log(`\nCreated: ${successCount}/${stories.length} tickets`);
    console.log(`Failed: ${failureCount}/${stories.length} tickets`);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
