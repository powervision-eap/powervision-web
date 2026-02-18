# PowerVision EAP — Client Design Approval Guide

**Purpose:** How to properly present the UI/UX design for client sign-off  
**Last Updated:** February 18, 2026  
**Status:** Internal Process Reference

---

## 🚨 Why This Matters

A client will **not** approve a design from:
- A markdown file with color hex codes
- An HTML page of component swatches
- A PDF of code-generated mockups

A client **will** approve a design from:
- **Pixel-perfect screen mockups** they can visually review
- **An interactive prototype** they can click through
- **A presentation** that explains the design rationale tied to their brand

---

## The Standard 5-Phase Approval Process

### Phase 1: Style Tiles / Moodboard (1–2 days)

**What:** 2–3 visual directions showing how the brand translates to web UI.

**Deliverable:** 1-page per direction showing:
- Color application on UI elements
- Typography hierarchy applied to real content
- Button/card/input styling
- Overall visual mood (clean/warm/bold)

**Client Action:** Pick a direction. This avoids redesign later.

**Tool:** Figma, Canva, or even well-designed PowerPoint slides

---

### Phase 2: Wireframes (2–3 days)

**What:** Grayscale layouts of every key screen.

**Screens to wireframe:**
1. Login / Authentication
2. Dashboard (main hub)
3. Case List (table view)
4. Case Detail (single case view)
5. New Case Form
6. Hotline / Call Log
7. Scheduling / Calendar
8. Reports Overview
9. Settings / Profile
10. Mobile views (responsive)

**Deliverable:** Low-fidelity wireframes (no color, no brand) showing:
- Information hierarchy
- Navigation structure
- Content placement
- Responsive behavior

**Client Action:** Approve layout and IA before visual design begins.

**Tool:** Figma, Whimsical, Balsamiq, or even pen-and-paper

---

### Phase 3: High-Fidelity Mockups (5–8 days) ⭐ KEY APPROVAL GATE

**What:** Final visual designs at pixel-level quality with brand applied.

**Deliverable per screen:**
- Desktop view (1440px or 1280px wide)
- Tablet view (768px)  
- Mobile view (375px)
- Annotated with spacing, font sizes, colors

**Must include:**
- ✅ Brand colors applied (Green, Ivory, Bronze, Ranger, Forest)
- ✅ Brand fonts rendering (Philosopher headlines, Roboto body)
- ✅ Real content (not Lorem Ipsum — use actual EAP terminology)
- ✅ All states shown (default, hover, error, empty, loading)
- ✅ Light background AND dark section examples
- ✅ Logo placement per brand guidelines

**Presentation format:**
- Figma file shared with view access
- OR exported as high-res PNG/PDF deck
- Present in a **meeting** — walk the client through each screen
- Explain WHY each design decision connects to the brand

**Client Action:** Mark up feedback → iterate → final approval signature.

**Tool:** Figma (industry standard), Sketch, Adobe XD

---

### Phase 4: Interactive Prototype (1–2 days)

**What:** Clickable prototype simulating the real app flow.

**Key flows to prototype:**
1. Login → Dashboard
2. Dashboard → Case List → Case Detail
3. New Call → Create Case → Assign Provider
4. Dashboard → Reports

**Deliverable:** Figma prototype link (shareable, no login needed)

**Client Action:** Click through, provide feedback on flow/feel.

**Tool:** Figma Prototyping, InVision, Principle

---

### Phase 5: Design System Handoff (parallel with dev)

**What:** Component library + design tokens for developers.

**Deliverable:**
- Figma component library (or our DESIGN_SYSTEM.md + tokens)
- Tailwind config aligned with approved designs
- Component specs (the docs we already created)

**Client Action:** No approval needed — this is dev-facing.

---

## What We Have vs. What We Need

### ✅ Already Done (Dev-Ready)
- `DESIGN_SYSTEM.md` — Full design token reference (v3.1, 17 sections)
- `DESIGN_SYSTEM.pdf` — Printable version (24 pages)
- `PowerVision_UI_Samples.html` — Visual component + mockup reference
- `PowerVision_UI_Samples.pdf` — Printable version
- `/ui-kit` — **Live UI Kit page with 35 component previews** (public route, no auth)
- `design-system.ts` — TypeScript design tokens
- `tailwind.config.ts` — Tailwind theme configuration
- `globals.css` — Component utility classes + global cursor-pointer rule
- UI component library (`/src/components/ui/` — 20 component files)

### ❌ Missing for Client Approval
| Item | Priority | Effort | Tool |
|------|----------|--------|------|
| **Figma high-fidelity mockups** (all screens) | 🔴 Critical | 5–8 days | Figma |
| **Interactive prototype** (click-through) | 🔴 Critical | 1–2 days | Figma |
| **Client presentation deck** (design rationale) | 🟡 Important | 1 day | Slides/Figma |
| Style tiles / moodboard | 🟢 Optional (if client trusts direction) | 0.5 day | Figma |
| Wireframes | 🟢 Optional (screens already built in code) | 1–2 days | Figma |

