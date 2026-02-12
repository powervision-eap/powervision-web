# Sprint Goals & Definition of Done

**Project**: PowerVision Web - CMS Platform
**Date**: February 10, 2026

---

## 🎯 Sprint Goals

### Sprint 1A: Foundation & Authentication (2 weeks)

**Sprint Goal**:
> *"Establish secure foundation infrastructure and enable user authentication so that developers can build features on a stable platform and users can securely access the system."*

**What Success Looks Like:**
- ✅ Developers can set up local environment in < 30 minutes
- ✅ CI/CD pipeline deploys to Azure AKS automatically
- ✅ Users can log in with email/OTP verification
- ✅ Sessions expire after 15 minutes of inactivity
- ✅ All security headers passing compliance checks

**In Scope:**
- POW-6: Infrastructure (POW-17, 18, 19, 1)
- POW-5: Authentication (POW-20, 21, 22, 2)

**Out of Scope:**
- User management features (Sprint 1B)
- RBAC implementation (Sprint 1B)
- Reports (Sprint 1B)

---

### Sprint 1B: User Management & Access Control (2 weeks)

**Sprint Goal**:
> *"Enable administrators to manage users and permissions so that HR POCs and consultants can be onboarded and access is properly controlled."*

**What Success Looks Like:**
- ✅ Admins can invite, list, and manage users
- ✅ Role-based permissions enforced on all routes
- ✅ HR POCs see only their organization's data
- ✅ Report requirements documented and approved by SMEs

**In Scope:**
- POW-7: User Management (POW-23, 24, 3)
- POW-8: RBAC (POW-25, 26, 4)
- POW-9: Reports Planning (POW-27, 28, 16)

**Out of Scope:**
- Report implementation (Sprint 2)
- Case management (Sprint 2+)
- Scheduling features (Sprint 2+)

---

## ✅ Definition of Done (DoD)

**A user story is "Done" when ALL of the following are true:**

### Code Quality
- [ ] **Code written** and follows project standards (`CLAUDE.md`)
- [ ] **Code reviewed** and approved by at least one peer
- [ ] **All tasks** in the story are checked off
- [ ] **No console errors** or warnings in browser/terminal
- [ ] **TypeScript strict mode** passes with no errors

### Testing
- [ ] **Unit tests written** for business logic (if applicable)
- [ ] **All tests passing** (existing + new tests)
- [ ] **Manual testing completed** by developer
- [ ] **Edge cases tested** (error states, empty states, loading states)

### Acceptance Criteria
- [ ] **All acceptance criteria met** and verified
- [ ] **Demo-able** to Product Owner or stakeholders
- [ ] **Product Owner approved** (or Tech Lead for technical stories)

### Documentation
- [ ] **Code comments** added where logic is complex
- [ ] **README updated** if setup/deployment changed
- [ ] **API documentation updated** if endpoints added/changed (Swagger/Postman)

### Security & Compliance
- [ ] **No hardcoded secrets** or credentials
- [ ] **Input validation** on all user inputs
- [ ] **Authentication/authorization** implemented (if applicable)
- [ ] **Audit logging** for data changes (if applicable)
- [ ] **HIPAA/SOC 2 requirements** considered and documented

### Deployment
- [ ] **Code merged** to `main` branch (via PR)
- [ ] **Deployed to staging/UAT** environment
- [ ] **Verified in staging** (smoke test)
- [ ] **No breaking changes** to existing features
- [ ] **Database migrations** run successfully (if applicable)

### Design System Compliance (UI Stories Only)
- [ ] **Design system v2.0 followed** (rounded-xl, border-2, secondary-* colors)
- [ ] **Responsive design** works on mobile/tablet/desktop
- [ ] **Accessibility** - keyboard navigation, ARIA labels, contrast ratios
- [ ] **Hover states** on all interactive elements

---

## 🚫 NOT Done If...

- ❌ Tests are failing
- ❌ Code review has unresolved comments
- ❌ Product Owner/Tech Lead has not approved
- ❌ Breaking changes without migration plan
- ❌ Security vulnerabilities introduced
- ❌ Accessibility issues (cannot navigate with keyboard)
- ❌ Not deployed to staging/UAT
- ❌ Acceptance criteria not met

---

## 📊 Story Point Reference Guide

