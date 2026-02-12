#!/usr/bin/env node
/**
 * Add formal dependency links between user stories using Linear's "blocks" feature
 * This documents the execution order and inter-story dependencies
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function executeMutation(query, variables = {}) {
  const response = await fetch(LINEAR_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': LINEAR_API_KEY,
    },
    body: JSON.stringify({ query, variables }),
  });

  const result = await response.json();
  if (result.errors) {
    console.error('GraphQL Errors:', JSON.stringify(result.errors, null, 2));
    throw new Error('GraphQL mutation failed');
  }
  return result.data;
}

async function getIssue(identifier) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        id
        identifier
        title
      }
    }
  `;
  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function addRelation(issueId, relatedIssueId, type) {
  const query = `
    mutation CreateRelation($issueId: String!, $relatedIssueId: String!, $type: IssueRelationType!) {
      issueRelationCreate(input: {
        issueId: $issueId
        relatedIssueId: $relatedIssueId
        type: $type
      }) {
        success
        issueRelation {
          id
          type
        }
      }
    }
  `;
  const data = await executeMutation(query, { issueId, relatedIssueId, type });
  return data.issueRelationCreate;
}

// Define dependencies: "blockedBy" means X is blocked by Y (Y must complete first)
const DEPENDENCIES = {
  // Sprint 1A: Infrastructure Epic (POW-6)
  'POW-18': ['POW-17'],  // Database blocked by Dev Environment
  'POW-19': ['POW-18'],  // Docker/AKS blocked by Database
  'POW-1': ['POW-19'],   // Security Headers blocked by Docker/AKS

  // Sprint 1A: Authentication Epic (POW-5)
  'POW-21': ['POW-20'],  // Password Reset blocked by Login
  'POW-22': ['POW-20'],  // Session Management blocked by Login
  'POW-2': ['POW-20', 'POW-21', 'POW-22'],  // Audit Logging blocked by all auth flows

  // Sprint 1B: User Management Epic (POW-7)
  'POW-24': ['POW-23'],  // User Invitation blocked by User Listing
  'POW-3': ['POW-23'],   // User Editing blocked by User Listing

  // Sprint 1B: RBAC Epic (POW-8)
  'POW-26': ['POW-25'],  // Client RBAC blocked by Server RBAC
  'POW-4': ['POW-25'],   // Data Scoping blocked by Server RBAC

  // Sprint 1B: Reports Planning Epic (POW-9)
  'POW-28': ['POW-27'],  // Report UI blocked by Report Design
  'POW-16': ['POW-27'],  // HR POC Portal blocked by Report Design

  // Cross-epic dependencies
  'POW-23': ['POW-20'],  // User Management needs Authentication
  'POW-25': ['POW-20'],  // RBAC needs Authentication
};

async function main() {
  console.log('\n🔗 Adding formal dependency links (blocks/blocked-by)...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let added = 0;
  let skipped = 0;

  for (const [blockedIssue, blockingIssues] of Object.entries(DEPENDENCIES)) {
    try {
      const blocked = await getIssue(blockedIssue);
      console.log(`📋 ${blockedIssue}: ${blocked.title}`);

      for (const blockingIssue of blockingIssues) {
        try {
          const blocking = await getIssue(blockingIssue);

          console.log(`   Adding dependency: ${blockingIssue} blocks ${blockedIssue}`);

          // Add "blocks" relation from blocking to blocked
          const result = await addRelation(blocking.id, blocked.id, 'blocks');

          if (result.success) {
            console.log(`   ✅ ${blockingIssue} blocks ${blockedIssue}`);
            added++;
          } else {
            console.log(`   ⚠️  Already exists or failed`);
            skipped++;
          }

          await new Promise(resolve => setTimeout(resolve, 300));

        } catch (error) {
          if (error.message.includes('already exists')) {
            console.log(`   ⚠️  Dependency already exists`);
            skipped++;
          } else {
            console.error(`   ❌ Error: ${error.message}`);
          }
        }
      }

      console.log();

    } catch (error) {
      console.error(`❌ Error processing ${blockedIssue}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Added: ${added} dependencies`);
  console.log(`⚠️  Skipped: ${skipped} (already exist)`);
  console.log('\n📋 Dependency Structure:\n');
  console.log('Sprint 1A - Infrastructure:');
  console.log('  POW-17 → POW-18 → POW-19 → POW-1 (sequential)');
  console.log('\nSprint 1A - Authentication:');
  console.log('  POW-20 → POW-21, POW-22 → POW-2');
  console.log('\nSprint 1B - User Management:');
  console.log('  POW-20 → POW-23 → POW-24, POW-3');
  console.log('\nSprint 1B - RBAC:');
  console.log('  POW-20 → POW-25 → POW-26, POW-4');
  console.log('\nSprint 1B - Reports:');
  console.log('  POW-27 → POW-28, POW-16');
  console.log('\n💡 Now visible in Linear:');
  console.log('   • "Blocked by" section shows dependencies');
  console.log('   • "Blocks" section shows what depends on this story');
  console.log('   • Helps with sprint planning and prioritization\n');
}

main().catch(console.error);
