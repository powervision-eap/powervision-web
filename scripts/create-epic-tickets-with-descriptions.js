#!/usr/bin/env node
/**
 * Create Epic tickets for each Excel Epic ID with descriptions
 * and link user stories to them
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
      user_story: story.user_story,
      acceptance: story.acceptance,
      stories: []
    };
  }
  epicGroups[story.epic_id].stories.push(story);
});

// Main epic parents
const MAIN_EPIC_IDS = {
  'PV-LOG': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-FPW': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-FTL': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-OUT': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // POW-5 Authentication
  'PV-USR': 'e7ad1d39-6fa9-422a-bf4a-7e3c683825e5', // POW-7 User Management
};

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
  // Search by title containing the epic ID
  const issues = await client.issues({
    filter: {
      title: { contains: epicId }
    },
    first: 100
  });

  // Find exact match for Epic ID in title
  return issues.nodes.find(issue =>
    issue.title.startsWith(epicId + ':') || issue.title === epicId
  );
}

async function unarchiveOrCreateEpic(epicData, teamId, stateId, parentEpicId) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Processing Epic: ${epicData.epic_id}`);
  console.log('='.repeat(80));

  // Check if epic already exists (including archived)
  const existingEpic = await checkIfEpicExists(epicData.epic_id);

  if (existingEpic) {
    console.log(`✅ Found existing epic: ${existingEpic.identifier}`);

    // If it's canceled/archived, unarchive it
    const currentState = await existingEpic.state;
    if (currentState && (currentState.name === 'Canceled' || currentState.name === 'Archived')) {
      console.log(`   Unarchiving from ${currentState.name}...`);
      await client.updateIssue(existingEpic.id, {
        stateId: stateId,
      });
      console.log(`   ✅ Unarchived`);
    }

    // Update description
    const description = buildEpicDescription(epicData);
    await client.updateIssue(existingEpic.id, {
      description: description,
      parentId: parentEpicId,
    });
    console.log(`   ✅ Updated description and parent`);

    return existingEpic;
  }

  // Create new epic
  const title = `${epicData.epic_id}: ${epicData.sub_module}`;
  const description = buildEpicDescription(epicData);

  try {
    const issue = await client.createIssue({
      teamId: teamId,
      title: title,
      description: description,
      stateId: stateId,
      parentId: parentEpicId,
    });

    console.log(`✅ Created Epic: ${issue.issue.identifier}`);
    return issue.issue;

  } catch (error) {
    console.error(`❌ Error creating epic ${epicData.epic_id}:`, error.message);
    return null;
  }
}

function buildEpicDescription(epicData) {
  return `## Epic Overview

**Epic ID:** ${epicData.epic_id}
**Module:** ${epicData.module}
**Sub Module:** ${epicData.sub_module}

## User Story

${epicData.user_story}

## Acceptance Criteria

${epicData.acceptance}

## Stories in this Epic

${epicData.stories.map(s => `- **${s.story_id}**: ${s.user_story}`).join('\n')}

---

**Source:** PowerVision Requirements Backlog v2.0 - Sprint Backlog 2 tab (Epic ID Column)`;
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

    // Check if already linked
    const currentParent = await issue.parent;
    if (currentParent && currentParent.id === epicIssueId) {
      console.log(`  ✓ POW-${linearNumber} already linked`);
      return;
    }

    // Update parent to the Epic
    await client.updateIssue(issue.id, {
      parentId: epicIssueId,
    });

    console.log(`  ✅ Linked POW-${linearNumber} (${storyId})`);

  } catch (error) {
    console.error(`  ❌ Error linking ${storyId}:`, error.message);
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║    Create Epic Tickets for Each Excel Epic ID                ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    const teamId = await getTeamId();
    const stateId = await getForPlanningStateId();

    console.log(`Team ID: ${teamId}`);
    console.log(`For Planning State ID: ${stateId}`);
    console.log(`\nTotal Excel Epics: ${Object.keys(epicGroups).length}\n`);

    const createdEpics = {};

    for (const [epicId, epicData] of Object.entries(epicGroups)) {
      // Determine parent (POW-5 or POW-7)
      const prefix = epicId.split('-').slice(0, 2).join('-'); // e.g., "PV-LOG"
      const parentEpicId = MAIN_EPIC_IDS[prefix];

      const epic = await unarchiveOrCreateEpic(epicData, teamId, stateId, parentEpicId);

      if (epic) {
        createdEpics[epicId] = epic;

        // Link stories to this epic
        console.log(`  Linking ${epicData.stories.length} story(ies)...`);
        for (const story of epicData.stories) {
          await updateStoryParent(story.story_id, epic.id);
        }
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));
    console.log(`\nProcessed: ${Object.keys(createdEpics).length}/${Object.keys(epicGroups).length} Excel Epics`);
    console.log('\nFinal Structure:');
    console.log('  POW-5 (Authentication)');
    console.log('  ├─ PV-LOG-001 (Epic)');
    console.log('  │  └─ POW-150: PV-LOG-001-001 (Story)');
    console.log('  ├─ PV-LOG-002 (Epic)');
    console.log('  │  └─ POW-151: PV-LOG-001-002 (Story)');
    console.log('  └─ ... (10 epics total)');
    console.log('');
    console.log('  POW-7 (User Management)');
    console.log('  ├─ PV-USR-001 (Epic)');
    console.log('  │  └─ POW-158: PV-USR-001-001 (Story)');
    console.log('  └─ ... (3 epics total)');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
