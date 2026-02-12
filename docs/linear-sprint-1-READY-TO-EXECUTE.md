# Linear Sprint 1 Restructure - READY TO EXECUTE

**Status**: ✅ API Tested & Ready
**Date**: February 9, 2026

---

## Current State (Verified via API)

### Parent Issues (5) - Will become Epics
- ✅ POW-6: Project Setup - Infrastructure & Database (4 children)
- ✅ POW-5: Authentication Core - Login, OTP, Password Reset (3 children)
- ✅ POW-7: User Management - CRUD & User Listing (2 children)
- ✅ POW-8: RBAC - Role-Based Access Control Implementation (2 children)
- ✅ POW-9: Reports Planning - Requirements & Design (2 children)

### Existing Subtasks (12) - Will get user story format
- ✅ POW-17: Azure Infrastructure Provisioning → Developer Environment & CI/CD Pipeline Setup
- ✅ POW-18: Database Schema & Migrations (title stays similar)
- ✅ POW-19: Docker & CI/CD Setup → Docker, AKS Deployment & Health Monitoring
- ✅ POW-20: Auth Backend - API & Security → Login & OTP Verification Flow
- ✅ POW-21: Auth Frontend - UI Screens → Password Reset & Recovery Flow
- ✅ POW-22: OTP Integration - Azure Communication Services → Session Management & Route Protection
- ✅ POW-23: User Management Backend - API → User Listing & Search
- ✅ POW-24: User Management Frontend - UI → User Invitation & Onboarding
- ✅ POW-25: RBAC Backend - Permissions & Middleware → Server-Side Role Enforcement & Permission Matrix
- ✅ POW-26: RBAC Frontend - Route Protection & UI → Client-Side Role Guards & Adaptive Navigation
- ✅ POW-27: Reports Requirements & Data Models → Report Types, Calculations & Data Model Design
- ✅ POW-28: Reports API & UI Planning → Report UI Design & Scheduled Delivery Specs

### Canceled Issues (4) - Will be repurposed
- ✅ POW-1: Get familiar with Linear → Security Headers & CSP Configuration (→ POW-6)
- ✅ POW-2: Set up your teams → Auth Audit Logging & Brute-Force Protection (→ POW-5)
- ✅ POW-3: Connect your tools → User Profile Editing & Deactivation (→ POW-7)
- ✅ POW-4: Import your data → Role-Based Data Scoping (→ POW-8)

### Special Case
- ⚠️ POW-16: Currently child of POW-6 → Will move to POW-9 (HR POC Portal Report Scoping)

---

## Changes Summary

### What will change:
1. **5 parents** → Epic descriptions (high-level summaries, no task checklists)
2. **17 subtasks** → User story format with:
   - Acceptance criteria
   - Task checklists (5-8 tasks each, ~104 total)
   - Clear parent relationships

### What stays the same:
- Issue identifiers (POW-1 through POW-28)
- Parent-child relationships (except POW-16 moves from POW-6 to POW-9)
- Status/state (For Planning, Backlog, Canceled)
- Labels and priorities (not modified by script)

---

## Execution Plan

### Phase 1: POW-6 Sample (For Review)

**Command**:
```bash
node scripts/update-linear-tickets.js --phase=1
```

**Updates 5 tickets**:
1. POW-6 → Epic format
2. POW-17 → User story format (6 tasks)
3. POW-18 → User story format (7 tasks)
4. POW-19 → User story format (6 tasks)
5. POW-1 → Repurpose & move to POW-6 (6 tasks)

**Expected time**: ~5 seconds (500ms between calls)

**After Phase 1**:
- ✋ STOP and review in Linear
- Check POW-6 looks like an epic
- Verify subtasks have task checklists
- Confirm POW-1 is now under POW-6
- **If approved, proceed to Phase 2**

---

### Phase 2: Remaining Epics

**Command**:
```bash
node scripts/update-linear-tickets.js --phase=2
```

**Updates 17 tickets**:

#### POW-5: Authentication (1 parent + 4 subtasks)
- POW-5 → Epic
- POW-20, POW-21, POW-22 → User stories
- POW-2 → Repurpose & move to POW-5

#### POW-7: User Management (1 parent + 3 subtasks)
- POW-7 → Epic
- POW-23, POW-24 → User stories
- POW-3 → Repurpose & move to POW-7

#### POW-8: RBAC (1 parent + 3 subtasks)
- POW-8 → Epic
- POW-25, POW-26 → User stories
- POW-4 → Repurpose & move to POW-8

#### POW-9: Reports (1 parent + 3 subtasks)
- POW-9 → Epic
- POW-27, POW-28 → User stories
- POW-16 → Move from POW-6 to POW-9, update description

**Expected time**: ~15 seconds (500ms between calls)

---

## Safety Features

✅ **Read-Only Test Available**: Run `node scripts/test-linear-api.js` first
✅ **Rate Limited**: 500ms delay between API calls
✅ **Error Handling**: Script continues if one update fails
✅ **Phase Approach**: Review Phase 1 before Phase 2
✅ **No Deletions**: Only updates title & description
✅ **Reversible**: Linear keeps issue history

---

## Pre-Flight Checklist

Before running Phase 1:

- [ ] Reviewed current state in Linear
- [ ] Confirmed API test passed: `node scripts/test-linear-api.js`
- [ ] Backed up important issue descriptions (or confirmed Linear history is available)
- [ ] Ready to review Phase 1 results before Phase 2
- [ ] Have Linear workspace open to review changes in real-time

---

## Commands Reference

```bash
# 1. Test API connection
node scripts/test-linear-api.js

# 2. Query current state (optional)
node scripts/query-current-state.js

# 3. Execute Phase 1 (POW-6 sample)
node scripts/update-linear-tickets.js --phase=1

# 4. Review in Linear, then execute Phase 2
node scripts/update-linear-tickets.js --phase=2
```

---

## After Execution

### Manual Steps Required:
1. **Review all updated tickets** in Linear
2. **Add business context** (SMEs fill in details)
3. **Update labels** if needed (infrastructure, security, etc.)
4. **Adjust estimates** based on task breakdowns
5. **Update status** where appropriate (Backlog → Todo, etc.)

### Expected Outcome:
- 5 epic-level parents with clear scope
- 17 user stories with acceptance criteria
- ~104 tasks ready for development
- Proper parent-child hierarchy

---

## Rollback Plan

If something goes wrong:
1. Linear keeps full issue history
2. Click "Show history" on any issue
3. Revert to previous version manually
4. Or contact Linear support for bulk rollback

---

## Next Steps

**You are ready to execute!**

```bash
# Start with Phase 1
node scripts/update-linear-tickets.js --phase=1
```

Then review POW-6 and decide whether to proceed with Phase 2.
