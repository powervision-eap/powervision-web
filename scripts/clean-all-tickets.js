#!/usr/bin/env node
/**
 * Remove Excel ID references from ALL Linear tickets
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// All tickets that might have Excel IDs (including old infrastructure tickets)
const ALL_TICKETS = [
  // Old infrastructure tickets
  1, 2, 3, 4, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26,
  // Sprint 1 tickets
  150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162,
  // Sprint 1 epics
  176, 177, 178, 179, 180
];

async function getIssue(number) {
  const issues = await client.issues({
    filter: { number: { eq: number } }
  });
  return issues.nodes[0];
}

async function cleanDescription(number) {
  const issue = await getIssue(number);

  if (!issue) {
    return;
  }

  if (!issue.description) {
    return;
  }

  let cleaned = issue.description;
  const original = cleaned;

  // Remove entire "Excel Story IDs Covered" sections
  cleaned = cleaned.replace(/📋 Excel Story IDs Covered[\s\S]*?(?=\n##|\n\*\*|$)/gi, '');
  cleaned = cleaned.replace(/## Excel Story IDs[\s\S]*?(?=\n##|\n\*\*|$)/gi, '');
  cleaned = cleaned.replace(/\*\*Excel Story IDs Covered:\*\*[\s\S]*?(?=\n##|\n\*\*|$)/gi, '');

  // Remove Epic ID lines
  cleaned = cleaned.replace(/\*\*Epic ID:\*\*.*?\n/g, '');

  // Remove story ID lines with PV- prefix
  cleaned = cleaned.replace(/PV-[A-Z]+-\d+-\d+:.*?\n/g, '');
  cleaned = cleaned.replace(/\*\*Story ID:\*\*.*?PV-.*?\n/g, '');

  // Remove lines that are just PV- IDs
  cleaned = cleaned.replace(/^PV-[A-Z]+-\d+-\d+$/gm, '');
  cleaned = cleaned.replace(/^- PV-[A-Z]+-\d+-\d+:.*$/gm, '');
  cleaned = cleaned.replace(/^\* PV-[A-Z]+-\d+-\d+:.*$/gm, '');

  // Remove any standalone PV- references
  cleaned = cleaned.replace(/\bPV-[A-Z]+-\d+-\d+\b/g, '');
  cleaned = cleaned.replace(/\bPV-[A-Z]+-\d+\b/g, '');

  // Clean up Excel Story ID field at the bottom
  cleaned = cleaned.replace(/\*\*Excel Story ID:\*\*.*?\n/g, '');

  // Clean up multiple blank lines
  cleaned = cleaned.replace(/\n\n\n+/g, '\n\n');
  cleaned = cleaned.trim();

  // Only update if something changed
  if (cleaned !== original) {
    await client.updateIssue(issue.id, {
      description: cleaned,
    });
    console.log(`✅ POW-${number}: Cleaned`);
    return true;
  }
  return false;
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║        Clean Excel ID References from ALL Tickets            ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let cleanedCount = 0;

  for (const number of ALL_TICKETS) {
    const wasCleaned = await cleanDescription(number);
    if (wasCleaned) cleanedCount++;
  }

  console.log('\n' + '='.repeat(70));
  console.log('✅ COMPLETE!');
  console.log('='.repeat(70));
  console.log(`\nCleaned ${cleanedCount} ticket(s).`);
  console.log('All Excel ID references (PV-XXX-XXX) have been removed.');
}

main();
