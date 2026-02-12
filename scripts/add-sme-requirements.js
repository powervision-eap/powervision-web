#!/usr/bin/env node
/**
 * Add SME Requirements Section to User Stories
 * Updates ticket descriptions with SME input requirements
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
        description
      }
    }
  `;

  const data = await executeMutation(query, { id: identifier });
  return data.issue;
}

async function updateIssue(issueId, description) {
  const query = `
    mutation UpdateIssue($id: String!, $description: String!) {
      issueUpdate(id: $id, input: {
        description: $description
      }) {
        success
        issue {
          identifier
          title
        }
      }
    }
  `;

  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

// SME requirements to add to each ticket
const SME_REQUIREMENTS = {
  // CRITICAL - Reports Planning
  'POW-27': {
    priority: '🔴 CRITICAL',
    smeTime: '4-6 hours',
    questions: [
      'What report types are needed? (Utilization, Case Summary, Demographics, Financial, etc.)',
      'For each report: What metrics/KPIs should be displayed?',
      'For each report: How should metrics be calculated? (provide formulas)',
      'What filters should be available? (date range, organization, department, role?)',
      'What visualizations? (line charts, bar charts, pie charts, tables?)',
      'What grouping/aggregation options? (by month, by organization, by department?)',
      'Who can access each report type? (role-based access)',
    ]
  },

  'POW-28': {
    priority: '🔴 CRITICAL',
    smeTime: '2-3 hours',
    questions: [
      'What should the report UI look like? (filters panel, preview area, export buttons?)',
      'What export formats are needed? (PDF, Excel, CSV?)',
      'Should reports show a preview before export?',
      'For scheduled delivery: What frequencies? (daily, weekly, monthly, quarterly?)',
      'For scheduled delivery: What format? (email with attachment, email with link, in-app notification?)',
      'For scheduled delivery: Who are the recipients? (individual users, distribution lists, role-based auto?)',
      'Can users customize scheduled reports? (choose filters, recipients, frequency?)',
    ]
  },

  'POW-16': {
    priority: '🔴 CRITICAL',
    smeTime: '1-2 hours',
    questions: [
      'Which reports can HR POCs access? (list specific report types)',
      'Which reports should HR POCs NOT see? (list restricted reports)',
      'What data scoping applies? (own organization only? date range restrictions?)',
      'What PII/PHI should be hidden or anonymized? (employee names, session details, counselor info?)',
      'Can HR POCs export reports? (which formats?)',
      'Can HR POCs schedule automated reports? (or view-only?)',
      'Should HR POCs see aggregate data only or detailed records?',
    ]
  },

  // HIGH PRIORITY - RBAC
  'POW-25': {
    priority: '🟡 HIGH',
    smeTime: '2 hours',
    questions: [
      'Complete permission matrix: For each role (Admin, Manager, Consultant, HR POC), what can they Create/Read/Update/Delete?',
      'Resources to control: Users, Cases, Sessions, Reports, Settings - what permissions per role?',
      'Are the 4 roles sufficient? (Admin, Manager, Consultant, HR POC) or are there other roles?',
      'Any special permissions? (e.g., Manager can reassign cases, Consultant can close own cases)',
      'Any field-level permissions? (e.g., only Admin can see SSN, only Manager can edit billing)',
      'What happens when permissions are denied? (hide UI elements, show error message?)',
    ]
  },

  'POW-4': {
    priority: '🟡 HIGH',
    smeTime: '1 hour',
    questions: [
      'What data should each role see? (Admin: all, Manager: region, Consultant: assigned, HR POC: org)',
      'How is "region" defined? (geographic regions, organizational divisions?)',
      'Can Managers see data from other regions? (read-only or no access?)',
      'Can HR POCs see historical data from former employees?',
      'What happens when a user changes roles? (data access updates immediately?)',
      'Any exceptions to scoping rules? (e.g., Admin can impersonate other roles for testing)',
    ]
  },

  // MEDIUM PRIORITY - User Management
  'POW-23': {
    priority: '🟢 MEDIUM',
    smeTime: '30 minutes',
    questions: [
      'What columns should the user listing show? (name, email, role, organization, last login, status?)',
      'What search/filter options are needed? (by name, email, role, organization, status?)',
      'What sort options? (by name, date created, last login?)',
      'How many users per page? (25, 50, 100?)',
      'Export functionality? (CSV, Excel?) - who can export?',
    ]
  },

  'POW-24': {
    priority: '🟢 MEDIUM',
    smeTime: '30 minutes',
    questions: [
      'What information is collected during invitation? (email, role, organization, department?)',
      'What should the invitation email say? (branding, instructions, support contact)',
      'How long is invitation valid? (7 days, 14 days, 30 days?)',
      'What happens on first login? (set password, accept terms, take tutorial?)',
      'Can users be invited in bulk? (upload CSV?)',
      'Who can invite users? (Admin only? Managers? HR POCs?)',
    ]
  },

  'POW-3': {
    priority: '🟢 MEDIUM',
    smeTime: '30 minutes',
    questions: [
      'Which user fields can be edited? (name, email, phone, role, organization?)',
      'Which fields are locked? (system fields, audit timestamps?)',
      'Who can edit what? (Admin: all, Manager: own org, User: own profile?)',
      'Deactivation vs deletion? (always soft delete?)',
      'What happens to deactivated user\'s data? (cases, notes, assignments - transfer or keep?)',
      'Can deactivated users be reactivated? (by whom?)',
    ]
  },

  // LOW PRIORITY - Auth
  'POW-2': {
    priority: '🟢 LOW',
    smeTime: '15 minutes',
    questions: [
      'What auth events should be logged? (login success/fail, logout, password change, OTP request?)',
      'How long should auth logs be retained? (7 years for compliance?)',
      'Who can view auth audit logs? (Admin only? Security team?)',
      'Should failed login attempts trigger alerts? (after how many attempts?)',
    ]
  },
};

async function main() {
  console.log('\n📝 Adding SME Requirements to User Story Descriptions...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  const ticketsToUpdate = Object.keys(SME_REQUIREMENTS);
  let updated = 0;
  let failed = 0;

  for (const issueId of ticketsToUpdate) {
    try {
      console.log(`📋 ${issueId}: Fetching current description...`);

      // Get current issue
      const issue = await getIssue(issueId);
      const smeInfo = SME_REQUIREMENTS[issueId];

      // Build SME requirements section
      const smeSection = `---

## ⚠️ SME INPUT REQUIRED

**Priority**: ${smeInfo.priority}
**SME Contact**: Ms. Glay, Ms. Jean, Mikee
**Estimated SME Time**: ${smeInfo.smeTime}
**Template**: User Story and Acceptance Criteria Writing.xlsx
**Status**: ⏸️ Blocked - Waiting for SME requirements

### Questions for SME:

${smeInfo.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}

### Instructions:
1. Use the template xlsx file (User Story and Acceptance Criteria Writing.xlsx)
2. Answer the 7 core questions + the specific questions above
3. Share completed template with dev team
4. Once requirements are provided, this section will be removed and implementation can begin

**Reference**: See \`/docs/SME-Requirements-Mapping.md\` for detailed guidance

---
`;

      // Prepend SME section to existing description
      const newDescription = smeSection + '\n' + (issue.description || '');

      console.log(`   Updating description...`);

      // Update issue
      const result = await updateIssue(issue.id, newDescription);

      if (result.success) {
        console.log(`   ✅ ${issueId}: ${issue.title}`);
        console.log(`   Priority: ${smeInfo.priority} | SME Time: ${smeInfo.smeTime}\n`);
        updated++;
      } else {
        console.log(`   ❌ Failed to update ${issueId}\n`);
        failed++;
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
      failed++;
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated} tickets`);
  console.log(`❌ Failed: ${failed} tickets`);
  console.log('\n🎯 Priority Breakdown:');
  console.log('   🔴 CRITICAL (3): POW-27, POW-28, POW-16 (Reports)');
  console.log('   🟡 HIGH (2): POW-25, POW-4 (RBAC)');
  console.log('   🟢 MEDIUM (3): POW-23, POW-24, POW-3 (User Management)');
  console.log('   🟢 LOW (1): POW-2 (Auth Audit)');
  console.log('\n📋 Next Steps:');
  console.log('   1. Share template (User Story and Acceptance Criteria Writing.xlsx) with SMEs');
  console.log('   2. Prioritize POW-27, POW-28, POW-16 (Reports) first');
  console.log('   3. Schedule SME workshop for reports requirements (4-6 hours total)');
  console.log('   4. Collect requirements and update tickets');
  console.log('\n✨ Done!\n');
}

main().catch(console.error);
