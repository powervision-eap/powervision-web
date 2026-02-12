# Linear Settings & Configuration

**Team**: PowerVision (POW)
**Project**: Phase 1 - CMS & Mobile App Development
**Updated**: February 9, 2026

---

## Overview

This document defines the Linear workspace configuration for the PowerVision project. All team members and AI assistants should follow these conventions.

---

## Label System (Industry Best Practice)

### Philosophy
- **Keep it simple**: 2-4 labels per ticket maximum
- **High-level only**: Labels are categories, not micro-tags
- **Consistent naming**: lowercase with hyphens (except preserved legacy labels)

### Approved Labels (12 core labels)

#### Type Labels
- `epic` - Parent issues that contain user stories

#### Domain Labels (Area of Work)
- `infrastructure` - Infrastructure, DevOps, deployment, CI/CD, database
- `authentication` - Login, auth, sessions, security
- `user-management` - User CRUD, invitations, profiles
- `rbac` - Role-based access control, permissions
- `reports` - Reporting, analytics, data visualization

#### Tech Stack Labels
- `backend` - Backend/API work (Node.js, database)
- `frontend` - Frontend/UI work (React, Next.js)
- `fullstack` - Both frontend and backend

#### Special Category Labels
- `security` - Security-critical features
- `compliance` - Compliance requirements (SOC 2, HIPAA, GDPR)
- `planning` - Planning/design work (no code yet)

### Legacy Labels (Preserved)
- `Sprint 1` - Sprint identifier (to be replaced by Cycles)
- `Infrastructure`, `Frontend`, `Backend`, `Reports` - Capitalized versions (kept for backwards compatibility)

---

## Label Usage Guide

### Epic Labeling
**Format**: `epic` + domain + optional special

**Examples**:
- POW-6: `epic`, `infrastructure`
- POW-5: `epic`, `authentication`, `security`
- POW-9: `epic`, `reports`, `planning`

### User Story Labeling
**Format**: domain + tech stack + optional special

**Examples**:
- POW-20 (Login): `authentication`, `backend`
- POW-23 (User Listing): `user-management`, `fullstack`
- POW-1 (Security Headers): `infrastructure`, `security`, `compliance`

### DO NOT Create Labels For:
- ❌ Specific features (login, otp, password-reset)
- ❌ Technologies (docker, kubernetes, redis)
- ❌ Micro-categories (crud, search, onboarding)
- ❌ Status indicators (use Status field instead)
- ❌ Priority levels (use Priority field instead)

---

## Status/Workflow States

### Standard Workflow
```
Backlog → Todo → In Progress → In UAT → UAT Approved → Done
```

### State Definitions
- **Backlog**: Approved, not yet ready to start
- **For Planning**: Epics in planning phase
- **Todo**: Ready to start in current sprint
- **In Progress**: Actively being worked on
- **In UAT**: Ready for user acceptance testing
- **UAT Approved**: Passed UAT, ready for production
- **Done**: Completed and deployed
- **Canceled**: Not doing this work
- **Duplicate**: Duplicate of another issue

### Usage
- **Epics**: Keep in "For Planning" until all child stories start
- **User Stories**: Move from Backlog → Todo when sprint starts
- **Never use**: Canceled for active work (use for cleanup only)

---

## Priority Levels

Linear's priority field (1-4):
- **1 - Urgent**: Blockers, production issues, critical path
- **2 - High**: Important for current sprint
- **3 - Medium**: Nice to have in current sprint
- **4 - Low**: Backlog items, future consideration

### Sprint 1 Priority Assignments
- Infrastructure stories (POW-17, 18, 19, 20, 21, 22): **Priority 1** (blockers)
- User management stories (POW-23, 24, 3): **Priority 2** (high)
- RBAC stories (POW-25, 26, 4): **Priority 2** (high)
- Reports planning (POW-27, 28, 16): **Priority 3** (medium)

---

## Parent-Child Relationships

### Current Epic Structure (Sprint 1)

**POW-6: Infrastructure (4 children)**
- POW-17: Developer Environment & CI/CD Pipeline Setup
- POW-18: Database Schema, Migrations & Audit Infrastructure
- POW-19: Docker, AKS Deployment & Health Monitoring
- POW-1: Security Headers & CSP Configuration

**POW-5: Authentication (4 children)**
- POW-20: Login & OTP Verification Flow
- POW-21: Password Reset & Recovery Flow
- POW-22: Session Management & Route Protection
- POW-2: Auth Audit Logging & Brute-Force Protection

**POW-7: User Management (3 children)**
- POW-23: User Listing & Search
- POW-24: User Invitation & Onboarding
- POW-3: User Profile Editing & Deactivation

**POW-8: RBAC (3 children)**
- POW-25: Server-Side Role Enforcement & Permission Matrix
- POW-26: Client-Side Role Guards & Adaptive Navigation
- POW-4: Role-Based Data Scoping

