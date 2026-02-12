#!/usr/bin/env node
/**
 * Check a specific ticket's description
 */

const LINEAR_API_KEY = 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const LINEAR_API_URL = 'https://api.linear.app/graphql';

async function getIssueDescription(number) {
  const query = `
    query GetIssue($number: Float!) {
      issues(filter: { number: { eq: $number } }, first: 1) {
        nodes {
          identifier
          title
          description
        }
      }
    }
  `;

  const response = await fetch(LINEAR_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': LINEAR_API_KEY,
    },
    body: JSON.stringify({
      query,
      variables: { number }
    }),
  });

  const result = await response.json();
  return result.data.issues.nodes[0];
}

async function main() {
  // Check POW-21
  const issue = await getIssueDescription(21);

  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║              Check Ticket Description                         ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  console.log(`Ticket: ${issue.identifier}`);
  console.log(`Title: ${issue.title}`);
  console.log('\n' + '='.repeat(70));
  console.log('DESCRIPTION:');
  console.log('='.repeat(70));
  console.log(issue.description || '(No description)');
  console.log('\n' + '='.repeat(70));

  // Check for Excel ID references
  const hasExcelIds = /PV-[A-Z]+-\d+|Excel Story IDs|📋/i.test(issue.description || '');

  if (hasExcelIds) {
    console.log('❌ Still contains Excel ID references!');
  } else {
    console.log('✅ Clean - No Excel ID references found');
  }
}

main();
