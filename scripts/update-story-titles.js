#!/usr/bin/env node
/**
 * Update Linear ticket titles to match Excel user stories
 */

import { LinearClient } from '@linear/sdk';
import { readFileSync } from 'fs';

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Load Sprint 1 stories from JSON
const stories = JSON.parse(readFileSync('/tmp/sprint1_stories.json', 'utf8'));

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

async function getIssue(number) {
  const issues = await client.issues({
    filter: {
      number: { eq: number }
    }
  });
  return issues.nodes[0];
}

async function updateStoryTitle(storyId, userStory) {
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

    // Update title to user story
    await client.updateIssue(issue.id, {
      title: userStory,
    });

    console.log(`✅ POW-${linearNumber}: Updated title`);
    console.log(`   Old: ${issue.title}`);
    console.log(`   New: ${userStory}`);
    console.log();

  } catch (error) {
    console.error(`❌ Error updating ${storyId}:`, error.message);
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║       Update Linear Titles to Match Excel User Stories       ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  console.log(`Total Stories to Update: ${stories.length}\n`);
  console.log('='.repeat(80));

  for (const story of stories) {
    await updateStoryTitle(story.story_id, story.user_story);
  }

  console.log('='.repeat(80));
  console.log('✅ COMPLETE!');
  console.log('='.repeat(80));
  console.log('\nAll Linear ticket titles now match Excel user stories.');
}

main();
