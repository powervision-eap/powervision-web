#!/usr/bin/env node
/**
 * Completely rewrite user story descriptions with clean, proper formatting
 * No emojis, no weird characters, just clean markdown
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

// Clean descriptions with proper formatting
const CLEAN_DESCRIPTIONS = {
  'POW-19': `As a DevOps engineer, I want the application containerized and deployed to Azure AKS with auto-scaling, so that the system maintains 99.9% uptime SLA during traffic spikes (10x normal load), automatically scaling to handle growth without manual intervention or expensive emergency fixes.

**Business Value:**
- Cost optimization: Pay only for resources needed (scale down to 2 pods off-peak)
- Business growth: Handle 10x user growth without infrastructure redesign
- Reduced ops cost: Auto-scaling eliminates 24/7 manual monitoring
- Customer experience: Sub-500ms response times even during peak usage

---

Containerize application with Docker and deploy to Azure Kubernetes Service with auto-scaling and health monitoring.

**Acceptance Criteria:**
- Docker image builds successfully
- AKS deployment configured with HPA (2-10 replicas)
- Health check endpoint returns 200 OK
- Application accessible via HTTPS

**Error Scenarios & Edge Cases:**
- Docker build fails: Build logs show specific error line and fix suggestions
- Image too large (>500MB): Build fails with size optimization recommendations
- AKS deployment fails: kubectl shows pod status and error logs
- Health check timeout: Readiness probe allows 60s startup time
- Zero downtime requirement: Rolling update strategy maintains availability
- Pod crashes: Restart policy with exponential backoff
- Memory leak detected: HPA scales down unhealthy pods, alerts sent`,

  'POW-17': `As a developer joining the PowerVision team, I want a quick and automated development environment setup, so that I can start delivering customer value within 30 minutes instead of spending 2-3 days on environment configuration, reducing onboarding costs and accelerating feature delivery.

**Business Value:**
- Faster time-to-market: New developers contribute to sprints immediately
- Cost reduction: Save 16-24 hours of developer time per hire ($2,000-$3,000 value)
- Team scalability: Ability to onboard multiple developers simultaneously
- Consistency: Standardized environments reduce "works on my machine" bugs

---

Set up automated development environment with Docker, CI/CD pipeline, and comprehensive documentation for rapid developer onboarding.

**Acceptance Criteria:**
- Developer can clone repo and run app locally in < 30 minutes
- CI/CD pipeline runs lint, test, and build on every PR
- README has clear setup instructions
- Environment variables documented in .env.example

**Error Scenarios & Edge Cases:**
- No Docker installed: Setup script detects and provides installation instructions
- Wrong Node version: Script switches to correct version or warns user
- Port conflicts: Script detects ports 3000/5432 in use and suggests alternatives
- Missing .env file: Script copies .env.example and prompts for required values
- Slow dependencies: Progress indicators show installation status
- CI pipeline failure: Clear error messages with troubleshooting steps
- Database connection fails: Health check endpoint returns 503 with specific error`,
};

async function main() {
  console.log('\n📝 Rewriting descriptions with clean formatting...\n');
  console.log('═══════════════════════════════════════════════════════════════\n');

  let updated = 0;

  for (const [issueId, cleanDescription] of Object.entries(CLEAN_DESCRIPTIONS)) {
    try {
      const issue = await getIssue(issueId);
      console.log(`📝 ${issue.identifier}: ${issue.title}`);
      console.log(`   Rewriting with clean formatting...`);

      const result = await updateIssue(issue.id, cleanDescription);

      if (result.success) {
        console.log(`   ✅ Updated\n`);
        updated++;
      } else {
        console.log(`   ❌ Failed\n`);
      }

      await new Promise(resolve => setTimeout(resolve, 500));

    } catch (error) {
      console.error(`❌ Error updating ${issueId}:`, error.message);
    }
  }

  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log('📊 SUMMARY\n');
  console.log('═══════════════════════════════════════════════════════════════\n');
  console.log(`✅ Updated: ${updated} stories`);
  console.log('\n💡 Descriptions now have clean, professional formatting!');
  console.log('\nNOTE: Only updated POW-17 and POW-19 as examples.');
  console.log('Check if formatting looks good, then I can update all 17 stories.\n');
}

main().catch(console.error);
