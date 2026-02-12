#!/usr/bin/env node
/**
 * Remove Excel ID references (PV-XXX-XXX) from Linear tickets
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Epic tickets to update
const EPIC_UPDATES = {
  176: { oldTitle: 'PV-LOG-001: Login & Authentication', newTitle: 'Login & Authentication' },
  177: { oldTitle: 'PV-FPW-001: Forgot Password', newTitle: 'Forgot Password' },
  178: { oldTitle: 'PV-FTL-001: First-time Login', newTitle: 'First-time Login' },
  179: { oldTitle: 'PV-OUT-001: Logout', newTitle: 'Logout' },
  180: { oldTitle: 'PV-USR-001: User Management', newTitle: 'User Management' },
};

async function getIssue(number) {
  const issues = await client.issues({
    filter: { number: { eq: number } }
  });
  return issues.nodes[0];
}

async function updateEpicTitles() {
  console.log('\n' + '='.repeat(80));
  console.log('UPDATING EPIC TITLES - Removing Excel ID Prefixes');
  console.log('='.repeat(80));

  for (const [number, update] of Object.entries(EPIC_UPDATES)) {
    try {
      const issue = await getIssue(parseInt(number));

      if (!issue) {
        console.log(`❌ POW-${number} not found`);
        continue;
      }

      await client.updateIssue(issue.id, {
        title: update.newTitle,
      });

      console.log(`✅ POW-${number}: Updated title`);
      console.log(`   Old: ${update.oldTitle}`);
      console.log(`   New: ${update.newTitle}`);
      console.log();

    } catch (error) {
      console.error(`❌ Error updating POW-${number}:`, error.message);
    }
  }
}

async function removeExcelIdsFromDescriptions() {
  console.log('\n' + '='.repeat(80));
  console.log('CLEANING DESCRIPTIONS - Removing Excel ID References');
  console.log('='.repeat(80));

  // All Epic and Story tickets
  const allTickets = [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 176, 177, 178, 179, 180];

  for (const number of allTickets) {
    try {
      const issue = await getIssue(number);

      if (!issue || !issue.description) {
        continue;
      }

      // Check if description contains Excel IDs
      const hasExcelIds = /PV-[A-Z]+-\d+-\d+|PV-[A-Z]+-\d+|\*\*Epic ID:\*\* PV-|\*\*User Story ID:\*\*/i.test(issue.description);

      if (!hasExcelIds) {
        console.log(`  POW-${number}: No Excel IDs in description`);
        continue;
      }

      // Remove Excel ID sections from description
      let cleanedDescription = issue.description;

      // Remove "Epic ID: PV-XXX-XXX" lines
      cleanedDescription = cleanedDescription.replace(/\*\*Epic ID:\*\* PV-[A-Z]+-\d+\n?/g, '');

      // Remove standalone Excel ID references
      cleanedDescription = cleanedDescription.replace(/PV-[A-Z]+-\d+-\d+:/g, '');
      cleanedDescription = cleanedDescription.replace(/PV-[A-Z]+-\d+:/g, '');

      // Clean up extra blank lines
      cleanedDescription = cleanedDescription.replace(/\n\n\n+/g, '\n\n');
      cleanedDescription = cleanedDescription.trim();

      await client.updateIssue(issue.id, {
        description: cleanedDescription,
      });

      console.log(`✅ POW-${number}: Cleaned description`);

    } catch (error) {
      console.error(`❌ Error cleaning POW-${number}:`, error.message);
    }
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║       Remove Excel ID References from Linear Tickets         ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');

  try {
    await updateEpicTitles();
    await removeExcelIdsFromDescriptions();

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));
    console.log('\nAll Excel ID references (PV-XXX-XXX) have been removed from Linear.');
    console.log('Linear now shows only POW ticket numbers.');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
