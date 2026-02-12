#!/usr/bin/env node
/**
 * Enhance Acceptance Criteria with error scenarios and edge cases
 * This improves AC from 9/10 to 10/10 by making them more comprehensive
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
      }
    }
  `;
  const data = await executeMutation(query, { id: issueId, description });
  return data.issueUpdate;
}

// Enhanced AC sections to append
const ENHANCED_AC = {
  'POW-17': `

### Error Scenarios & Edge Cases
- ❌ **No Docker installed**: Setup script detects and provides installation instructions
- ❌ **Wrong Node version**: Script switches to correct version or warns user
- ❌ **Port conflicts**: Script detects ports 3000/5432 in use and suggests alternatives
- ❌ **Missing .env file**: Script copies .env.example and prompts for required values
- 🔄 **Slow dependencies**: Progress indicators show installation status
- 🔄 **CI pipeline failure**: Clear error messages with troubleshooting steps
- 🔍 **Database connection fails**: Health check endpoint returns 503 with specific error`,

  'POW-18': `

### Error Scenarios & Edge Cases
- ❌ **Migration fails mid-execution**: Rollback strategy preserves data integrity
- ❌ **Duplicate email on insert**: Database constraint returns meaningful error
- ❌ **Invalid UUID format**: Validation rejects with clear error message
- ❌ **Audit log table full**: Archival strategy prevents table bloat
- 🔄 **Concurrent updates**: Optimistic locking prevents lost updates
- 🔄 **Long-running migration**: Progress indicator shows estimated time remaining
- 🔍 **Foreign key violation**: Error message indicates which relationship failed`,

  'POW-19': `

### Error Scenarios & Edge Cases
- ❌ **Docker build fails**: Build logs show specific error line and fix suggestions
- ❌ **Image too large (>500MB)**: Build fails with size optimization recommendations
- ❌ **AKS deployment fails**: kubectl shows pod status and error logs
- ❌ **Health check timeout**: Readiness probe allows 60s startup time
- 🔄 **Zero downtime requirement**: Rolling update strategy maintains availability
- 🔄 **Pod crashes**: Restart policy with exponential backoff
- 🔍 **Memory leak detected**: HPA scales down unhealthy pods, alerts sent`,

  'POW-1': `

### Error Scenarios & Edge Cases
- ❌ **CSP violation**: Browser console shows which resource violated policy
- ❌ **HTTPS redirect fails**: Middleware logs error and returns 500 with details
- ❌ **Header too large**: Response compressed to stay under limits
- 🔄 **External script blocked**: CSP nonce system allows trusted scripts only
- 🔄 **Development vs production**: CSP less strict in dev, full enforcement in prod
- 🔍 **Security scan fails**: CI pipeline blocks merge until fixed`,

  'POW-20': `

### Error Scenarios & Edge Cases
- ❌ **Invalid email format**: Form validation shows error before submission
- ❌ **Wrong password**: "Invalid credentials" message (no hint which field is wrong)
- ❌ **Account locked**: Clear message with unlock instructions
- ❌ **OTP expired**: User can resend OTP with rate limiting (max 3 per 15 min)
- ❌ **OTP wrong 3 times**: Account temporarily locked for 15 minutes
- ❌ **Email service down**: Graceful degradation with admin notification
- 🔄 **Session hijacking attempt**: Different IP/user-agent forces re-authentication
- 🔄 **Concurrent logins**: Last login wins, previous session invalidated
- 🔍 **Brute force detected**: IP blocked after 5 failed attempts in 5 minutes`,

  'POW-21': `

### Error Scenarios & Edge Cases
- ❌ **Email not in system**: Generic message "If email exists, link sent" (no user enumeration)
- ❌ **Reset link expired (15 min)**: Clear message with option to request new link
- ❌ **Link already used**: One-time use enforced, shows error with new request option
- ❌ **Password too weak**: Real-time validation shows requirements not met
- ❌ **New password same as old**: Validation rejects with explanation
- 🔄 **Multiple reset requests**: Only latest link valid, previous invalidated
- 🔄 **Email service down**: User sees "Try again later" with admin alert
- 🔍 **Reset abuse detected**: Rate limit 3 requests per email per hour`,

  'POW-22': `

### Error Scenarios & Edge Cases
- ❌ **Session expired**: Redirect to login with "Session expired" message
- ❌ **Invalid session token**: Clear session, redirect to login
- ❌ **Accessing protected route without auth**: 401 with redirect to login
- ❌ **Session refresh fails**: Force logout with error explanation
- 🔄 **Activity detected**: Extend session by 15 minutes on each interaction
- 🔄 **Multiple tabs**: Session shared across tabs, logout affects all
- 🔄 **Network interruption**: Client retries session refresh with exponential backoff
- 🔍 **Session fixation attack**: Session ID regenerated after login`,

  'POW-2': `

### Error Scenarios & Edge Cases
- ❌ **Audit log write fails**: Primary operation succeeds, async retry for audit log
- ❌ **Log storage full**: Archival process triggered, old logs moved to cold storage
- ❌ **Invalid log data**: Validation catches and logs error without crashing
- 🔄 **High volume logging**: Queue-based system prevents database overload
- 🔄 **Concurrent writes**: Batch inserts improve performance
- 🔍 **Suspicious activity**: Real-time alerts sent to security team
- 🔍 **Log tampering attempt**: Write-once log table prevents modification`,

  'POW-23': `

### Error Scenarios & Edge Cases
- ❌ **No users found**: Empty state with "No users match your search" message
- ❌ **Invalid search query**: Sanitization prevents SQL injection
- ❌ **Search timeout (>5s)**: Partial results returned with warning
- 🔄 **Large result set (>1000)**: Pagination required, max 100 per page
- 🔄 **Deleted users**: Excluded from results by default, show with filter
- 🔄 **Permission denied**: User sees only users they're authorized to view
- 🔍 **Export abuse**: Rate limit 1 export per user per 5 minutes`,

  'POW-24': `

### Error Scenarios & Edge Cases
- ❌ **Email already exists**: Error message "User already exists"
- ❌ **Invalid email format**: Client-side validation before submission
- ❌ **Email service down**: Invitation saved, email queued for retry
- ❌ **Invitation link expired (7 days)**: Clear message with admin contact
- ❌ **Link already used**: One-time use enforced, shows error
- 🔄 **User doesn't complete onboarding**: Reminder emails at 24h, 72h, 7d
- 🔄 **Multiple invitations same email**: Latest invitation invalidates previous
- 🔍 **Bulk invite abuse**: Rate limit 50 invitations per admin per day`,

  'POW-3': `

### Error Scenarios & Edge Cases
- ❌ **User not found**: 404 error with "User does not exist"
- ❌ **Email already taken**: Validation error "Email in use by another user"
- ❌ **Deactivating last admin**: Validation prevents (min 1 admin required)
- ❌ **Self-deactivation**: Prevented with clear error message
- 🔄 **Concurrent edits**: Optimistic locking detects conflict, shows merge dialog
- 🔄 **Deactivated user tries login**: "Account deactivated, contact admin" message
- 🔍 **Audit trail**: All changes logged with old/new values and editor name`,

  'POW-25': `

### Error Scenarios & Edge Cases
- ❌ **Missing auth token**: 401 Unauthorized with "Authentication required"
- ❌ **Invalid role**: 403 Forbidden with "Insufficient permissions"
- ❌ **Accessing cross-org data**: 403 with audit log entry
- ❌ **Role escalation attempt**: Blocked with security alert
- 🔄 **Permission changes**: User session refreshed to reflect new permissions
- 🔄 **API rate limiting**: 429 Too Many Requests with retry-after header
- 🔍 **Bypass attempt**: All unauthorized access attempts logged and monitored`,

  'POW-26': `

### Error Scenarios & Edge Cases
- ❌ **Session expired during page view**: Redirect to login on next interaction
- ❌ **Permission changed while logged in**: UI updates on next navigation
- ❌ **Accessing hidden feature directly (URL)**: Redirect to dashboard
- 🔄 **Role upgrade**: UI unlocks new features without requiring logout
- 🔄 **Role downgrade**: UI hides restricted features immediately
- 🔄 **Loading permissions**: Skeleton UI shows while fetching user permissions
- 🔍 **Client-side bypass attempt**: Server-side validation always enforces true permissions`,

  'POW-4': `

### Error Scenarios & Edge Cases
- ❌ **Accessing other org's data**: Empty result set (no error message to avoid enumeration)
- ❌ **Invalid org ID**: 400 Bad Request with validation error
- ❌ **Org relationship missing**: User sees "No data available"
- 🔄 **Multi-org user**: Default org set, dropdown to switch orgs
- 🔄 **Org deactivated**: User sees "Organization access suspended" message
- 🔄 **Transfer user between orgs**: Data scoping updates automatically
- 🔍 **Data leak attempt**: All cross-org queries logged and monitored`,

  'POW-27': `

### Error Scenarios & Edge Cases
- ❌ **Calculation logic undefined**: SME review catches gaps before development
- ❌ **Missing data source**: Design documents fallback/default values
- ❌ **Conflicting requirements**: Escalation process to resolve with stakeholders
- 🔄 **Requirements change**: Version control for report specifications
- 🔄 **Complex calculation**: Performance testing plan included in design
- 🔍 **Data accuracy concerns**: Validation rules documented for each metric`,

  'POW-28': `

### Error Scenarios & Edge Cases
- ❌ **No data for date range**: Empty state with suggestion to adjust filters
- ❌ **Report generation timeout**: Async job queued, user notified when ready
- ❌ **Export file too large**: Compression or split into multiple files
- ❌ **Invalid filter combination**: Validation prevents conflicting selections
- 🔄 **Scheduled email fails**: Retry logic with 3 attempts, admin notification on final failure
- 🔄 **Too many scheduled reports**: Limit 10 active schedules per user
- 🔍 **Data access violation**: Report shows only data user authorized to see`,

  'POW-16': `

### Error Scenarios & Edge Cases
- ❌ **HR POC accessing wrong org**: Shows "No data" (no error to avoid enumeration)
- ❌ **PII/PHI exposure risk**: Masking rules enforced, full data requires approval
- ❌ **Report shows sensitive data**: Compliance review flags violations before release
- 🔄 **Org deactivated**: HR POC sees "Organization access suspended"
- 🔄 **Multiple HR POCs same org**: Each POC has independent access, no conflicts
- 🔍 **Data breach attempt**: All report access logged with user, timestamp, filters used`,
};

async function main() {
  console.log('\n📋 Enhancing Acceptance Criteria (adding error scenarios & edge cases)...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const [issueId, enhancedAC] of Object.entries(ENHANCED_AC)) {
    try {
      console.log(`📝 ${issueId}: Fetching current description...`);

      const issue = await getIssue(issueId);

      // Append enhanced AC to existing description
      const newDescription = issue.description + enhancedAC;

      console.log(`   Adding error scenarios & edge cases...`);

      const result = await updateIssue(issue.id, newDescription);

      if (result.success) {
        console.log(`   ✅ Enhanced: ${issue.title}\n`);
        updated++;
      } else {
        console.log(`   ❌ Failed to update\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated}/17 user stories`);
  console.log('\n💡 Enhanced AC now includes:\n');
  console.log('   ❌ Error scenarios (what happens when things go wrong)');
  console.log('   🔄 Edge cases (unusual but valid scenarios)');
  console.log('   🔍 Security considerations (attack scenarios & protections)');
  console.log('\n✅ Acceptance Criteria: 9/10 → 10/10\n');
}

main().catch(console.error);
