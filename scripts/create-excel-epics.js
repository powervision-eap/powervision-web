#!/usr/bin/env node
/**
 * Create Linear Epic tickets for each Excel Epic ID
 * and link the user stories to them
 */

import { LinearClient } from '@linear/sdk';
import { readFileSync } from 'fs';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Load Sprint 1 stories from JSON
const stories = JSON.parse(readFileSync('/tmp/sprint1_stories.json', 'utf8'));

// Group stories by Excel Epic ID
const epicGroups = {};
stories.forEach(story => {
  if (!epicGroups[story.epic_id]) {
    epicGroups[story.epic_id] = {
      epic_id: story.epic_id,
      module: story.module,
      sub_module: story.sub_module,
      stories: []
    };
  }
  epicGroups[story.epic_id].stories.push(story);
});

// Map Excel Story ID to Linear ticket number
const STORY_TO_LINEAR = {
  'PV-LOG-001-001': 150,
  'PV-LOG-001-002': 151,
  'PV-LOG-001-003': 152,
  'PV-LOG-001-004': 153,
  'PV-LOG-001-005': 154,
  'PV-FPW-001-001': 155,
  'PV-FTL-001-001': 156,
  'PV-OUT-001-001': 157,
  'PV-USR-001-001': 158,
  'PV-USR-001-002': 159,
  'PV-USR-001-003': 160,
  'PV-LOG-001-006': 161,
  'PV-LOG-001-007': 162,
};

// Main epic parents
const MAIN_EPIC_IDS = {
  'PV-LOG': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-FPW': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-FTL': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-OUT': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-USR': 'e7ad1d39-6fa9-422a-bf4a-7e3c683825e5', // POW-7 User Management
};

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

async function getIssue(number) {
  const issues = await client.issues({
    filter: {
      number: { eq: number }
    }
  });
  return issues.nodes[0];
}

async function checkIfEpicExists(epicId) {
  // Search by title
  const issues = await client.issues({
    filter: {
      title: { contains: epicId }
    },
    first: 50
  });

  return issues.nodes.find(issue => issue.title.includes(epicId));
}

async function createOrGetExcelEpic(epicData, teamId, stateId, parentEpicId) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Processing Excel Epic: ${epicData.epic_id}`);
  console.log('='.repeat(80));

  // Check if epic already exists
  const existingEpic = await checkIfEpicExists(epicData.epic_id);

  if (existingEpic) {
    console.log(`✅ Epic already exists: ${existingEpic.identifier} - ${epicData.epic_id}`);
    return existingEpic;
  }

  // Create epic
  const title = `${epicData.epic_id}: ${epicData.sub_module}`;
  const description = `## Excel Epic

**Epic ID:** ${epicData.epic_id}
**Module:** ${epicData.module}
**Sub Module:** ${epicData.sub_module}

**Stories in this Epic:**
${epicData.stories.map(s => `- ${s.story_id}: ${s.user_story}`).join('\n')}

---

**Source:** PowerVision Requirements Backlog v2.0 - Sprint Backlog 2 tab`;

  try {
    const issue = await client.createIssue({
      teamId: teamId,
      title: title,
      description: description,
      stateId: stateId,
      parentId: parentEpicId,
    });

    console.log(`✅ Created Epic: ${issue.issue.identifier} - ${epicData.epic_id}`);
    return issue.issue;

  } catch (error) {
    console.error(`❌ Error creating epic ${epicData.epic_id}:`, error.message);
    return null;
  }
}

async function updateStoryParent(storyId, epicIssueId) {
  const linearNumber = STORY_TO_LINEAR[storyId];
  if (!linearNumber) {
    console.log(`⚠️  No Linear ticket found for ${storyId}`);
    return;
  }

  try {
    const issue = await getIssue(linearNumber);

    if (!issue) {
      console.log(`❌ Story ${storyId} (POW-${linearNumber}) not found`);
      return;
    }

    // Update parent to the Excel Epic
    await client.updateIssue(issue.id, {
      parentId: epicIssueId,
    });

    console.log(`  ✅ Linked POW-${linearNumber} (${storyId}) to Epic`);

  } catch (error) {
    console.error(`  ❌ Error linking ${storyId}:`, error.message);
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║        Create Excel Epic IDs as Linear Epics                 ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    const teamId = await getTeamId();
    const stateId = await getForPlanningStateId();

    console.log(`Team ID: ${teamId}`);
    console.log(`For Planning State ID: ${stateId}`);
    console.log(`\nTotal Excel Epics to create: ${Object.keys(epicGroups).length}\n`);

    // Create or get each Excel Epic
    const createdEpics = {};

    for (const [epicId, epicData] of Object.entries(epicGroups)) {
      // Determine parent (POW-5 or POW-7)
      const prefix = epicId.split('-')[0] + '-' + epicId.split('-')[1]; // e.g., "PV-LOG"
      const parentEpicId = MAIN_EPIC_IDS[prefix];

      const epic = await createOrGetExcelEpic(epicData, teamId, stateId, parentEpicId);

      if (epic) {
        createdEpics[epicId] = epic;

        // Link stories to this epic
        console.log(`\n  Linking ${epicData.stories.length} stories to ${epicId}...`);
        for (const story of epicData.stories) {
          await updateStoryParent(story.story_id, epic.id);
        }
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));
    console.log(`\nCreated/Found: ${Object.keys(createdEpics).length}/${Object.keys(epicGroups).length} Excel Epics`);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