**POW-9: Reports Planning (3 children)**
- POW-27: Report Types, Calculations & Data Model Design
- POW-28: Report UI Design & Scheduled Delivery Specs
- POW-16: HR POC Portal Report Scoping

### Rules
- ✅ User stories MUST have a parent epic
- ✅ Epics should have 3-5 child stories (not too many)
- ❌ No nested epics (max 2 levels: epic → story)
- ❌ No orphan stories (all stories must have parent)

---

## Issue Formatting Standards

### Epic Format
```markdown
[High-level description of the epic scope]

**Scope**:
- Bullet point 1
- Bullet point 2
- Bullet point 3

**Success Metrics**:
- Metric 1
- Metric 2
- Metric 3

**Subtasks**: POW-X, POW-Y, POW-Z
```

**❌ Epics should NOT have**:
- Task checklists (- [ ])
- Implementation details
- Acceptance criteria

### User Story Format
```markdown
[Concise description of what needs to be built]

**Acceptance Criteria**:
- Criterion 1
- Criterion 2
- Criterion 3

**Tasks**:
- [ ] Task 1
- [ ] Task 2
- [ ] Task 3
- [ ] Task 4
- [ ] Task 5
```

**✅ User stories should have**:
- 5-8 tasks (checkbox format)
- Clear acceptance criteria
- Implementation details

---

## Projects

### Current Projects
- **Phase 1 - CMS & Mobile App Development**: Main project for Sprint 1-3

### Project Usage
- All active work should be in a project
- Projects group related epics/stories
- Use for portfolio/roadmap views

---

## Cycles (Sprints)

### Naming Convention
- Sprint 1, Sprint 2, Sprint 3, etc.
- 2-week sprints (standard)

### Cycle Assignment
- Assign stories to cycle at sprint planning
- Move unfinished stories to next cycle
- Epics typically span multiple cycles

---

## Estimates

### Story Point Scale (Fibonacci)
- **1 point**: < 2 hours (trivial)
- **2 points**: 2-4 hours (simple)
- **3 points**: 4-8 hours (half day)
- **5 points**: 1-2 days (moderate)
- **8 points**: 3-5 days (complex)
- **13 points**: 1 week+ (very complex, consider splitting)

### Guidelines
- Estimate user stories, not epics
- Base estimates on complexity, not time
- Re-estimate if scope changes

---

## Team Members & Assignment

### Roles
- **Developers**: Assigned to user stories
- **Tech Lead**: Reviews architecture
- **Product Owner**: Manages backlog
- **QA**: Handles UAT

### Assignment Rules
- Assign during sprint planning
- One primary assignee per story
- Can add subscribers for FYI

---

## API Access

### Team Information
- **Team ID**: `0f95c629-c3d3-4f0b-a816-047f87221e02`
- **Team Key**: `POW`
- **API Key**: Stored in environment (not in code)

### Available Scripts
Located in `/scripts`:
- `audit-linear-tickets.js` - Full ticket audit
- `audit-status-labels.js` - Status & label check
- `cleanup-labels.js` - Simplify labels
- `add-labels.js` - Add labels to tickets
- `update-linear-tickets.js` - Bulk ticket updates

---

## Best Practices

### DO ✅
- Keep labels high-level (2-4 per ticket)
- Use task checklists in user stories
- Link related issues
- Add acceptance criteria
- Update status regularly
- Comment on blockers

### DON'T ❌
- Create labels for every feature
- Use labels for status/priority (use fields)
- Create orphan stories (no parent)
- Skip acceptance criteria
- Leave tickets unassigned during sprint
- Forget to update status

---

## Maintenance

### Regular Cleanup (Monthly)
- [ ] Archive completed cycles
- [ ] Remove unused labels
- [ ] Close stale issues
- [ ] Update project milestones

### Label Audit (Quarterly)
- [ ] Review label usage
- [ ] Remove redundant labels
- [ ] Consolidate similar labels
- [ ] Update documentation

---

## Quick Reference

### Common Filters
```
# Show all sprint 1 work
label: "Sprint 1"

# Show backend work
label: backend

# Show security-critical items
label: security

# Show unassigned high priority
assignee: null priority: high

# Show epics
label: epic
```

### Keyboard Shortcuts
- `c` - Create new issue
- `cmd+k` - Quick search
- `l` - Add labels
- `a` - Assign
- `s` - Change status
- `p` - Set priority

---

## Change Log

**2026-02-09**:
- ✅ Restructured Sprint 1 tickets (5 epics, 17 stories, 104 tasks)
- ✅ Cleaned up labels (removed 30+ micro-labels)
- ✅ Standardized to 12 core labels
- ✅ Set parent-child relationships
- ✅ Documented all Linear settings

---

**For questions or updates to this document, contact the Tech Lead or update via PR.**
