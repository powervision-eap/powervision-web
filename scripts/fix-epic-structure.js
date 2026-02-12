#!/usr/bin/env node
/**
 * Fix Epic structure: Create 5 correct Epics and link all stories properly
 */

import { LinearClient } from '@linear/sdk';
import { readFileSync } from 'fs';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Load Sprint 1 stories
const stories = JSON.parse(readFileSync('/tmp/sprint1_stories.json', 'utf8'));

// Correct Epic structure (grouped by Story ID prefix)
const CORRECT_EPICS = {
  'PV-LOG-001': {
    title: 'Login & Authentication',
    module: 'Login',
    stories: ['PV-LOG-001-001', 'PV-LOG-001-002', 'PV-LOG-001-003', 'PV-LOG-001-004', 'PV-LOG-001-005', 'PV-LOG-001-006', 'PV-LOG-001-007'],
    parent: 'POW-5',
  },
  'PV-FPW-001': {
    title: 'Forgot Password',
    module: 'Forgot Password',
    stories: ['PV-FPW-001-001'],
    parent: 'POW-5',
  },
  'PV-FTL-001': {
    title: 'First-time Login',
    module: 'First-time Login',
    stories: ['PV-FTL-001-001'],
    parent: 'POW-5',
  },
  'PV-OUT-001': {
    title: 'Logout',
    module: 'Logout',
    stories: ['PV-OUT-001-001'],
    parent: 'POW-5',
  },
  'PV-USR-001': {
    title: 'User Management',
    module: 'User Management',
    stories: ['PV-USR-001-001', 'PV-USR-001-002', 'PV-USR-001-003'],
    parent: 'POW-7',
  },
};

// Story ID to Linear ticket mapping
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

// Main epic IDs
const MAIN_EPIC_IDS = {
  'POW-5': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19',
  'POW-7': 'e7ad1d39-6fa9-422a-bf4a-7e3c683825e5',
};

// Incorrect epics to archive
const INCORRECT_EPICS = [163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175];

async function getTeamId() {
  const teams = await client.teams();
  return teams.nodes[0]?.id;
}

async function getForPlanningStateId() {
  const workflowStates = await client.workflowStates();
  return workflowStates.nodes.find(state => state.name === 'For Planning' || state.name === 'Backlog')?.id;
}

async function getCanceledStateId() {
  const workflowStates = await client.workflowStates();
  return workflowStates.nodes.find(state => state.name === 'Canceled' || state.name === 'Archived')?.id;
}

async function getIssue(number) {
  const issues = await client.issues({ filter: { number: { eq: number } } });
  return issues.nodes[0];
}

async function archiveIncorrectEpics(canceledStateId) {
  console.log('\n' + '='.repeat(80));
  console.log('ARCHIVING INCORRECT EPIC TICKETS');
  console.log('='.repeat(80));

  for (const number of INCORRECT_EPICS) {
    try {
      const issue = await getIssue(number);
      if (!issue) continue;

      await client.updateIssue(issue.id, { stateId: canceledStateId });
      console.log(`✅ Archived POW-${number}: ${issue.title}`);
    } catch (error) {
      console.error(`❌ Error archiving POW-${number}:`, error.message);
    }
  }
}

async function createCorrectEpic(epicId, epicData, teamId, stateId) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Creating Epic: ${epicId} - ${epicData.title}`);
  console.log('='.repeat(80));

  const parentEpicId = MAIN_EPIC_IDS[epicData.parent];

  // Get story details for this epic
  const epicStories = stories.filter(s => epicData.stories.includes(s.story_id));

  const description = `## Epic Overview

**Epic ID:** ${epicId}
**Module:** ${epicData.module}
**Total Stories:** ${epicData.stories.length}

## Stories in this Epic

${epicStories.map(s => `### ${s.story_id}: ${s.sub_module}

**User Story:** ${s.user_story}

**Acceptance Criteria:** ${s.acceptance}
`).join('\n')}

---

**Source:** PowerVision Requirements Backlog v2.0 - Sprint Backlog 2 tab`;

  try {
    const issue = await client.createIssue({
      teamId,
      title: `${epicId}: ${epicData.title}`,
      description,
      stateId,
      parentId: parentEpicId,
    });

    console.log(`✅ Created Epic: ${issue.issue.identifier}`);
    return issue.issue;
  } catch (error) {
    console.error(`❌ Error creating ${epicId}:`, error.message);
    return null;
  }
}

async function linkStoriesToEpic(epicId, storyIds, epicIssueId) {
  console.log(`  Linking ${storyIds.length} stories...`);

  for (const storyId of storyIds) {
    const linearNumber = STORY_TO_LINEAR[storyId];
    if (!linearNumber) continue;

    try {
      const issue = await getIssue(linearNumber);
      if (!issue) continue;

      await client.updateIssue(issue.id, { parentId: epicIssueId });
      console.log(`  ✅ Linked POW-${linearNumber}: ${storyId}`);
    } catch (error) {
      console.error(`  ❌ Error linking ${storyId}:`, error.message);
    }
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║         Fix Epic Structure: 5 Correct Epics                  ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    const teamId = await getTeamId();
    const stateId = await getForPlanningStateId();
    const canceledStateId = await getCanceledStateId();

    console.log(`Team ID: ${teamId}`);
    console.log(`For Planning State ID: ${stateId}\n`);

    // Archive incorrect epics
    await archiveIncorrectEpics(canceledStateId);

    // Create correct epics
    console.log('\n' + '='.repeat(80));
    console.log('CREATING CORRECT EPIC STRUCTURE');
    console.log('='.repeat(80));

    for (const [epicId, epicData] of Object.entries(CORRECT_EPICS)) {
      const epic = await createCorrectEpic(epicId, epicData, teamId, stateId);

      if (epic) {
        await linkStoriesToEpic(epicId, epicData.stories, epic.id);
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));
    console.log('\nCorrect Structure:');
    console.log('  POW-5 (Authentication)');
    console.log('  ├─ PV-LOG-001: Login & Authentication (7 stories)');
    console.log('  ├─ PV-FPW-001: Forgot Password (1 story)');
    console.log('  ├─ PV-FTL-001: First-time Login (1 story)');
    console.log('  └─ PV-OUT-001: Logout (1 story)');
    console.log('');
    console.log('  POW-7 (User Management)');
    console.log('  └─ PV-USR-001: User Management (3 stories)');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
