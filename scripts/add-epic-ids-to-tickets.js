#!/usr/bin/env node
/**
 * Add Excel Epic IDs to Linear tickets
 */

import { LinearClient } from '@linear/sdk';
import { readFileSync } from 'fs';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Load Sprint 1 stories from JSON
const stories = JSON.parse(readFileSync('/tmp/sprint1_stories.json', 'utf8'));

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

async function getIssue(identifier) {
  const issues = await client.issues({
    filter: {
      number: { eq: parseInt(identifier.replace('POW-', '')) }
    }
  });
  return issues.nodes[0];
}

async function updateTicketWithEpicId(story) {
  const linearNumber = STORY_TO_LINEAR[story.story_id];
  if (!linearNumber) {
    console.log(`⚠️  No Linear ticket found for ${story.story_id}`);
    return;
  }

  const identifier = `POW-${linearNumber}`;
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Updating: ${identifier} - ${story.story_id}`);
  console.log('='.repeat(80));

  try {
    const issue = await getIssue(identifier);

    if (!issue) {
      console.log(`❌ Issue ${identifier} not found`);
      return;
    }

    // Check if Epic ID is already in description
    if (issue.description && issue.description.includes(`**Epic ID:** ${story.epic_id}`)) {
      console.log(`⚠️  Epic ID already present`);
      return;
    }

    // Build updated description with Epic ID
    let updatedDescription = issue.description || '';

    // Add Epic ID right after the User Story section
    const epicIdSection = `**Epic ID:** ${story.epic_id}`;

    // Find where to insert (after ## User Story section, before ## Acceptance Criteria)
    if (updatedDescription.includes('## Acceptance Criteria')) {
      // Insert before Acceptance Criteria
      updatedDescription = updatedDescription.replace(
        '## Acceptance Criteria',
        `${epicIdSection}\n\n## Acceptance Criteria`
      );
    } else {
      // Append at the end before the Excel Story ID reference
      updatedDescription = updatedDescription.replace(
        /\*\*Excel Story ID:\*\*/,
        `${epicIdSection}\n**Excel Story ID:**`
      );
    }

    await client.updateIssue(issue.id, {
      description: updatedDescription,
    });

    console.log(`✅ Added Epic ID: ${story.epic_id}`);

  } catch (error) {
    console.error(`❌ Error updating ${identifier}:`, error.message);
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║           Add Excel Epic IDs to Linear Tickets               ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    console.log(`📝 Processing ${stories.length} stories...\n`);

    for (const story of stories) {
      await updateTicketWithEpicId(story);
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
