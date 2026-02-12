#!/usr/bin/env node
/**
 * Remove numbering from "Screens Required" section
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Sprint 1 tickets
const SPRINT1_TICKETS = [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 176, 177, 178, 179, 180];

async function getIssue(number) {
  const issues = await client.issues({
    filter: { number: { eq: number } }
  });
  return issues.nodes[0];
}

async function removeScreenNumbers(number) {
  const issue = await getIssue(number);

  if (!issue || !issue.description) {
    return false;
  }

  let updated = issue.description;
  const original = updated;

  // Remove numbers from screen items (e.g., "1. Login Page" -> "Login Page")
  // Match patterns like "8. Add/Edit User Modal" under "Screens Required" section
  updated = updated.replace(/^(\d+)\.\s+(.+)$/gm, '$2');

  // Only update if something changed
  if (updated !== original) {
    await client.updateIssue(issue.id, {
      description: updated,
    });
    console.log(`✅ POW-${number}: Removed screen numbers`);
    return true;
  }
  return false;
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║           Remove Numbering from Screens Required             ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let updatedCount = 0;

  for (const number of SPRINT1_TICKETS) {
    const wasUpdated = await removeScreenNumbers(number);
    if (wasUpdated) updatedCount++;
  }

  console.log('\n' + '='.repeat(70));
  console.log('✅ COMPLETE!');
  console.log('='.repeat(70));
  console.log(`\nUpdated ${updatedCount} ticket(s).`);
  console.log('Screen numbers removed - now shows just the screen names.');
}

main();