---

## Pragmatic Options (Without a Dedicated Designer)

### Option A: Hire a UI/UX Designer (Recommended)
- Engage a contract designer for 2–3 weeks
- They create Figma mockups from our design system
- They present to client for approval
- Cost: ~$2,000–5,000 depending on scope

### Option B: Use the Running App as the "Mockup"
- Since the Next.js app already has components built:
  1. Apply the brand-aligned tokens (update colors/fonts per DESIGN_SYSTEM.md)
  2. Deploy to staging environment
  3. Walk client through the live staging site
  4. Capture screenshots → annotate in slides
  5. Present as "proposed UI direction"
- **Pros:** Real, interactive, already built
- **Cons:** Less polished than Figma, harder to show multiple options

### Option C: Use AI Design Tools (Fast but Lower Quality)
- Use tools like Galileo AI, Uizard, or v0.dev to generate screens
- Feed in our brand colors + typography
- Export and refine in Figma
- Present to client
- **Pros:** Fast (1–2 days)
- **Cons:** May need significant refinement

### Option D: Enhanced HTML Mockups (What We Have, Improved)
- Our HTML samples are already close
- Add more screens: Case List, Scheduling, Reports
- Add responsive (mobile) versions
- Convert to a polished presentation deck
- **Pros:** No new tools needed
- **Cons:** Not industry standard, but may satisfy pragmatic clients

---

## Recommended Presentation Structure (For the Client Meeting)

### Slide Deck Outline (20–30 slides)

1. **Cover** — PowerVision EAP: Proposed UI Design
2. **Agenda** — What we'll cover today
3. **Design Principles** — How we translated the brand to digital
4. **Brand-to-Digital** — Side-by-side of Brand Kit → App UI
5. **Color Application** — How brand colors map to UI elements
6. **Typography** — Philosopher + Roboto in action on real screens
7–16. **Screen Mockups** (1 slide per screen):
   - Login
   - Dashboard
   - Case List
   - Case Detail
   - New Case Form
   - Hotline / Call Log
   - Scheduling
   - Reports
   - Settings
   - Mobile view
17. **Component Library** — 35 components (live demo at `/ui-kit`)
18. **Responsive Design** — Desktop → Tablet → Mobile
19. **Accessibility** — WCAG compliance, contrast ratios
20. **Next Steps** — Feedback process, timeline, approval

### During the Presentation:
- ✅ Walk through each screen, explain brand connection
- ✅ Show real EAP terminology in the mockups
- ✅ Demonstrate the interactive prototype
- ✅ Ask specific questions: "Does this feel aligned with PowerVision's brand?"
- ✅ Document feedback in real-time
- ❌ Don't just email the PDF and ask "Is this okay?"

---

## Client Approval Checklist

Before requesting formal sign-off, ensure:

- [ ] All key screens are designed (10+ screens)
- [ ] Desktop + Mobile versions shown
- [ ] Brand colors used correctly per Brand Kit
- [ ] Philosopher + Roboto typography applied
- [ ] Logo placed per brand guidelines
- [ ] Real EAP content (not placeholder text)
- [ ] Interactive prototype available
- [ ] Presentation walkthrough completed
- [ ] Client feedback incorporated (at least 1 revision round)
- [ ] Design rationale document attached
- [ ] Accessibility compliance noted

### Sign-Off Template:
```
I, [Client Name], approve the proposed UI/UX design for the 
PowerVision EAP web application as presented on [Date].

☐ Colors and typography are aligned with PowerVision brand
☐ Screen layouts and navigation are approved  
☐ Component styling is approved
☐ Responsive design approach is approved

Signature: _______________
Date: _______________
```

---

## Summary

| Approach | Client Confidence | Effort | Industry Standard? |
|----------|-------------------|--------|--------------------|
| Send markdown + PDF docs | ⭐ Low | Done | ❌ No |
| HTML mockups (current) | ⭐⭐ Medium-Low | Done | ❌ No |
| **Live UI Kit (`/ui-kit`) + staging app** | ⭐⭐⭐⭐ High | Done | ⚠️ Effective |
| Annotated staging screenshots | ⭐⭐⭐ Medium | 2–3 days | ⚠️ Acceptable |
| **Figma mockups + prototype** | ⭐⭐⭐⭐⭐ Highest | 5–10 days | ✅ Yes |
| Full UX process (research → wireframes → hi-fi → prototype) | ⭐⭐⭐⭐⭐ Highest | 3–4 weeks | ✅ Gold standard |

**Bottom line:** The documents we've created are excellent *developer handoff* materials. The live `/ui-kit` page (35 components, brand-aligned) provides an interactive showcase for client demos. For **formal client approval**, Figma mockups are industry standard, but the live app + UI Kit is a strong pragmatic alternative. The fastest path is **Option B** — deploy the brand-aligned staging app and walk the client through `/ui-kit` + real pages.

---

> **Document Owner:** Engineering + Design  
> **Version:** 1.1  
> **Confidentiality:** Internal Use Only
