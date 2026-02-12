#!/usr/bin/env node
/**
 * Add labels to Sprint 1 story tickets
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Sprint 1 story tickets
const STORY_TICKETS = [150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162];

async function getIssue(number) {
  const issues = await client.issues({
    filter: { number: { eq: number } }
  });
  return issues.nodes[0];
}

async function getOrCreateLabel(name, color = '#4CAF50') {
  const labels = await client.issueLabels();
  const existing = labels.nodes.find(l => l.name === name);

  if (existing) {
    return existing.id;
  }

  const teamId = (await client.teams()).nodes[0]?.id;
  const newLabel = await client.createIssueLabel({
    name,
    color,
    teamId,
  });

  return newLabel.issueLabel.id;
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║           Add Labels to Sprint 1 Story Tickets               ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  // Get label IDs
  console.log('Getting labels...');
  const userStoryLabelId = await getOrCreateLabel('user-story', '#2196F3');
  const smeLabelId = await getOrCreateLabel('SME', '#FF9800');
  console.log('✅ Labels ready\n');

  console.log('Adding labels to story tickets...\n');

  for (const number of STORY_TICKETS) {
    try {
      const issue = await getIssue(number);

      if (!issue) {
        console.log(`❌ POW-${number} not found`);
        continue;
      }

      // Get current labels
      const currentLabels = await issue.labels;
      const currentLabelIds = currentLabels?.nodes?.map(l => l.id) || [];

      // Add user-story and SME labels if not present
      const newLabelIds = [...new Set([...currentLabelIds, userStoryLabelId, smeLabelId])];

      if (newLabelIds.length === currentLabelIds.length) {
        console.log(`✅ POW-${number}: Labels already present`);
      } else {
        await client.updateIssue(issue.id, {
          labelIds: newLabelIds,
        });
        console.log(`✅ POW-${number}: Added labels`);
      }

    } catch (error) {
      console.error(`❌ Error processing POW-${number}:`, error.message);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('✅ COMPLETE!');
  console.log('='.repeat(70));
  console.log('\nAll Sprint 1 stories now have user-story and SME labels.');
}

main();
