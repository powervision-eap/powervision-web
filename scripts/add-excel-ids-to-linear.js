#!/usr/bin/env node
/**
 * Add Excel Story IDs to Linear Sprint 1 tickets
 * Add "SME" label to business requirement tickets
 */

import { LinearClient } from '@linear/sdk';

const LINEAR_API_KEY = process.env.LINEAR_API_KEY || 'lin_api_9XhEZSe4fsKd8X5F1FfjkTuOtgFAIQhXgQc284r4';
const client = new LinearClient({ apiKey: LINEAR_API_KEY });

// Mapping: Linear ticket ID → Excel story IDs
const EXCEL_STORY_MAPPING = {
  'POW-20': {
    title: 'Login & OTP Verification Flow',
    excelStories: [
      'PV-LOG-001-001: Login Display',
      'PV-LOG-001-002: Username & Password Validation',
      'PV-LOG-001-003: Valid Login Process',
      'PV-LOG-001-004: Invalid Login Handling',
      'PV-LOG-001-005: MFA/OTP Verification',
    ],
    needsSME: true,
    labels: ['user-story', 'SME', 'authentication'],
  },
  'POW-21': {
    title: 'Password Reset & Recovery Flow',
    excelStories: [
      'PV-FPW-001-001: Forgot Password Flow',
      'PV-FTL-001-001: Forced Password Change (First-time Login)',
    ],
    needsSME: true,
    labels: ['user-story', 'SME', 'authentication'],
  },
  'POW-22': {
    title: 'Session Management & Route Protection',
    excelStories: [
      'PV-OUT-001-001: Logout Process',
      'PV-LOG-001-007: Session Timeout Management',
    ],
    needsSME: false,
    labels: ['user-story', 'authentication'],
  },
  'POW-2': {
    title: 'Auth Audit Logging & Brute-Force Protection',
    excelStories: [
      'PV-LOG-001-006: Account Lockout Policy',
    ],
    needsSME: true,
    labels: ['user-story', 'SME', 'authentication', 'security'],
  },
  'POW-23': {
    title: 'User Listing & Search',
    excelStories: [
      'PV-USR-001-001: User List View',
    ],
    needsSME: true,
    labels: ['user-story', 'SME', 'user-management'],
  },
  'POW-24': {
    title: 'User Invitation & Onboarding',
    excelStories: [
      'PV-USR-001-002: Add New User',
    ],
    needsSME: true,
    labels: ['user-story', 'SME', 'user-management'],
  },
  'POW-25': {
    title: 'Server-Side Role Enforcement & Permission Matrix',
    excelStories: [
      'PV-USR-001-003: RBAC Configuration',
    ],
    needsSME: true,
    labels: ['user-story', 'SME', 'rbac', 'security'],
  },
  // Infrastructure tickets - NO Excel stories, NO SME label
  'POW-1': {
    title: 'Security Headers & CSP Configuration',
    excelStories: [],
    needsSME: false,
    labels: ['infrastructure', 'security'],
  },
  'POW-17': {
    title: 'Developer Environment & CI/CD Pipeline Setup',
    excelStories: [],
    needsSME: false,
    labels: ['infrastructure', 'devops'],
  },
  'POW-18': {
    title: 'Database Schema, Migrations & Audit Infrastructure',
    excelStories: [],
    needsSME: false,
    labels: ['infrastructure', 'database'],
  },
  'POW-19': {
    title: 'Docker, AKS Deployment & Health Monitoring',
    excelStories: [],
    needsSME: false,
    labels: ['infrastructure', 'devops', 'deployment'],
  },
  // Other tickets without Excel mapping
  'POW-3': {
    title: 'User Profile Editing & Deactivation',
    excelStories: [],
    needsSME: true,
    labels: ['user-story', 'SME', 'user-management'],
  },
  'POW-4': {
    title: 'Role-Based Data Scoping',
    excelStories: [],
    needsSME: false,
    labels: ['user-story', 'rbac'],
  },
  'POW-26': {
    title: 'Client-Side Role Guards & Adaptive Navigation',
    excelStories: [],
    needsSME: false,
    labels: ['user-story', 'rbac', 'frontend'],
  },
};

async function getOrCreateLabel(name, description, color) {
  // Get all labels
  const labels = await client.issueLabels();
  const existingLabel = labels.nodes.find(label => label.name === name);

  if (existingLabel) {
    console.log(`✅ Found existing label: ${name}`);
    return existingLabel.id;
  }

  // Create label if it doesn't exist
  console.log(`Creating new label: ${name}...`);
  const newLabel = await client.createIssueLabel({
    name,
    description,
    color,
  });

  console.log(`✅ Created label: ${name}`);
  return newLabel.issueLabel.id;
}

async function getOrCreateLabels() {
  console.log('📋 Getting or creating labels...\n');

  const labelDefinitions = {
    'SME': { description: 'Requires Subject Matter Expert input', color: '#F59E0B' },
    'user-story': { description: 'Business requirement user story', color: '#3B82F6' },
    'infrastructure': { description: 'Infrastructure and DevOps work', color: '#6B7280' },
    'authentication': { description: 'Authentication and login features', color: '#8B5CF6' },
    'user-management': { description: 'User management features', color: '#10B981' },
    'rbac': { description: 'Role-based access control', color: '#EF4444' },
    'security': { description: 'Security features', color: '#DC2626' },
    'devops': { description: 'DevOps and CI/CD', color: '#6B7280' },
    'database': { description: 'Database work', color: '#14B8A6' },
    'deployment': { description: 'Deployment and hosting', color: '#F97316' },
    'frontend': { description: 'Frontend UI work', color: '#06B6D4' },
  };

  const labelIds = {};

  for (const [name, { description, color }] of Object.entries(labelDefinitions)) {
    labelIds[name] = await getOrCreateLabel(name, description, color);
  }

  console.log();
  return labelIds;
}

