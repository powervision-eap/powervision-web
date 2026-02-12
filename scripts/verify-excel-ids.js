#!/usr/bin/env node
/**
 * Verify Excel Story IDs and Labels in Linear
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function executeQuery(query, variables = {}) {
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
    throw new Error('GraphQL query failed');
  }

  return result.data;
}

async function getIssueDetails(identifier) {
  const query = `
    query GetIssues($filter: IssueFilter) {
      issues(filter: $filter, first: 1) {
        nodes {
          id
          identifier
          title
          description
          state {
            name
          }
          labels {
            nodes {
              name
            }
          }
        }
      }
    }
  `;

  const number = parseInt(identifier.replace('POW-', ''));
  const data = await executeQuery(query, {
    filter: {
      number: { eq: number }
    }
  });
  return data.issues.nodes[0];
}

const TICKETS_TO_VERIFY = [
  { id: 'POW-20', expectedExcelIds: 5, expectedLabels: ['user-story', 'SME', 'authentication'] },
  { id: 'POW-21', expectedExcelIds: 2, expectedLabels: ['user-story', 'SME', 'authentication'] },
  { id: 'POW-22', expectedExcelIds: 2, expectedLabels: ['user-story', 'authentication'] },
  { id: 'POW-2', expectedExcelIds: 1, expectedLabels: ['user-story', 'SME', 'authentication', 'security'] },
  { id: 'POW-23', expectedExcelIds: 1, expectedLabels: ['user-story', 'SME', 'user-management'] },
  { id: 'POW-24', expectedExcelIds: 1, expectedLabels: ['user-story', 'SME', 'user-management'] },
  { id: 'POW-25', expectedExcelIds: 1, expectedLabels: ['user-story', 'SME', 'rbac', 'security'] },
  { id: 'POW-1', expectedExcelIds: 0, expectedLabels: ['infrastructure', 'security'] },
  { id: 'POW-17', expectedExcelIds: 0, expectedLabels: ['infrastructure', 'devops'] },
  { id: 'POW-18', expectedExcelIds: 0, expectedLabels: ['infrastructure', 'database'] },
  { id: 'POW-19', expectedExcelIds: 0, expectedLabels: ['infrastructure', 'devops', 'deployment'] },
];

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║         Verify Excel Story IDs & Labels in Linear            ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  let successCount = 0;
  let failureCount = 0;

  for (const ticket of TICKETS_TO_VERIFY) {
    console.log(`\n${'='.repeat(80)}`);
    console.log(`${ticket.id}: Verification`);
    console.log('='.repeat(80));

    try {
      const issue = await getIssueDetails(ticket.id);

      if (!issue) {
        console.log(`❌ Issue not found`);
        failureCount++;
        continue;
      }

      console.log(`Title: ${issue.title}`);
      console.log(`Status: ${issue.state.name}`);

      // Check Excel Story IDs in description
      const hasExcelSection = issue.description && issue.description.includes('## 📋 Excel Story IDs Covered');

      if (ticket.expectedExcelIds > 0) {
        if (hasExcelSection) {
          // Count how many PV- IDs are in the description
          const matches = issue.description.match(/PV-[A-Z]{3}-\d{3}-\d{3}/g);
          const actualCount = matches ? matches.length : 0;

          if (actualCount === ticket.expectedExcelIds) {
            console.log(`✅ Excel Story IDs: ${actualCount}/${ticket.expectedExcelIds} found`);
          } else {
            console.log(`⚠️  Excel Story IDs: ${actualCount}/${ticket.expectedExcelIds} (mismatch)`);
          }
        } else {
          console.log(`❌ Excel Story IDs section missing (expected ${ticket.expectedExcelIds})`);
          failureCount++;
          continue;
        }
      } else {
        if (hasExcelSection) {
          console.log(`⚠️  Excel Story IDs section present (should not have any)`);
        } else {
          console.log(`✅ No Excel Story IDs (correct for infrastructure)`);
        }
      }

      // Check labels
      const actualLabels = issue.labels.nodes.map(l => l.name);
      const missingLabels = ticket.expectedLabels.filter(label => !actualLabels.includes(label));
      const extraLabels = actualLabels.filter(label => !ticket.expectedLabels.includes(label));

      if (missingLabels.length === 0) {
        console.log(`✅ Labels: ${actualLabels.join(', ')}`);
      } else {
        console.log(`⚠️  Labels: ${actualLabels.join(', ')}`);
        console.log(`   Missing: ${missingLabels.join(', ')}`);
      }

      if (extraLabels.length > 0) {
        console.log(`   Extra: ${extraLabels.join(', ')}`);
      }

      // Check if status is For Planning (except POW-22 which should be Done)
      if (ticket.id === 'POW-22') {
        if (issue.state.name === 'Done') {
          console.log(`✅ Status: Done (correct)`);
        } else {
          console.log(`⚠️  Status: ${issue.state.name} (expected Done)`);
        }
      } else if (ticket.expectedExcelIds > 0) {
        if (issue.state.name === 'For Planning') {
          console.log(`✅ Status: For Planning (correct)`);
        } else {
          console.log(`⚠️  Status: ${issue.state.name} (expected For Planning)`);
        }
      }

      if (missingLabels.length === 0 && (ticket.expectedExcelIds === 0 || hasExcelSection)) {
        successCount++;
      } else {
        failureCount++;
      }

    } catch (error) {
      console.log(`❌ Error: ${error.message}`);
      failureCount++;
    }
  }

  console.log('\n' + '='.repeat(80));
  console.log('VERIFICATION SUMMARY');
  console.log('='.repeat(80));
  console.log(`✅ Passed: ${successCount}/${TICKETS_TO_VERIFY.length}`);
  console.log(`❌ Failed: ${failureCount}/${TICKETS_TO_VERIFY.length}`);

  if (failureCount === 0) {
    console.log('\n🎉 All verifications passed!');
  } else {
    console.log('\n⚠️  Some verifications failed. Please review above.');
  }
}

main();
