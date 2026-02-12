#!/usr/bin/env node
/**
 * Cleanup: Remove extra Excel Epic tickets and link stories to main epics
 * Implement recommended 2-level hierarchy
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Main epic parents
const MAIN_EPIC_IDS = {
  'POW-5': '7800e4b8-fce1-4ab9-ad9d-e2721220ae19', // Authentication
  'POW-7': 'e7ad1d39-6fa9-422a-bf4a-7e3c683825e5', // User Management
};

// Story to Epic mapping
const STORY_TO_EPIC = {
  150: 'POW-5', // PV-LOG-001-001 → Authentication
  151: 'POW-5', // PV-LOG-001-002 → Authentication
  152: 'POW-5', // PV-LOG-001-003 → Authentication
  153: 'POW-5', // PV-LOG-001-004 → Authentication
  154: 'POW-5', // PV-LOG-001-005 → Authentication
  155: 'POW-5', // PV-FPW-001-001 → Authentication
  156: 'POW-5', // PV-FTL-001-001 → Authentication
  157: 'POW-5', // PV-OUT-001-001 → Authentication
  158: 'POW-7', // PV-USR-001-001 → User Management
  159: 'POW-7', // PV-USR-001-002 → User Management
  160: 'POW-7', // PV-USR-001-003 → User Management
  161: 'POW-5', // PV-LOG-001-006 → Authentication
  162: 'POW-5', // PV-LOG-001-007 → Authentication
};

// Extra Excel Epic tickets to archive
const EXCEL_EPICS_TO_ARCHIVE = [163, 164, 165, 166, 167, 168, 169, 170];

async function getIssue(number) {
  const issues = await client.issues({
    filter: {
      number: { eq: number }
    }
  });
  return issues.nodes[0];
}

async function getCanceledStateId() {
  const workflowStates = await client.workflowStates();
  const canceledState = workflowStates.nodes.find(state =>
    state.name === 'Canceled' || state.name === 'Archived'
  );
  return canceledState?.id;
}

async function archiveExcelEpicTickets(canceledStateId) {
  console.log('\n' + '='.repeat(80));
  console.log('ARCHIVING EXTRA EXCEL EPIC TICKETS');
  console.log('='.repeat(80));

  for (const number of EXCEL_EPICS_TO_ARCHIVE) {
    try {
      const issue = await getIssue(number);

      if (!issue) {
        console.log(`⚠️  POW-${number} not found`);
        continue;
      }

      await client.updateIssue(issue.id, {
        stateId: canceledStateId,
      });

      console.log(`✅ Archived POW-${number}: ${issue.title}`);

    } catch (error) {
      console.error(`❌ Error archiving POW-${number}:`, error.message);
    }
  }
}

async function relinkStoriesToMainEpics() {
  console.log('\n' + '='.repeat(80));
  console.log('RELINKING STORIES TO MAIN EPICS');
  console.log('='.repeat(80));

  for (const [number, epicIdentifier] of Object.entries(STORY_TO_EPIC)) {
    try {
      const issue = await getIssue(parseInt(number));

      if (!issue) {
        console.log(`⚠️  POW-${number} not found`);
        continue;
      }

      const parentEpicId = MAIN_EPIC_IDS[epicIdentifier];

      // Check if already linked to correct parent
      const currentParent = await issue.parent;
      if (currentParent && currentParent.id === parentEpicId) {
        console.log(`✅ POW-${number} already linked to ${epicIdentifier}`);
        continue;
      }

      // Update parent
      await client.updateIssue(issue.id, {
        parentId: parentEpicId,
      });

      console.log(`✅ Linked POW-${number} to ${epicIdentifier} (${issue.title.substring(0, 50)}...)`);

    } catch (error) {
      console.error(`❌ Error relinking POW-${number}:`, error.message);
    }
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║      Cleanup: Implement 2-Level Hierarchy (Recommended)      ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    const canceledStateId = await getCanceledStateId();

    if (!canceledStateId) {
      console.log('⚠️  No Canceled state found, skipping archival');
    } else {
      await archiveExcelEpicTickets(canceledStateId);
    }

    await relinkStoriesToMainEpics();

    console.log('\n' + '='.repeat(80));
    console.log('✅ CLEANUP COMPLETE!');
    console.log('='.repeat(80));
    console.log('\nFinal Structure:');
    console.log('  POW-5 (Authentication)');
    console.log('  ├─ POW-150 through POW-157, POW-161, POW-162 (10 stories)');
    console.log('  │  Each has Epic ID in description');
    console.log('  ');
    console.log('  POW-7 (User Management)');
    console.log('  ├─ POW-158, POW-159, POW-160 (3 stories)');
    console.log('  │  Each has Epic ID in description');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