async function getForPlanningState() {
  console.log('📋 Getting "For Planning" workflow state...\n');

  const workflowStates = await client.workflowStates();
  const forPlanningState = workflowStates.nodes.find(state =>
    state.name === 'For Planning' || state.name === 'Backlog'
  );

  if (!forPlanningState) {
    console.log('⚠️  Could not find "For Planning" state, will skip status update');
    return null;
  }

  console.log(`✅ Found state: ${forPlanningState.name} (${forPlanningState.id})\n`);
  return forPlanningState.id;
}

async function findIssueByIdentifier(identifier) {
  const issues = await client.issues({
    filter: {
      number: { eq: parseInt(identifier.replace('POW-', '')) }
    }
  });

  return issues.nodes[0];
}

async function updateTicket(identifier, mapping, labelIds, forPlanningStateId) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`Processing: ${identifier} - ${mapping.title}`);
  console.log('='.repeat(80));

  // Find the issue
  const issue = await findIssueByIdentifier(identifier);

  if (!issue) {
    console.log(`❌ Issue ${identifier} not found`);
    return;
  }

  console.log(`✅ Found issue: ${issue.id}`);

  // Build updated description
  let updatedDescription = issue.description || '';

  // Add Excel story IDs section if there are Excel stories
  if (mapping.excelStories.length > 0) {
    const excelSection = `\n\n---\n\n## 📋 Excel Story IDs Covered\n\n${mapping.excelStories.map(story => `- ${story}`).join('\n')}\n\n*Source: PowerVision Requirements Backlog v2.0 - Sprint Backlog 2 tab*`;

    // Check if Excel section already exists
    if (!updatedDescription.includes('## 📋 Excel Story IDs Covered')) {
      updatedDescription += excelSection;
      console.log(`✅ Adding Excel story IDs section (${mapping.excelStories.length} stories)`);
    } else {
      console.log(`⚠️  Excel story IDs section already exists, skipping`);
    }
  } else {
    console.log('ℹ️  No Excel stories to add (infrastructure ticket)');
  }

  // Update the issue description
  if (updatedDescription !== issue.description) {
    await client.updateIssue(issue.id, {
      description: updatedDescription,
    });
    console.log('✅ Updated description');
  }

  // Add labels
  if (mapping.labels && mapping.labels.length > 0) {
    const currentLabels = await issue.labels();
    const currentLabelIds = currentLabels.nodes.map(l => l.id);

    const desiredLabelIds = mapping.labels
      .map(name => labelIds[name])
      .filter(id => id);

    const labelsToAdd = desiredLabelIds.filter(id => !currentLabelIds.includes(id));

    if (labelsToAdd.length > 0) {
      // Update issue with new labels (append to existing)
      const allLabelIds = [...currentLabelIds, ...labelsToAdd];

      await client.updateIssue(issue.id, {
        labelIds: allLabelIds,
      });

      const addedLabelNames = labelsToAdd.map(id =>
        mapping.labels.find(name => labelIds[name] === id)
      );
      console.log(`✅ Added labels: ${addedLabelNames.join(', ')}`);
    } else {
      console.log(`⚠️  All labels already exist`);
    }
  }

  // Set status to "For Planning" if it has Excel stories
  if (mapping.excelStories.length > 0 && forPlanningStateId) {
    const currentState = await issue.state;
    if (currentState && currentState.name !== 'For Planning' && currentState.name !== 'Done') {
      await client.updateIssue(issue.id, {
        stateId: forPlanningStateId,
      });
      console.log(`✅ Set status to "For Planning"`);
    } else if (currentState && currentState.name === 'Done') {
      console.log(`⚠️  Status is "Done", not changing`);
    } else {
      console.log(`✅ Already in "For Planning"`);
    }
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║     Add Excel Story IDs to Linear Sprint 1 Tickets           ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  try {
    // Get or create all labels
    const labelIds = await getOrCreateLabels();

    // Get "For Planning" state
    const forPlanningStateId = await getForPlanningState();

    // Process each ticket
    const identifiers = Object.keys(EXCEL_STORY_MAPPING);
    console.log(`📝 Processing ${identifiers.length} Linear tickets...\n`);

    for (const identifier of identifiers) {
      const mapping = EXCEL_STORY_MAPPING[identifier];
      await updateTicket(identifier, mapping, labelIds, forPlanningStateId);
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ COMPLETE!');
    console.log('='.repeat(80));
    console.log('\nSummary:');
    console.log(`- Total tickets processed: ${identifiers.length}`);
    console.log(`- Tickets with Excel IDs: ${identifiers.filter(id => EXCEL_STORY_MAPPING[id].excelStories.length > 0).length}`);
    console.log(`- Tickets with SME label: ${identifiers.filter(id => EXCEL_STORY_MAPPING[id].needsSME).length}`);
    console.log(`- Infrastructure tickets: ${identifiers.filter(id => EXCEL_STORY_MAPPING[id].excelStories.length === 0).length}`);
    console.log(`- User story tickets: ${identifiers.filter(id => EXCEL_STORY_MAPPING[id].labels && EXCEL_STORY_MAPPING[id].labels.includes('user-story')).length}`);

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
