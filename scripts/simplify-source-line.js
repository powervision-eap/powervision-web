#!/usr/bin/env node
/**
 * Simplify source line to "Source: Sprint Backlog 2 tab"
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

async function updateSourceLine(number) {
  const issue = await getIssue(number);

  if (!issue || !issue.description) {
    return false;
  }

  let updated = issue.description;
  const original = updated;

  // Replace various source line formats
  updated = updated.replace(
    /\*\*Source:\*\* PowerVision Requirements Backlog v2\.0 - Sprint Backlog 2 tab/g,
    'Source: Sprint Backlog 2 tab'
  );

  updated = updated.replace(
    /\*\*Source:\*\* PowerVision.*?Sprint Backlog 2 tab.*?\n/g,
    'Source: Sprint Backlog 2 tab\n'
  );

  // Remove any bold formatting from Source
  updated = updated.replace(/\*\*Source:\*\*/g, 'Source:');

  // Only update if something changed
  if (updated !== original) {
    await client.updateIssue(issue.id, {
      description: updated,
    });
    console.log(`✅ POW-${number}: Updated source line`);
    return true;
  }
  return false;
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║         Simplify Source Line to "Sprint Backlog 2 tab"       ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let updatedCount = 0;

  for (const number of SPRINT1_TICKETS) {
    const wasUpdated = await updateSourceLine(number);
    if (wasUpdated) updatedCount++;
  }

  console.log('\n' + '='.repeat(70));
  console.log('✅ COMPLETE!');
  console.log('='.repeat(70));
  console.log(`\nUpdated ${updatedCount} ticket(s).`);
  console.log('All source lines now read: "Source: Sprint Backlog 2 tab"');
}

main();
