# PowerVision EAP — Design System

**Version:** 3.1  
**Last Updated:** February 18, 2026  
**Status:** Approved — Ready for Implementation  
**Confidentiality:** Internal Use Only

---

## Table of Contents

1. [Overview & Design Principles](#1-overview--design-principles)
2. [Brand-to-Digital Mapping](#2-brand-to-digital-mapping)
3. [Color System](#3-color-system)
4. [Typography](#4-typography)
5. [Spacing & Layout Grid](#5-spacing--layout-grid)
6. [Breakpoints & Responsive Design](#6-breakpoints--responsive-design)
7. [Elevation & Shadows](#7-elevation--shadows)
8. [Border Radius](#8-border-radius)
9. [Iconography](#9-iconography)
10. [Component Library](#10-component-library)
11. [Interactive States & Motion](#11-interactive-states--motion)
12. [Dark Mode Considerations](#12-dark-mode-considerations)
13. [Accessibility (WCAG 2.1 AA)](#13-accessibility-wcag-21-aa)
14. [Mobile & Touch Patterns](#14-mobile--touch-patterns)
15. [Design Tokens Reference (Tailwind)](#15-design-tokens-reference-tailwind)
16. [Implementation Notes](#16-implementation-notes)
17. [Changelog](#17-changelog)

---

## 1. Overview & Design Principles

### 1.1 Purpose

This design system bridges **PowerVision's official Brand Kit (Sept 2024)** and the **Next.js web application** used for EAP case management. It provides every design token, component specification, and interaction pattern developers need to build a consistent, accessible, and brand-aligned product.

### 1.2 Design Principles

| #   | Principle                   | Description                                                                                                       |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1   | **Compassionate Clarity**   | Interfaces should feel calm and supportive — reflecting PowerVision's empathetic brand voice. Avoid visual noise. |
| 2   | **Professional Trust**      | Healthcare-grade professionality. Clean layouts, consistent spacing, deliberate typography hierarchy.             |
| 3   | **Accessible by Default**   | WCAG 2.1 AA minimum. Every color pairing, every interactive element — accessible from day one.                    |
| 4   | **Performance First**       | Lightweight assets, system-font fallbacks, optimized font loading. Sub-second perceived load.                     |
| 5   | **Consistent but Flexible** | Strict token system with escape hatches. Components are composable, not rigid.                                    |

### 1.3 Tech Stack Context

| Layer          | Technology                       |
| -------------- | -------------------------------- |
| Framework      | Next.js 14 (App Router)          |
| Styling        | Tailwind CSS 3.x                 |
| Components     | React + Radix UI primitives      |
| Variant System | `class-variance-authority` (CVA) |
| Font Loading   | `next/font/google` (self-hosted) |
| Icons          | Lucide React                     |

---

## 2. Brand-to-Digital Mapping

The official **PowerVision EAP Brand Kit** (Sept 30, 2024) defines colors, typography, and voice for _all_ media. This section maps those brand values to _web-specific_ implementations.

### 2.1 Color Mapping

| Brand Color         | Brand Hex | Web Token                      | Web Hex   | Rationale                                                |
| ------------------- | --------- | ------------------------------ | --------- | -------------------------------------------------------- |
| **Green** (Primary) | `#12722E` | `primary-600`                  | `#12722E` | Direct brand match — used for CTAs, links, active states |
| **Ivory**           | `#FFFFF0` | `ivory` / `surface-warm`       | `#FFFFF0` | Replaces pure white in branded surfaces                  |
| **Bronze**          | `#D3863A` | `bronze` / `accent-500`        | `#D3863A` | Subheadings, accent elements, highlights                 |
| **Ranger** (Dark)   | `#13290B` | `ranger` / `text-primary`      | `#13290B` | Replaces pure black for body text                        |
| **Forest**          | `#229944` | `forest` / `primary-500`       | `#229944` | Success states, footnotes, lighter green UI              |
| **Moonstone**       | `#5C9EAD` | `moonstone` / `secondary-blue` | `#5C9EAD` | Data visualizations, info accents                        |
| **Lapis**           | `#033F63` | `lapis`                        | `#033F63` | Dark accents, chart secondary                            |
| **Eggplant**        | `#420217` | `eggplant`                     | `#420217` | Severity high, critical alerts                           |
| **Plum**            | `#8D3B72` | `plum`                         | `#8D3B72` | Category badges, chart tertiary                          |
| **Auburn**          | `#AB2133` | `auburn` / `danger-600`        | `#AB2133` | Danger, destructive actions, errors                      |

### 2.2 Typography Mapping

| Brand Typeface          | Brand Usage         | Web Typeface            | Web Usage                              | Rationale                     |
| ----------------------- | ------------------- | ----------------------- | -------------------------------------- | ----------------------------- |
| **Philosopher Bold**    | Headlines           | **Philosopher Bold**    | Page titles (H1), section headers (H2) | Brand-accurate display font   |
| **Philosopher Regular** | Secondary headlines | **Philosopher Regular** | H3, pull quotes, stat highlights       | Brand-accurate display font   |
| **Roboto Bold**         | Emphasis            | **Roboto Bold**         | Strong emphasis, table headers         | Brand-specified body family   |
| **Roboto Medium**       | Subheads            | **Roboto Medium**       | Subheadings, labels, nav items         | Brand-specified body family   |
| **Roboto Regular**      | Body copy           | **Roboto Regular**      | All body text, form inputs             | Brand-specified body family   |
| **Roboto Light**        | Footnotes           | **Roboto Light**        | Captions, helper text, timestamps      | Brand-specified body family   |
| **Amaranth**            | Logo ONLY           | —                       | Never used in UI                       | Exclusively reserved for logo |

### 2.3 Font Color Combinations (from Brand Kit)

**Light backgrounds (Ivory / White):**

| Element   | Font             | Color            |
| --------- | ---------------- | ---------------- |
| Headline  | Philosopher Bold | Green `#12722E`  |
| Subhead   | Roboto Medium    | Bronze `#D3863A` |
| Body copy | Roboto Regular   | Ranger `#13290B` |
| Footnote  | Roboto Light     | Forest `#229944` |

**Dark backgrounds (Ranger / Green):**

| Element   | Font             | Color            |
| --------- | ---------------- | ---------------- |
| Headline  | Philosopher Bold | Forest `#229944` |
| Subhead   | Roboto Medium    | Bronze `#D3863A` |
| Body copy | Roboto Regular   | Ivory `#FFFFF0`  |
| Footnote  | Roboto Light     | Ivory `#FFFFF0`  |

### 2.4 Brand Voice in UI Copy

PowerVision's tone is **compassionate + functional**. This affects all microcopy:

| Pattern        | ✅ Do                                              | ❌ Don't                           |
| -------------- | -------------------------------------------------- | ---------------------------------- |
| Empty states   | "No sessions scheduled yet. Let's get started."    | "No data found."                   |
| Error messages | "We couldn't save your changes. Please try again." | "Error 500: Internal Server Error" |
| Success        | "Session notes saved successfully."                | "Operation completed."             |
| Confirmations  | "Are you sure you'd like to archive this case?"    | "Delete?"                          |
| Loading        | "Loading your dashboard…"                          | "Please wait."                     |

---

## 3. Color System

### 3.1 Primary Palette (Brand Greens)

| Token         | Hex       | RGB           | Usage                                                  |
| ------------- | --------- | ------------- | ------------------------------------------------------ |
| `primary-50`  | `#F3F8E6` | 243, 248, 230 | Lightest tint — success backgrounds, subtle highlights |
| `primary-100` | `#E3EED9` | 227, 238, 217 | Light backgrounds, hover tints, selected row bg        |
| `primary-200` | `#C4DCC0` | 196, 220, 192 | Focus rings, progress bar backgrounds                  |
| `primary-300` | `#A0C7A2` | 160, 199, 162 | Borders on success, chart fills                        |
| `primary-400` | `#71AA7C` | 113, 170, 124 | Icons, decorative accents                              |
| `primary-500` | `#229944` | 34, 153, 68   | **Forest** — active states, secondary green            |
| `primary-600` | `#12722E` | 18, 114, 46   | **Brand Green** — CTAs, links, primary actions         |
| `primary-700` | `#125C24` | 18, 92, 36    | Hover state for primary buttons                        |
| `primary-800` | `#134A1B` | 19, 74, 27    | Active/pressed state                                   |
| `primary-900` | `#133B14` | 19, 59, 20    | Dark emphasis text on light bg                         |
| `primary-950` | `#13320F` | 19, 50, 15    | Darkest — rarely used                                  |

### 3.2 Brand Neutrals

| Token    | Hex       | RGB           | Usage                                               |
| -------- | --------- | ------------- | --------------------------------------------------- |
| `ivory`  | `#FFFFF0` | 255, 255, 240 | **Brand "white"** — page backgrounds, card surfaces |
| `ranger` | `#13290B` | 19, 41, 11    | **Brand "black"** — primary body text               |

### 3.3 Accent Palette (Bronze)

| Token        | Hex       | RGB           | Usage                                      |
| ------------ | --------- | ------------- | ------------------------------------------ |
| `accent-50`  | `#FDF9E7` | 253, 249, 231 | Light bronze tint background               |
| `accent-100` | `#FAF0DA` | 250, 240, 218 | Hover backgrounds for accent items         |
| `accent-200` | `#F4E1C3` | 244, 225, 195 | Accent borders                             |
| `accent-300` | `#EBC99E` | 235, 201, 158 | Badge backgrounds                          |
| `accent-400` | `#E0AA71` | 224, 170, 113 | Icon tints                                 |
| `accent-500` | `#D3863A` | 211, 134, 58  | **Bronze** — subheadings, key accent color |
| `accent-600` | `#A36F2E` | 163, 111, 46  | Hover for accent elements                  |
| `accent-700` | `#7D5C25` | 125, 92, 37   | Active/pressed accent                      |
| `accent-800` | `#564A1B` | 86, 74, 27    | Dark accent text                           |
| `accent-900` | `#363A13` | 54, 58, 19    | Darkest accent                             |

### 3.4 Secondary/Neutral Palette (UI Grays)

| Token           | Hex       | Usage                                 |
| --------------- | --------- | ------------------------------------- |
| `secondary-50`  | `#F8F9E9` | Page background fallback, sidebar bg  |
| `secondary-100` | `#F1F2E2` | Secondary surfaces, borders           |
| `secondary-200` | `#E0E3D2` | Borders, dividers                     |
| `secondary-300` | `#CBD0BE` | Disabled borders                      |
| `secondary-400` | `#A1A994` | Placeholder text, disabled text       |
| `secondary-500` | `#7D8972` | Secondary text, captions              |
| `secondary-600` | `#5F6D54` | Labels, meta text                     |
| `secondary-700` | `#47583D` | Strong secondary text                 |
| `secondary-800` | `#2F4326` | Headings (when not using brand color) |
| `secondary-900` | `#1F3416` | Highest emphasis neutral text         |
| `secondary-950` | `#13290B` | Ranger — darkest                      |

### 3.5 Secondary Brand Colors (Data Viz & Accents)

From the brand kit — used for charts, badges, category coding, and illustrations.

| Token       | Name      | Hex       | RGB          | Usage                                        |
| ----------- | --------- | --------- | ------------ | -------------------------------------------- |
| `moonstone` | Moonstone | `#5C9EAD` | 92, 158, 173 | Info accents, chart color 1, cool badges     |
| `lapis`     | Lapis     | `#033F63` | 3, 63, 99    | Deep blue accent, chart color 2, dark badges |
| `eggplant`  | Eggplant  | `#420217` | 66, 2, 23    | Critical/severe, chart color 3               |
| `plum`      | Plum      | `#8D3B72` | 141, 59, 114 | Category badges, chart color 4               |
| `auburn`    | Auburn    | `#AB2133` | 171, 33, 51  | Danger/destructive actions, chart color 5    |

### 3.6 Semantic Colors

| Token         | Color           | Hex       | Usage                                         |
| ------------- | --------------- | --------- | --------------------------------------------- |
| `success-50`  | Light Green     | `#F4FAE7` | Success background                            |
| `success-500` | Forest          | `#229944` | Success text, icons                           |
| `success-600` | Dark Green      | `#1B7F38` | Success hover                                 |
| `warning-50`  | Light Bronze    | `#FDF9E7` | Warning background                            |
| `warning-500` | Bronze          | `#D3863A` | Warning text, icons                           |
| `warning-600` | Dark Bronze     | `#A36F2E` | Warning hover                                 |
| `danger-50`   | Light Auburn    | `#FBF4E7` | Error background                              |
| `danger-500`  | Auburn-mid      | `#C43842` | Error text, icons                             |
| `danger-600`  | Auburn          | `#AB2133` | **Auburn** — error hover, destructive actions |
| `info-50`     | Light Moonstone | `#F7FAED` | Info background                               |
| `info-500`    | Moonstone       | `#5C9EAD` | Info text, icons                              |
| `info-600`    | Dark Moonstone  | `#467B7C` | Info hover                                    |

### 3.7 Surface & Background Colors

| Token              | Hex                     | Usage                               |
| ------------------ | ----------------------- | ----------------------------------- |
| `surface-page`     | `#FFFFF0`               | Main page background (Ivory)        |
| `surface-card`     | `#FFFFF0`               | Card backgrounds (Ivory)            |
| `surface-elevated` | `#FFFFF0`               | Modals, dropdowns, popovers (Ivory) |
| `surface-sidebar`  | `#F5F5F5`               | Sidebar, secondary panels           |
| `surface-overlay`  | `rgba(19, 41, 11, 0.5)` | Modal backdrop (uses Ranger)        |

---

## 4. Typography

### 4.1 Font Families

```
Display / Headlines:  Philosopher, Georgia, 'Times New Roman', serif
Body / UI:            Roboto, 'Helvetica Neue', Arial, sans-serif
Monospace:            'Roboto Mono', ui-monospace, SFMono-Regular, monospace
```

**Loading strategy (Next.js):**

```tsx
import { Philosopher, Roboto, Roboto_Mono } from 'next/font/google';

const philosopher = Philosopher({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-philosopher',
  display: 'swap',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  display: 'swap',
});
```

### 4.2 Type Scale

Based on a **1.25 Major Third** ratio. All sizes in `rem` (base 16px).

| Token      | Size             | Line Height | Weight | Font                | Usage                              |
| ---------- | ---------------- | ----------- | ------ | ------------------- | ---------------------------------- |
| `display`  | 3rem (48px)      | 1.1         | 700    | Philosopher Bold    | Hero headlines, landing pages      |
| `h1`       | 2.25rem (36px)   | 1.2         | 700    | Philosopher Bold    | Page titles                        |
| `h2`       | 1.875rem (30px)  | 1.25        | 700    | Philosopher Bold    | Section headers                    |
| `h3`       | 1.5rem (24px)    | 1.3         | 400    | Philosopher Regular | Sub-section headers                |
| `h4`       | 1.25rem (20px)   | 1.4         | 500    | Roboto Medium       | Card titles, sidebar headers       |
| `h5`       | 1.125rem (18px)  | 1.4         | 500    | Roboto Medium       | Group labels                       |
| `h6`       | 1rem (16px)      | 1.5         | 500    | Roboto Medium       | Small headers, list group titles   |
| `body-lg`  | 1.125rem (18px)  | 1.6         | 400    | Roboto Regular      | Lead paragraphs                    |
| `body`     | 1rem (16px)      | 1.5         | 400    | Roboto Regular      | Default body text                  |
| `body-sm`  | 0.875rem (14px)  | 1.4         | 400    | Roboto Regular      | Secondary text, table cells        |
| `caption`  | 0.75rem (12px)   | 1.3         | 300    | Roboto Light        | Timestamps, helper text, footnotes |
| `overline` | 0.6875rem (11px) | 1.5         | 500    | Roboto Medium       | All-caps labels, category tags     |

### 4.3 Font Weight Reference

| Weight | Roboto Name | Philosopher Name | Usage                               |
| ------ | ----------- | ---------------- | ----------------------------------- |
| 300    | Light       | —                | Captions, footnotes, timestamps     |
| 400    | Regular     | Regular          | Body text, H3                       |
| 500    | Medium      | —                | Labels, nav items, subheadings      |
| 700    | Bold        | Bold             | Headlines (H1-H2), emphasis, strong |

### 4.4 Letter Spacing

| Token              | Value    | Usage                 |
| ------------------ | -------- | --------------------- |
| `tracking-tighter` | -0.05em  | Display headings      |
| `tracking-tight`   | -0.025em | H1, H2                |
| `tracking-normal`  | 0        | Body text             |
| `tracking-wide`    | 0.025em  | Button labels         |
| `tracking-wider`   | 0.05em   | Overline text         |
| `tracking-widest`  | 0.1em    | All-caps small labels |

---

## 5. Spacing & Layout Grid

### 5.1 Spacing Scale (4px Base Unit)

| Token       | Value    | Pixels | Usage                                 |
| ----------- | -------- | ------ | ------------------------------------- |
| `space-0`   | 0        | 0px    | —                                     |
| `space-px`  | 1px      | 1px    | Hairline borders                      |
| `space-0.5` | 0.125rem | 2px    | Micro gaps                            |
| `space-1`   | 0.25rem  | 4px    | Tight inline spacing                  |
| `space-1.5` | 0.375rem | 6px    | Icon-to-text gap                      |
| `space-2`   | 0.5rem   | 8px    | Compact padding, tight gaps           |
| `space-3`   | 0.75rem  | 12px   | Input padding, small card gaps        |
| `space-4`   | 1rem     | 16px   | Default padding, gap between elements |
| `space-5`   | 1.25rem  | 20px   | Comfortable padding                   |
| `space-6`   | 1.5rem   | 24px   | Card padding, section gaps            |
| `space-8`   | 2rem     | 32px   | Large section padding                 |
| `space-10`  | 2.5rem   | 40px   | Section separators                    |
| `space-12`  | 3rem     | 48px   | Page section margins                  |
| `space-16`  | 4rem     | 64px   | Major section breaks                  |
| `space-20`  | 5rem     | 80px   | Hero spacing                          |
| `space-24`  | 6rem     | 96px   | Top-level page margins                |

### 5.2 Layout Grid

| Property          | Desktop (≥1024px) | Tablet (768-1023px) | Mobile (<768px) |
| ----------------- | ----------------- | ------------------- | --------------- |
| Columns           | 12                | 8                   | 4               |
| Gutter            | 24px              | 16px                | 16px            |
| Margin            | 32px              | 24px                | 16px            |
| Max content width | 1280px            | Fluid               | Fluid           |

### 5.3 Common Layout Patterns

| Pattern         | Structure                                            |
| --------------- | ---------------------------------------------------- |
| **App Shell**   | Sidebar (256px / 72px collapsed) + Main content area |
| **Dashboard**   | 2-3 column card grid with stat row on top            |
| **Detail Page** | Content area (8 cols) + sidebar panel (4 cols)       |
| **Form Layout** | Single column, max-width 640px, centered             |
| **Table View**  | Full-width table with sticky header, scrollable      |

---

## 6. Breakpoints & Responsive Design

### 6.1 Breakpoints

| Token | Width  | Target                           |
| ----- | ------ | -------------------------------- |
| `sm`  | 640px  | Mobile landscape                 |
| `md`  | 768px  | Tablet portrait                  |
| `lg`  | 1024px | Tablet landscape / Small desktop |
| `xl`  | 1280px | Desktop                          |
| `2xl` | 1536px | Wide screens                     |

### 6.2 Responsive Behavior

| Element    | Mobile (<768px)         | Tablet (768-1023px)    | Desktop (≥1024px)    |
| ---------- | ----------------------- | ---------------------- | -------------------- |
| Sidebar    | Hidden (hamburger menu) | Collapsed (72px icons) | Expanded (256px)     |
| Navigation | Bottom bar              | Side rail              | Full sidebar         |
| Cards      | Single column stack     | 2-column grid          | 3-column grid        |
| Tables     | Stacked card view       | Horizontal scroll      | Full table           |
| Modals     | Full-screen drawer      | Centered dialog (md)   | Centered dialog (lg) |
| Forms      | Single column           | Single column          | 2-column optional    |
| Font sizes | Base -1px for body      | Base                   | Base                 |
| Spacing    | 16px margins            | 24px margins           | 32px margins         |

---

## 7. Elevation & Shadows

| Token               | CSS Value                                                              | Usage                         |
| ------------------- | ---------------------------------------------------------------------- | ----------------------------- |
| `shadow-none`       | `none`                                                                 | Flat elements                 |
| `shadow-xs`         | `0 1px 2px 0 rgb(0 0 0 / 0.05)`                                        | Subtle lift — inputs, badges  |
| `shadow-sm`         | `0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`        | Cards at rest                 |
| `shadow-md`         | `0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`     | Elevated cards, hover state   |
| `shadow-lg`         | `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`   | Dropdowns, popovers           |
| `shadow-xl`         | `0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`  | Modals, dialogs               |
| `shadow-card`       | `0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)`      | Default card shadow           |
| `shadow-card-hover` | `0 4px 12px 0 rgb(0 0 0 / 0.08)`                                       | Card on hover                 |
| `shadow-dropdown`   | `0 4px 12px 0 rgb(0 0 0 / 0.15)`                                       | Dropdown menus                |
| `shadow-modal`      | `0 20px 25px -5px rgb(0 0 0 / 0.15), 0 8px 10px -6px rgb(0 0 0 / 0.1)` | Modal dialogs                 |
| `shadow-focus`      | `0 0 0 4px rgba(18, 114, 46, 0.2)`                                     | Focus ring (uses brand Green) |

### 7.1 Elevation Levels

| Level | Shadow        | Usage                                |
| ----- | ------------- | ------------------------------------ |
| 0     | None          | Embedded elements, inline            |
| 1     | `shadow-xs`   | Inputs, badges, chips                |
| 2     | `shadow-card` | Cards, panels                        |
| 3     | `shadow-md`   | Hover cards, floating action buttons |
| 4     | `shadow-lg`   | Dropdowns, popovers, tooltips        |
| 5     | `shadow-xl`   | Modals, slide-over panels            |

---

## 8. Border Radius

| Token          | Value    | Pixels | Usage                                 |
| -------------- | -------- | ------ | ------------------------------------- |
| `rounded-none` | 0        | 0px    | Tables, full-bleed elements           |
| `rounded-xs`   | 0.125rem | 2px    | Micro elements                        |
| `rounded-sm`   | 0.25rem  | 4px    | Badges, chips (compact)               |
| `rounded`      | 0.375rem | 6px    | Default fallback                      |
| `rounded-md`   | 0.5rem   | 8px    | Inputs, selects                       |
| `rounded-lg`   | 0.75rem  | 12px   | Cards (compact), toast                |
| `rounded-xl`   | 1rem     | 16px   | Buttons, inputs (brand style), badges |
| `rounded-2xl`  | 1.5rem   | 24px   | Cards, modals, panels                 |
| `rounded-full` | 9999px   | —      | Avatars, pills, circular icons        |

**Design decision:** Buttons use `rounded-xl` (16px) and cards use `rounded-2xl` (24px) for the warm, approachable PowerVision aesthetic.

---

## 9. Iconography

### 9.1 Icon Library

**Primary:** [Lucide React](https://lucide.dev/) — clean, consistent, 24×24 base grid.

### 9.2 Icon Sizes

| Token      | Size | Usage                        |
| ---------- | ---- | ---------------------------- |
| `icon-xs`  | 12px | Inline text indicators       |
| `icon-sm`  | 16px | Compact UI, table actions    |
| `icon-md`  | 20px | Default — buttons, nav items |
| `icon-lg`  | 24px | Headers, empty states        |
| `icon-xl`  | 32px | Feature highlights, stats    |
| `icon-2xl` | 48px | Empty states, onboarding     |

### 9.3 Icon Color Rules

| Context           | Color Token                                |
| ----------------- | ------------------------------------------ |
| Default           | `secondary-500`                            |
| Primary action    | `primary-600` (#12722E)                    |
| Active / Selected | `primary-600` (#12722E)                    |
| Success           | `success-500` (#229944)                    |
| Warning           | `warning-500` (#D3863A)                    |
| Danger            | `danger-500` (#C43842) or Auburn `#AB2133` |
| Disabled          | `secondary-300`                            |
| On dark bg        | `ivory` (#FFFFF0)                          |

---

## 10. Component Library

> **Live showcase:** Visit `/ui-kit` to see all 35 component previews rendered with real brand tokens.

### 10.1 Buttons

#### Variants

| Variant       | Background              | Text            | Border              | Usage                      |
| ------------- | ----------------------- | --------------- | ------------------- | -------------------------- |
| **Primary**   | `primary-600` (#12722E) | Ivory           | None                | Main CTAs, submit actions  |
| **Secondary** | `secondary-100`         | `secondary-900` | None                | Secondary actions          |
| **Outline**   | Ivory                   | `secondary-700` | 2px `secondary-200` | Tertiary actions, cancel   |
| **Danger**    | `auburn` (#AB2133)      | Ivory           | None                | Destructive actions        |
| **Success**   | `forest` (#229944)      | Ivory           | None                | Positive confirmations     |
| **Warning**   | `bronze` (#D3863A)      | Ivory           | None                | Caution actions            |
| **Ghost**     | Transparent             | `secondary-700` | None                | Toolbar actions, icon-only |
| **Link**      | Transparent             | `primary-600`   | None                | Inline text actions        |

#### Sizes

| Size | Height | Padding X | Font Size | Radius              |
| ---- | ------ | --------- | --------- | ------------------- |
| `xs` | 32px   | 12px      | 12px      | 16px (`rounded-xl`) |
| `sm` | 36px   | 16px      | 14px      | 16px                |
| `md` | 44px   | 20px      | 14px      | 16px                |
| `lg` | 48px   | 24px      | 16px      | 16px                |
| `xl` | 56px   | 32px      | 16px      | 16px                |

#### States

| State    | Treatment                                                           |
| -------- | ------------------------------------------------------------------- |
| Default  | Base styles                                                         |
| Hover    | Darken background 1 stop, add `shadow-lg` with color tint           |
| Focus    | `shadow-focus` ring (4px, `primary-600` @ 20% opacity) + 2px offset |
| Active   | Darken background 2 stops, `scale(0.98)`                            |
| Disabled | 50% opacity, `pointer-events-none`                                  |
| Loading  | Spinner icon + optional loading text, disabled interaction          |

### 10.2 Inputs & Form Controls

#### Text Input

| Property    | Value                                                  |
| ----------- | ------------------------------------------------------ |
| Height      | 44px                                                   |
| Padding     | 12px horizontal                                        |
| Border      | 2px solid `secondary-200`                              |
| Radius      | 16px (`rounded-xl`)                                    |
| Font        | Roboto Regular, 14px                                   |
| Placeholder | `secondary-400`                                        |
| Focus       | Border → `primary-600`, ring → 4px `primary-600` @ 20% |
| Error       | Border → `danger-500`, ring → 4px `danger-500` @ 20%   |
| Disabled    | Background `secondary-50`, text `secondary-500`        |

> **Form control background — approved exception to the "NEVER `bg-white`" rule:**
> `Input`, `Textarea`, `NativeSelect`, and `Select` (Radix trigger) intentionally use `bg-white` as their base background.
> This is the correct default: white form fields against the `bg-ivory` page background
> maintain the WCAG contrast ratio required for accessible text entry. Using `bg-ivory`
> on a control sitting on an ivory page would eliminate the visual affordance entirely.
> The rule "NEVER `bg-white`" applies to **page backgrounds, cards, and layout containers** —
> not to interactive form controls.

#### Select, Textarea, Checkbox, Switch

Follow the same border, radius, and state patterns as Text Input. Textarea has no fixed height (min-height: 88px). Checkbox uses `rounded-sm` (4px). Switch uses `rounded-full`.

#### Form Layout

| Element         | Specification                                              |
| --------------- | ---------------------------------------------------------- |
| Label           | Roboto Medium, 14px, `secondary-700`, `margin-bottom: 6px` |
| Helper text     | Roboto Light, 12px, `secondary-500`, `margin-top: 4px`     |
| Error text      | Roboto Regular, 12px, `danger-500`, `margin-top: 4px`      |
| Field spacing   | 16px between fields                                        |
| Section spacing | 24px between form sections                                 |

### 10.3 Cards

| Property   | Value                                                                           |
| ---------- | ------------------------------------------------------------------------------- |
| Radius     | 24px (`rounded-2xl`)                                                            |
| Border     | 2px solid `secondary-100`                                                       |
| Background | Ivory (`#FFFFF0`)                                                               |
| Shadow     | `shadow-card` (default), `shadow-card-hover` (on hover)                         |
| Padding    | Header: 20px vert / 24px horiz • Content: 24px • Footer: 16px vert / 24px horiz |

#### Card Variants

| Variant      | Description                                            |
| ------------ | ------------------------------------------------------ |
| **Default**  | Ivory bg, subtle border, card shadow                   |
| **Outlined** | Ivory bg, stronger border (`secondary-200`), no shadow |
| **Elevated** | Ivory bg, no border, `shadow-lg`                       |
| **Gradient** | `ivory → secondary-50` gradient bg, subtle border      |

### 10.4 Badges / Status Chips

| Variant | Background      | Text            | Border        |
| ------- | --------------- | --------------- | ------------- |
| Primary | `primary-50`    | `primary-700`   | `primary-200` |
| Success | `success-50`    | `success-700`   | —             |
| Warning | `warning-50`    | `warning-700`   | —             |
| Danger  | `danger-50`     | `danger-700`    | —             |
| Info    | Moonstone @ 10% | `lapis`         | —             |
| Neutral | `secondary-100` | `secondary-700` | —             |
| Plum    | Plum @ 10%      | `plum`          | —             |

Properties: Height 24px, padding 8px horiz, 12px font, `rounded-xl` (16px), Roboto Medium.

### 10.5 Table

| Property      | Value                                                             |
| ------------- | ----------------------------------------------------------------- |
| Header bg     | `secondary-50`                                                    |
| Header font   | Roboto Medium, 12px, `secondary-600`, uppercase, `tracking-wider` |
| Cell font     | Roboto Regular, 14px, `ranger` (#13290B)                          |
| Row border    | 1px solid `secondary-100`                                         |
| Row hover     | `primary-50` (#ECFDF3)                                            |
| Row selected  | `primary-100` (#D1FAE5)                                           |
| Cell padding  | 12px vert, 16px horiz                                             |
| Sticky header | Yes, `z-index: 10`                                                |

### 10.6 Navigation / Sidebar

| Property                  | Value                                |
| ------------------------- | ------------------------------------ |
| Sidebar width (expanded)  | 256px                                |
| Sidebar width (collapsed) | 72px                                 |
| Background                | Ivory or `secondary-50`              |
| Nav item height           | 44px                                 |
| Nav item padding          | 12px horiz                           |
| Nav item radius           | 12px (`rounded-lg`)                  |
| Active item bg            | `primary-50`                         |
| Active item text          | `primary-600` (Green)                |
| Active item icon          | `primary-600`                        |
| Hover item bg             | `secondary-100`                      |
| Default text              | `secondary-600`, Roboto Medium 14px  |
| Section divider           | 1px `secondary-200`, 8px margin vert |

### 10.7 Modal / Dialog

| Property     | Value                                                 |
| ------------ | ----------------------------------------------------- |
| Radius       | 24px (`rounded-2xl`)                                  |
| Shadow       | `shadow-modal`                                        |
| Overlay      | `secondary-950/90` (Ranger @ 90% + backdrop-blur 2px) |
| Max width    | sm: 384px, md: 448px, lg: 512px, xl: 576px            |
| Padding      | 24px                                                  |
| Header       | Philosopher Bold 20px, bottom border                  |
| Close button | Ghost icon button, top-right, 44×44px tap target      |
| Mobile       | Full-screen bottom sheet (slide up)                   |

### 10.8 Toast / Notifications

| Variant | Left accent           | Icon          | Background |
| ------- | --------------------- | ------------- | ---------- |
| Success | `forest` (#229944)    | CheckCircle   | Ivory      |
| Warning | `bronze` (#D3863A)    | AlertTriangle | Ivory      |
| Error   | `auburn` (#AB2133)    | XCircle       | Ivory      |
| Info    | `moonstone` (#5C9EAD) | Info          | Ivory      |

Properties: Width 400px max, `shadow-lg`, `rounded-xl` (16px), auto-dismiss 5s, position top-right.

### 10.9 Tooltip

| Property   | Value                                  |
| ---------- | -------------------------------------- |
| Background | `ranger` (#13290B)                     |
| Text       | `ivory` (#FFFFF0), Roboto Regular 12px |
| Radius     | 8px (`rounded-md`)                     |
| Padding    | 6px 12px                               |
| Shadow     | `shadow-md`                            |
| Max width  | 240px                                  |
| Delay      | 500ms show, 0ms hide                   |
| Arrow      | 6px, matching background               |

### 10.10 Avatar

| Size | Dimensions | Font | Usage                  |
| ---- | ---------- | ---- | ---------------------- |
| `xs` | 24px       | 10px | Compact lists          |
| `sm` | 32px       | 12px | Table rows, comments   |
| `md` | 40px       | 14px | Default — nav, headers |
| `lg` | 48px       | 16px | Profile cards          |
| `xl` | 64px       | 20px | Profile pages          |

Properties: `rounded-full`, fallback shows initials on `primary-100` bg with `primary-700` text.

---

## 11. Interactive States & Motion

### 11.1 State Definitions

| State                | Visual Treatment                                                      |
| -------------------- | --------------------------------------------------------------------- |
| **Default**          | Base token values, `cursor: pointer` on all interactive elements      |
| **Hover**            | Background darkens 1 stop, subtle shadow appears, `cursor: pointer`   |
| **Focus**            | 4px ring (`primary-600` @ 20%), 2px offset                            |
| **Active / Pressed** | Background darkens 2 stops, `scale(0.98)` transform                   |
| **Disabled**         | 50% opacity, `cursor: not-allowed`, no pointer events                 |
| **Selected**         | `primary-50` bg, `primary-600` text/border                            |
| **Error**            | Auburn/danger border (`danger-500`), red focus ring, error text below |
| **Loading**          | Pulsing skeleton or spinner, reduced opacity, disabled state          |

> **Cursor Rule (global):** All `<button>`, `[role="button"]`, and `<a>` elements have `cursor: pointer` by default via CSS base layer. Disabled elements use `cursor: not-allowed`. Input fields use the default text cursor. This is enforced globally in `globals.css` — no need to add `cursor-pointer` class manually.

### 11.2 Transition Timing

| Token              | Duration | Usage                                    |
| ------------------ | -------- | ---------------------------------------- |
| `duration-instant` | 0ms      | Immediate feedback (checkbox toggle)     |
| `duration-fast`    | 150ms    | Micro-interactions (hover, color change) |
| `duration-normal`  | 200ms    | Standard transitions (state changes)     |
| `duration-slow`    | 300ms    | Complex animations (modals, drawers)     |
| `duration-slower`  | 500ms    | Page transitions, large reveals          |

### 11.3 Easing Functions

| Token         | Value                          | Usage                                     |
| ------------- | ------------------------------ | ----------------------------------------- |
| `ease-out`    | `cubic-bezier(0, 0, 0.2, 1)`   | Elements entering (fade in, slide in)     |
| `ease-in`     | `cubic-bezier(0.4, 0, 1, 1)`   | Elements exiting (fade out, slide out)    |
| `ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | Elements moving (repositioning, resizing) |

### 11.4 Animation Patterns

| Animation         | Duration | Easing      | Usage                              |
| ----------------- | -------- | ----------- | ---------------------------------- |
| Fade in           | 200ms    | ease-out    | Modals, tooltips, toasts appearing |
| Fade out          | 200ms    | ease-in     | Elements dismissing                |
| Slide in (top)    | 200ms    | ease-out    | Dropdowns, notifications           |
| Slide in (bottom) | 300ms    | ease-out    | Mobile bottom sheets               |
| Slide in (right)  | 300ms    | ease-out    | Slide-over panels                  |
| Scale in          | 150ms    | ease-out    | Popovers, context menus            |
| Skeleton pulse    | 2s loop  | ease-in-out | Loading skeletons                  |
| Spinner           | 1s loop  | linear      | Loading indicators                 |
| Button press      | 100ms    | ease-out    | `scale(0.98)` on active            |

---

## 12. Dark Mode Considerations

> **Status:** Not in v1 scope. Reserved for future implementation.

When implemented, the design system should map:

| Light Token               | Dark Equivalent                                     |
| ------------------------- | --------------------------------------------------- |
| `ivory` (#FFFFF0) page bg | `ranger` (#13290B) page bg                          |
| `ranger` (#13290B) text   | `ivory` (#FFFFF0) text                              |
| `primary-600` (#12722E)   | `primary-400` (#34D399) — lighter green for dark bg |
| `accent-500` (#D3863A)    | `accent-400` (#DCA050) — lighter bronze             |
| White card bg             | `secondary-900` card bg                             |
| `secondary-100` borders   | `secondary-800` borders                             |

---

## 13. Accessibility (WCAG 2.1 AA)

### 13.1 Color Contrast Requirements

| Element                            | Minimum Ratio | Our Target | Grade |
| ---------------------------------- | ------------- | ---------- | ----- |
| Normal text (< 18px)               | 4.5:1         | ≥ 7:1      | AAA   |
| Large text (≥ 18px or ≥ 14px bold) | 3:1           | ≥ 4.5:1    | AAA   |
| UI components & graphics           | 3:1           | ≥ 4.5:1    | AAA   |
| Focus indicators                   | 3:1           | ≥ 3:1      | AA    |

### 13.2 Key Contrast Pairings (Verified)

| Foreground                                   | Background | Ratio  | Pass               |
| -------------------------------------------- | ---------- | ------ | ------------------ |
| `ranger` (#13290B) on `ivory` (#FFFFF0)      | —          | 17.4:1 | ✅ AAA             |
| `primary-600` (#12722E) on `ivory` (#FFFFF0) | —          | 6.2:1  | ✅ AA              |
| `primary-600` (#12722E) on white (#FFFFFF)   | —          | 6.1:1  | ✅ AA              |
| White on `primary-600` (#12722E)             | —          | 6.1:1  | ✅ AA              |
| `ivory` on `ranger` (#13290B)                | —          | 17.4:1 | ✅ AAA             |
| `accent-500` (#D3863A) on white              | —          | 3.1:1  | ⚠️ Large text only |
| `accent-700` (#925923) on white              | —          | 5.1:1  | ✅ AA              |

> **Note:** Bronze (#D3863A) passes for large text (headings/subheads) but not small body text. Use `accent-700` or darker for small text.

### 13.3 Accessibility Checklist

| Requirement                                  | Implementation                                             |
| -------------------------------------------- | ---------------------------------------------------------- |
| ✅ Focus visible on all interactive elements | 4px ring, `primary-600` tint, 2px offset                   |
| ✅ Keyboard navigation                       | Full tab order, arrow key navigation in lists/menus        |
| ✅ Touch targets ≥ 44×44px                   | Minimum 44px, recommended 48px                             |
| ✅ Form labels                               | Every input has visible label + `aria-label`               |
| ✅ Error identification                      | Red border + icon + text description (not color alone)     |
| ✅ Alt text on images                        | Required on all non-decorative images                      |
| ✅ Screen reader support                     | Semantic HTML, ARIA roles, live regions for toasts         |
| ✅ No color-only meaning                     | Always paired with icon, text, or pattern                  |
| ✅ Reduced motion                            | `prefers-reduced-motion` disables non-essential animations |
| ✅ Text resizable                            | All text in `rem`, layout reflows up to 200% zoom          |

---

## 14. Mobile & Touch Patterns

### 14.1 Touch Targets

| Size    | Usage                                                   |
| ------- | ------------------------------------------------------- |
| 44×44px | Minimum for all tappable elements (WCAG 2.1)            |
| 48×48px | Recommended — nav items, primary buttons, form controls |
| 8px     | Minimum spacing between adjacent tap targets            |

### 14.2 Mobile Adaptations

| Pattern    | Mobile Implementation                             |
| ---------- | ------------------------------------------------- |
| Modals     | Full-screen bottom sheets, slide up from bottom   |
| Navigation | Bottom tab bar (5 items max)                      |
| Tables     | Stacked card layout or horizontal scroll          |
| Actions    | Bottom-aligned primary actions ("sticky footer")  |
| Forms      | Single column, larger inputs (48px height)        |
| Font sizes | Body: 16px min (prevents iOS zoom), inputs: 16px+ |
| Spacing    | 16px screen edge margins, 12px element gaps       |

### 14.3 Gesture Support

| Gesture                    | Action                                        |
| -------------------------- | --------------------------------------------- |
| Tap                        | Primary action                                |
| Long press                 | Context menu / secondary actions              |
| Swipe left/right           | Quick actions on list items (archive, delete) |
| Pull down                  | Refresh content                               |
| Swipe down on bottom sheet | Dismiss                                       |

---

## 15. Design Tokens Reference (Tailwind)

### 15.1 Tailwind Config Color Tokens

```js
// tailwind.config.ts — colors.extend
{
  // === Brand Colors (Direct from Brand Kit) ===
  ivory: '#FFFFF0',
  ranger: '#13290B',
  bronze: '#D3863A',
  forest: '#229944',

  // === Brand Secondary Colors ===
  moonstone: '#5C9EAD',
  lapis: '#033F63',
  eggplant: '#420217',
  plum: '#8D3B72',
  auburn: '#AB2133',

  // === Primary Green Scale ===
  primary: {
    50:  '#F3F8E6',
    100: '#E3EED9',
    200: '#C4DCC0',
    300: '#A0C7A2',
    400: '#71AA7C',
    500: '#229944',  // Forest
    600: '#12722E',  // Brand Green
    700: '#125C24',
    800: '#134A1B',
    900: '#133B14',
    950: '#13320F',
  },

  // === Accent Bronze Scale ===
  accent: {
    50:  '#FDF9E7',
    100: '#FAF0DA',
    200: '#F4E1C3',
    300: '#EBC99E',
    400: '#E0AA71',
    500: '#D3863A',  // Bronze
    600: '#A36F2E',
    700: '#7D5C25',
    800: '#564A1B',
    900: '#363A13',
  },

  // === Secondary/Neutral Scale ===
  secondary: {
    50:  '#F8F9E9',
    100: '#F1F2E2',
    200: '#E0E3D2',
    300: '#CBD0BE',
    400: '#A1A994',
    500: '#7D8972',
    600: '#5F6D54',
    700: '#47583D',
    800: '#2F4326',
    900: '#1F3416',
    950: '#13290B',  // Ranger
  },

  // === Semantic ===
  success: { 50: '#F4FAE7', 100: '#E4F3DB', 200: '#C4E6C8', 400: '#3BAF5E', 500: '#229944', 600: '#1B7F38', 700: '#1C6C2D' },
  warning: { 50: '#FDF9E7', 100: '#FAF0DA', 200: '#F9DFB2', 400: '#E0A95A', 500: '#D3863A', 600: '#A36F2E', 700: '#7D5C25' },
  danger:  { 50: '#FBF4E7', 100: '#F5E4D9', 200: '#F0C5C1', 400: '#D4505A', 500: '#C43842', 600: '#AB2133', 700: '#762425' },
  info:    { 50: '#F7FAED', 100: '#EBF3E8', 200: '#C3DBE5', 400: '#7DB9C7', 500: '#5C9EAD', 600: '#467B7C', 700: '#033F63' },
}
```

### 15.2 Tailwind Config Font Families

```js
// tailwind.config.ts — fontFamily
{
  display: ['var(--font-philosopher)', 'Georgia', 'Times New Roman', 'serif'],
  sans: ['var(--font-roboto)', 'Helvetica Neue', 'Arial', 'sans-serif'],
  mono: ['var(--font-roboto-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
}
```

### 15.3 CSS Custom Properties

```css
:root {
  /* Brand Colors */
  --color-green: #12722e;
  --color-ivory: #fffff0;
  --color-bronze: #d3863a;
  --color-ranger: #13290b;
  --color-forest: #229944;

  /* Brand Secondary */
  --color-moonstone: #5c9ead;
  --color-lapis: #033f63;
  --color-eggplant: #420217;
  --color-plum: #8d3b72;
  --color-auburn: #ab2133;

  /* Font Families */
  --font-display: var(--font-philosopher), Georgia, 'Times New Roman', serif;
  --font-body: var(--font-roboto), 'Helvetica Neue', Arial, sans-serif;
  --font-mono: var(--font-roboto-mono), ui-monospace, SFMono-Regular, monospace;

  /* Surfaces */
  --surface-page: var(--color-ivory);
  --surface-card: #fffff0;
  --surface-overlay: rgba(19, 41, 11, 0.5);

  /* Focus Ring */
  --ring-focus: 0 0 0 4px rgba(18, 114, 46, 0.2);
}
```

---

## 16. Implementation Notes

### 16.1 Migration from Current Codebase

The current codebase uses `Inter` font and `#1B7B3D` as primary green. To align with brand guidelines:

| Change           | From                        | To                                             |
| ---------------- | --------------------------- | ---------------------------------------------- |
| Primary green    | `#1B7B3D`                   | `#12722E` (Brand Kit exact match)              |
| Display font     | Inter (all)                 | Philosopher (H1-H3) + Roboto (everything else) |
| Body font        | Inter                       | Roboto                                         |
| "White" surfaces | `#FFFFFF` everywhere        | `#FFFFF0` (Ivory) for page bg                  |
| "Black" text     | `#171717`                   | `#13290B` (Ranger) for primary text            |
| Accent color     | Generic warm gold `#D4A574` | `#D3863A` (Bronze)                             |
| Danger color     | `#DC2626` generic red       | `#AB2133` (Auburn) for brand alignment         |

### 16.2 Font Loading (Next.js Layout)

```tsx
// src/app/layout.tsx
import { Philosopher, Roboto, Roboto_Mono } from 'next/font/google';

const philosopher = Philosopher({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-philosopher',
  display: 'swap',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  display: 'swap',
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${philosopher.variable} ${roboto.variable} ${robotoMono.variable}`}>
      <body className="bg-ivory font-sans text-ranger antialiased">{children}</body>
    </html>
  );
}
```

### 16.3 Component Utility Classes (globals.css)

```css
@layer base {
  body {
    @apply bg-ivory font-sans text-ranger antialiased;
    font-feature-settings: 'cv02', 'cv03', 'cv04', 'cv11';
  }

  h1,
  h2,
  h3 {
    @apply font-display;
  }
  h1 {
    @apply text-4xl font-bold tracking-tight text-primary-600;
  }
  h2 {
    @apply text-3xl font-bold tracking-tight text-primary-600;
  }
  h3 {
    @apply text-2xl font-normal text-primary-600;
  }
  h4 {
    @apply text-xl font-medium text-bronze;
  }
  h5 {
    @apply text-lg font-medium text-bronze;
  }
  h6 {
    @apply text-base font-medium text-bronze;
  }
  .caption,
  .footnote,
  .helper-text {
    @apply text-xs font-light text-forest;
  }
}
```

### 16.4 File Structure

```
src/
├── styles/
│   ├── design-tokens.ts     # All tokens as TypeScript constants
│   └── design-system.ts     # Color palettes, semantic tokens
├── app/
│   ├── globals.css           # Tailwind base/components/utilities + global cursor rules
│   ├── layout.tsx            # Font loading (Philosopher + Roboto), root styles
│   └── ui-kit/page.tsx       # Live UI Kit showcase (35 components, public route)
├── components/
│   └── ui/                   # All design system components (20 files)
│       ├── avatar.tsx        # Avatar, AvatarGroup (with status indicators)
│       ├── badge.tsx         # Badge, StatusBadge, PriorityBadge
│       ├── button.tsx        # Button (8 variants, 7 sizes, CVA)
│       ├── card.tsx          # Card, CardHeader, CardTitle, CardContent
│       ├── checkbox.tsx      # Checkbox with label
│       ├── container.tsx     # Layout wrapper (max-width + padding)
│       ├── dialog.tsx        # Dialog/Modal (Radix, 90% Ranger overlay)
│       ├── dropdown-menu.tsx # Dropdown menu (Radix)
│       ├── input.tsx         # Input (default, error, disabled states)
│       ├── link.tsx          # TextLink (4 variants), CardLink (2 variants)
│       ├── loading.tsx       # Spinner, Skeleton, FullPageLoader
│       ├── nav-link.tsx      # NavLink, NavGroup, Breadcrumbs, MobileNav
│       ├── page-header.tsx   # PageHeader, PageSection, EmptyState, StatCard
│       ├── select.tsx        # Select, SelectField, Listbox (Radix)
│       ├── switch.tsx        # Toggle switch
│       ├── table.tsx         # Table, TableHeader, TableBody, etc.
│       ├── tabs.tsx          # Tabs (underline, default, pills variants)
│       ├── textarea.tsx      # Textarea (default, error, disabled)
│       ├── toast.tsx         # Toast notifications
│       ├── tooltip.tsx       # Tooltip, SimpleTooltip (Radix)
│       └── index.ts          # Barrel exports
└── lib/
    └── cn.ts                 # clsx + tailwind-merge utility
```

### 16.5 Global CSS Rules

The following rules are enforced in `globals.css` base layer:

```css
/* All buttons/links get pointer cursor automatically */
button,
[role='button'] {
  cursor: pointer;
}
button:disabled,
[role='button'][aria-disabled='true'] {
  cursor: not-allowed;
}
a {
  cursor: pointer;
}

/* h1-h3 use Philosopher (font-display), brand green */
h1,
h2,
h3 {
  @apply font-display;
}
h1 {
  @apply text-4xl font-bold tracking-tight text-primary-600;
}

/* h4-h6 use Roboto (font-sans), brand bronze */
h4 {
  @apply text-xl font-medium text-bronze;
}

/* Body uses Ranger text on Ivory background */
body {
  @apply bg-ivory font-sans text-ranger antialiased;
}
```

> **Important:** Do not add `text-secondary-900` to h1-h3 elements. The base styles apply `text-primary-600` (brand green) automatically. If you need a dark heading, use h4-h6 instead.

---

## 17. Changelog

| Version | Date       | Changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **3.1** | 2026-02-18 | UI Kit page expanded to 35 components; global cursor-pointer rule for all buttons/links; h1-h3 headings enforced brand green (removed text-secondary-900 overrides from 22 pages); dialog overlay updated to 90% Ranger opacity; added TextLink, CardLink, PageHeader, Breadcrumbs, Button Variants, Button Loading, Input Error/Disabled, Select Disabled cards; Badge secondary variant added; documentation updated with file structure, global CSS rules, component inventory |
| **3.0** | 2026-02-18 | Brand-aligned overhaul: adopted Philosopher + Roboto fonts per brand kit; updated primary green to `#12722E`; added Ivory, Bronze, Ranger brand neutrals; added full secondary palette (Moonstone, Lapis, Eggplant, Plum, Auburn); added brand voice UI copy guidelines; added dark mode token mapping; comprehensive component specs with brand color integration; migration guide from v2.0                                                                                     |
| 2.0     | 2026-01-XX | Initial web design system with Inter font, generic green palette, component library setup                                                                                                                                                                                                                                                                                                                                                                                         |
| 1.0     | 2024-09-30 | Original brand guidelines document (Brand Kit PDF)                                                                                                                                                                                                                                                                                                                                                                                                                                |

---

## Appendix A: Brand Kit Quick Reference

**Tagline:** _"Empowering people to thrive at work and in life."_

**Brand Personality:** Compassionate · Empowering · Professional · Reliable · Supportive · Inclusive

**Brand Voice Tone:**

- _Functional:_ Clear, direct, action-oriented, professional
- _Compassionate:_ Empathetic, warm, encouraging, respectful

**Logo Rules:**

- Primary (full) logo for general use; Emblem when space is limited
- Only in Green (#12722E) or Ivory (#FFFFF0) depending on background
- Minimum height: 30px (include right leaf in measurement)
- Clear space: determined by "w" width unit
- Never alter, rotate, distort, add effects, or use old versions
- Amaranth typeface is **exclusively** for the logo — never use elsewhere

---

> **For questions or brand approval:** Contact Business Development Team  
> **Document Owner:** Engineering + Design  
> **Contact:** mariel.caacoy@powervisioneap.com
