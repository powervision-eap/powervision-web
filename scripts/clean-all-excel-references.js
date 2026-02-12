#!/usr/bin/env node
/**
 * Thoroughly remove ALL Excel ID references from Linear descriptions
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// All Sprint 1 tickets
const ALL_TICKETS = [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 176, 177, 178, 179, 180];

async function getIssue(number) {
  const issues = await client.issues({
    filter: { number: { eq: number } }
  });
  return issues.nodes[0];
}

async function cleanDescription(number) {
  const issue = await getIssue(number);

  if (!issue) {
    console.log(`❌ POW-${number} not found`);
    return;
  }

  if (!issue.description) {
    console.log(`  POW-${number}: No description`);
    return;
  }

  let cleaned = issue.description;
  const original = cleaned;

  // Remove entire "Excel Story IDs Covered" sections
  cleaned = cleaned.replace(/📋 Excel Story IDs Covered[\s\S]*?(?=\n##|\n\*\*|$)/gi, '');
  cleaned = cleaned.replace(/## Excel Story IDs[\s\S]*?(?=\n##|\n\*\*|$)/gi, '');

  // Remove Epic ID lines
  cleaned = cleaned.replace(/\*\*Epic ID:\*\*.*?\n/g, '');

  // Remove story ID lines with PV- prefix
  cleaned = cleaned.replace(/PV-[A-Z]+-\d+-\d+:.*?\n/g, '');
  cleaned = cleaned.replace(/\*\*Story ID:\*\*.*?PV-.*?\n/g, '');

  // Remove any standalone PV- references
  cleaned = cleaned.replace(/\bPV-[A-Z]+-\d+-\d+\b/g, '');
  cleaned = cleaned.replace(/\bPV-[A-Z]+-\d+\b/g, '');

  // Clean up multiple blank lines
  cleaned = cleaned.replace(/\n\n\n+/g, '\n\n');
  cleaned = cleaned.trim();

  // Only update if something changed
  if (cleaned !== original) {
    await client.updateIssue(issue.id, {
      description: cleaned,
    });
    console.log(`✅ POW-${number}: Cleaned description`);
  } else {
    console.log(`  POW-${number}: Already clean`);
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║     Thoroughly Clean ALL Excel ID References                 ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  for (const number of ALL_TICKETS) {
    await cleanDescription(number);
  }

  console.log('\n' + '='.repeat(70));
  console.log('✅ COMPLETE!');
  console.log('='.repeat(70));
  console.log('\nAll Excel ID references have been removed from descriptions.');
}

main();
