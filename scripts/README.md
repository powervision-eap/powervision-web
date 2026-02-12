# Linear Ticket Update Script

This script restructures Linear Sprint 1 tickets according to the approved plan.

## What it does

Converts the ticket structure from task-based to user story format:
- **5 Parents** → Epic-level summaries (remove task checklists)
- **17 Children** → User stories with 5-8 tasks each
- **Total**: 17 user stories, ~104 tasks

## Prerequisites

```bash
# Ensure you're in the project root
cd /Users/michaelpaulquimson/Documents/sandbox/powervision/powervision-web

# Node.js 24.11.1 (from .nvmrc)
nvm use
```

## Usage

### Phase 1: POW-6 Sample (Infrastructure Epic)

Updates POW-6 and its 4 subtasks as a sample for review:

```bash
node scripts/update-linear-tickets.js --phase=1
```

**Updated tickets:**
- POW-6: Infrastructure (parent → epic)
- POW-17: Developer Environment & CI/CD Pipeline Setup
- POW-18: Database Schema, Migrations & Audit Infrastructure
- POW-19: Docker, AKS Deployment & Health Monitoring
- POW-1: Security Headers & CSP Configuration (repurposed)

**Next step:** Review the updated tickets in Linear. If approved, proceed to Phase 2.

### Phase 2: Remaining Epics

Updates all remaining epics and subtasks:

```bash
node scripts/update-linear-tickets.js --phase=2
```

**Updated tickets:**
- POW-5: Authentication (epic) + 4 subtasks
- POW-7: User Management (epic) + 3 subtasks
- POW-8: RBAC (epic) + 3 subtasks
- POW-9: Reports Planning (epic) + 3 subtasks

## What gets updated

For each ticket, the script updates:
- **Title**: Concise user story or epic title
- **Description**:
  - Epic format: Scope, success metrics, subtask list
  - User story format: Acceptance criteria, task checklist
- **Parent relationship**: Sets parent for repurposed tickets (POW-1, POW-2, POW-3, POW-4, POW-16)

## Rate Limiting

The script includes 500ms delays between API calls to respect Linear's rate limits.

## Error Handling

If a ticket update fails:
- Error message will be displayed
- Script continues with remaining tickets
- You can manually fix failed tickets in Linear

## Verification

After running the script:
1. Open Linear and navigate to Sprint 1
2. Check that parents show as epics (high-level summaries)
3. Verify subtasks contain task checklists (- [ ] format)
4. Confirm parent-child relationships are correct

## Manual Adjustments

After the automated updates, SMEs should:
- Review and refine acceptance criteria
- Add business context and requirements
- Adjust task estimates if needed
- Update status/priority as appropriate

## Rollback

If you need to revert changes:
1. Use Linear's issue history to view previous versions
2. Manually restore previous title/description
3. Or contact Linear support for bulk rollback

## Documentation

Full restructure plan: `/docs/linear-sprint-1-restructure.md`
