#!/usr/bin/env node
/**
 * Arrange Sprint 1 tickets: Epic followed by its user stories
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
    throw new Error('GraphQL failed');
  }
  return result.data;
}

async function getIssue(id) {
  const query = `
    query GetIssue($id: String!) {
      issue(id: $id) {
        id
        identifier
        title
      }
    }
  `;
  const data = await executeMutation(query, { id });
  return data.issue;
}

async function updateIssueSortOrder(issueId, sortOrder) {
  const query = `
    mutation UpdateIssue($id: String!, $sortOrder: Float!) {
      issueUpdate(id: $id, input: { sortOrder: $sortOrder }) {
        success
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, sortOrder });
  return data.issueUpdate;
}

// Desired sequence: Epic → User Stories
const SEQUENCE = [
  // POW-6: Infrastructure (4 stories)
  'POW-6',
  'POW-17', // Developer Environment & CI/CD Pipeline Setup
  'POW-18', // Database Schema, Migrations & Audit Infrastructure
  'POW-19', // Docker, AKS Deployment & Health Monitoring
  'POW-1',  // Security Headers & CSP Configuration

  // POW-5: Authentication (4 stories)
  'POW-5',
  'POW-20', // Login & OTP Verification Flow
  'POW-21', // Password Reset & Recovery Flow
  'POW-22', // Session Management & Route Protection
  'POW-2',  // Auth Audit Logging & Brute-Force Protection

  // POW-7: User Management (3 stories)
  'POW-7',
  'POW-23', // User Listing & Search
  'POW-24', // User Invitation & Onboarding
  'POW-3',  // User Profile Editing & Deactivation

  // POW-8: RBAC (3 stories)
  'POW-8',
  'POW-25', // Server-Side Role Enforcement & Permission Matrix
  'POW-26', // Client-Side Role Guards & Adaptive Navigation
  'POW-4',  // Role-Based Data Scoping

  // POW-9: Reports Planning (3 stories)
  'POW-9',
  'POW-27', // Report Types, Calculations & Data Model Design
  'POW-28', // Report UI Design & Scheduled Delivery Specs
  'POW-16', // HR POC Portal Report Scoping
];

async function main() {
  console.log('\n📋 Arranging Sprint 1 Tickets in Epic → User Story Order\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;
  const baseOrder = 1000; // Start at 1000, increment by 100

  for (let i = 0; i < SEQUENCE.length; i++) {
    const issueId = SEQUENCE[i];
    const sortOrder = baseOrder + (i * 100);

    try {
      const issue = await getIssue(issueId);
      const isEpic = !['POW-1', 'POW-2', 'POW-3', 'POW-4', 'POW-16', 'POW-17', 'POW-18', 'POW-19', 'POW-20', 'POW-21', 'POW-22', 'POW-23', 'POW-24', 'POW-25', 'POW-26', 'POW-27', 'POW-28'].includes(issueId);

      const prefix = isEpic ? '📌' : '  ↳';
      console.log(`${prefix} ${issue.identifier}: ${issue.title}`);

      const result = await updateIssueSortOrder(issue.id, sortOrder);

      if (result.success) {
        updated++;
      }

      await new Promise(resolve => setTimeout(resolve, 300));
    } catch (error) {
      console.error(`❌ Error updating ${issueId}: ${error.message}`);
    }
  }

  console.log('\n═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated}/${SEQUENCE.length} tickets\n`);
  console.log('Sprint 1 tickets are now arranged in order:');
  console.log('  1. POW-6 (Infrastructure) + 4 stories');
  console.log('  2. POW-5 (Authentication) + 4 stories');
  console.log('  3. POW-7 (User Management) + 3 stories');
  console.log('  4. POW-8 (RBAC) + 3 stories');
  console.log('  5. POW-9 (Reports Planning) + 3 stories\n');
}

main().catch(console.error);