Use this during estimation sessions (Planning Poker):

| Points | Complexity | Duration | Example |
|--------|------------|----------|---------|
| **1** | Trivial | 1-2 hours | Update text, fix typo, change color |
| **2** | Simple | Half day | Add new form field, simple API endpoint |
| **3** | Moderate | 1 day | New CRUD page with form validation |
| **5** | Complex | 2-3 days | Authentication flow, complex business logic |
| **8** | Very Complex | 1 week | Full feature with frontend + backend + tests |
| **13** | Too Big | > 1 week | **SPLIT THE STORY** - too big for one sprint |

**Estimation Tips:**
- Consider complexity, uncertainty, and effort
- Compare to previous stories (relative sizing)
- Include time for testing, code review, deployment
- If unsure between 2 values, pick the higher one
- If story is 13+, split into smaller stories

---

## 🔄 Sprint Ceremonies

### Sprint Planning (Start of Sprint)
- **When**: First day of sprint
- **Duration**: 2-4 hours (2-week sprint)
- **Attendees**: Dev team, Product Owner, Scrum Master
- **Outcome**: Sprint goal defined, stories estimated, work committed

**Agenda:**
1. Review sprint goal (Product Owner)
2. Review top priority stories
3. Estimate stories (Planning Poker)
4. Commit to sprint scope
5. Break down stories into tasks
6. Assign stories to developers

### Daily Standup
- **When**: Every day, same time
- **Duration**: 15 minutes MAX
- **Attendees**: Dev team (Product Owner optional)

**Format (each person):**
1. What did I complete yesterday?
2. What will I work on today?
3. Any blockers?

**NOT a status report** - focus on collaboration and blockers

### Sprint Review / Demo (End of Sprint)
- **When**: Last day of sprint
- **Duration**: 1-2 hours
- **Attendees**: Dev team, Product Owner, Stakeholders
- **Outcome**: Demo completed work, gather feedback

**Agenda:**
1. Review sprint goal and what was completed
2. Demo each completed story
3. Stakeholder feedback
4. Discuss what's next (backlog)

### Sprint Retrospective (End of Sprint)
- **When**: After sprint review
- **Duration**: 1-1.5 hours
- **Attendees**: Dev team, Scrum Master (NO Product Owner)
- **Outcome**: Action items to improve next sprint

**Format:**
1. What went well? (keep doing)
2. What didn't go well? (stop doing)
3. What can we improve? (start doing)
4. Action items for next sprint (max 3)

### Backlog Refinement (Mid-Sprint)
- **When**: Mid-sprint (ongoing)
- **Duration**: 1 hour per week
- **Attendees**: Dev team, Product Owner
- **Outcome**: Next sprint's backlog is ready

**Activities:**
1. Review upcoming stories
2. Add acceptance criteria
3. Break down into tasks
4. Estimate (if ready)
5. Clarify requirements

---

## 📈 Tracking Sprint Progress

### Burndown Chart
- Track **story points remaining** vs **days left**
- Update daily after standup
- Helps identify if sprint is on track

**Ideal burndown**: Smooth diagonal line from top-left to bottom-right

**Red flags:**
- Flat line (no progress)
- Increasing line (scope creep)
- Sharp drop at end (poor task breakdown)

### Sprint Board (Kanban)
- **To Do**: Stories committed but not started
- **In Progress**: Stories being actively worked on
- **In Review**: Stories in code review or testing
- **Done**: Stories meeting DoD

**WIP Limits** (recommended):
- In Progress: 1-2 per developer
- In Review: 3-5 total

---

## 🎯 Sprint Success Criteria

**Sprint is considered successful if:**
- ✅ Sprint goal achieved
- ✅ 80%+ of committed story points completed
- ✅ All "Done" stories meet Definition of Done
- ✅ No critical bugs introduced
- ✅ Demo given to stakeholders

**Sprint is considered failed if:**
- ❌ Sprint goal not achieved
- ❌ < 60% of committed story points completed
- ❌ Critical production bugs introduced
- ❌ Team burnout or overtime required

---

## 📝 Notes

**When to update this document:**
- After each sprint retrospective (capture learnings)
- When team agrees to change DoD
- When new compliance requirements added
- When new tools/processes adopted

**Version History:**
- v1.0 (2026-02-10): Initial version for Sprint 1A/1B
