'use client';

/**
 * PowerVision EAP — Brand Approval Page
 * ─────────────────────────────────────────────────────────────
 * Client-facing design presentation for executive / HR stakeholder
 * sign-off. Uses real UI components from @/components/ui.
 *
 * Route:   /brand-review  (public — no auth required)
 * Phase:   1 of 8
 * ─────────────────────────────────────────────────────────────
 */

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  Badge,
  StatusBadge,
  Button,
  Card,
  CardContent,
  Input,
  Textarea,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectField,
  StatCard,
} from '@/components/ui';

// ─────────────────────────────────────────────────
// Inline SVG Icon Mark (checkmark in rounded square)
// ─────────────────────────────────────────────────
function LogoMark({ size = 10, dark = false }: { size?: number; dark?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-600/25 ${dark ? 'ring-2 ring-ivory/20' : ''}`}
      style={{ width: `${size * 4}px`, height: `${size * 4}px` }}
    >
      <svg
        style={{ width: `${size * 4 * 0.5}px`, height: `${size * 4 * 0.5}px` }}
        className="text-ivory"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────────
// Section Heading helper — mirrors ui-kit pattern
// with optional bronze group subhead
// ─────────────────────────────────────────────────
function SectionHeading({
  id,
  label,
  description,
  group,
}: {
  id: string;
  label: string;
  description?: string;
  group?: string;
}) {
  return (
    <div id={id} className="mb-6 scroll-mt-20 sm:mb-8">
      {group && (
        <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-bronze">{group}</p>
      )}
      <h2 className="font-display text-xl font-bold text-primary-600 sm:text-2xl">{label}</h2>
      {description && <p className="mt-1 text-sm text-secondary-500">{description}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────
// Colour swatch data — NO hex codes shown to client
// ─────────────────────────────────────────────────
const primarySwatches = [
  {
    name: 'Brand Green',
    desc: 'Primary actions, links, and brand identity',
    cls: 'bg-primary-600',
  },
  {
    name: 'Ivory',
    desc: 'Page background — warm, eye-friendly white',
    cls: 'bg-ivory border-2 border-secondary-200',
  },
  { name: 'Bronze', desc: 'Subheadings and accent highlight elements', cls: 'bg-bronze' },
  { name: 'Ranger', desc: 'Headlines and deep contrast body text', cls: 'bg-ranger' },
  { name: 'Forest', desc: 'Success states and positive indicators', cls: 'bg-forest' },
];

const supportingSwatches = [
  { name: 'Moonstone', desc: 'Statistics, icons, and data visualisation', cls: 'bg-moonstone' },
  { name: 'Lapis', desc: 'Deep blue accent for reports and analytics', cls: 'bg-lapis' },
  { name: 'Plum', desc: 'Category labels and secondary badges', cls: 'bg-plum' },
];

const statusSwatches = [
  {
    name: 'Success',
    desc: 'Completed sessions, resolved cases',
    dot: 'bg-forest',
    cls: 'bg-success-50',
    textCls: 'text-success-700',
    border: 'border-success-100',
  },
  {
    name: 'Caution',
    desc: 'Pending approvals, follow-up required',
    dot: 'bg-bronze',
    cls: 'bg-warning-50',
    textCls: 'text-warning-700',
    border: 'border-warning-100',
  },
  {
    name: 'Critical',
    desc: 'Urgent cases, safety concerns, deadlines',
    dot: 'bg-auburn',
    cls: 'bg-danger-50',
    textCls: 'text-danger-600',
    border: 'border-danger-100',
  },
];

// ─────────────────────────────────────────────────
// TOC items
// ─────────────────────────────────────────────────
const TOC = [
  { id: 'hero', label: 'Introduction', group: 'Introduction' },
  { id: 'colours', label: 'Brand Colours', group: 'Brand' },
  { id: 'typography', label: 'Typography', group: 'Brand' },
  { id: 'components', label: 'Key Components', group: 'Experience' },
  { id: 'dashboard', label: 'Dashboard Preview', group: 'Experience' },
  { id: 'mobile', label: 'Mobile Experience', group: 'Experience' },
  { id: 'voice', label: 'Brand Voice', group: 'Experience' },
  { id: 'roadmap', label: "What We're Building", group: 'Roadmap' },
  { id: 'footer', label: 'Contact', group: 'Roadmap' },
];

const TOC_GROUPS = ['Introduction', 'Brand', 'Experience', 'Roadmap'];

// ─────────────────────────────────────────────────
// Mock dashboard data — statusKey matches StatusBadge
// ─────────────────────────────────────────────────
const dashboardRows = [
  {
    name: 'Maria Santos',
    company: 'Acme Corp',
    status: 'Active',
    statusKey: 'active' as const,
    type: 'Individual',
    counselor: 'Dr. Reyes',
    date: 'Feb 20, 2026',
  },
  {
    name: 'James Cruz',
    company: 'GlobalTech',
    status: 'Pending',
    statusKey: 'pending' as const,
    type: 'Couple',
    counselor: 'Dr. Santos',
    date: 'Feb 19, 2026',
  },
  {
    name: 'Ana Lim',
    company: 'PhilHealth',
    status: 'Completed',
    statusKey: 'completed' as const,
    type: 'Group',
    counselor: 'Dr. Garcia',
    date: 'Feb 18, 2026',
  },
  {
    name: 'Roberto Tan',
    company: 'Smart Corp',
    status: 'Urgent',
    statusKey: 'urgent' as const,
    type: 'Crisis',
    counselor: 'Dr. Cruz',
    date: 'Feb 23, 2026',
  },
];

// ─────────────────────────────────────────────────
// Brand Voice pairs
// ─────────────────────────────────────────────────
const voicePairs = [
  { before: 'No data found.', after: "No sessions scheduled yet. Let's get started." },
  { before: 'Error: Invalid input.', after: 'Please enter a valid email address.' },
  { before: 'Submit', after: 'Save Changes' },
  { before: 'Operation complete.', after: 'Session notes saved successfully.' },
];

// ─────────────────────────────────────────────────
// Phase roadmap cards
// ─────────────────────────────────────────────────
const phases = [
  {
    num: 1,
    title: 'Foundation',
    items: [
      'User management',
      'Secure staff login',
      'Staff permission levels',
      'Activity records & compliance trail',
    ],
    badge: 'In Progress',
    badgeVariant: 'gradient' as const,
    cardCls: 'border-primary-200 bg-primary-50/60',
    highlight: true,
  },
  {
    num: 2,
    title: 'Core Operations',
    items: ['Case management', 'Employee directory', 'Session tracking', 'Notes & history'],
    badge: 'Up Next',
    badgeVariant: 'outline' as const,
    badgeClassName: 'bg-bronze text-ivory border-bronze',
    cardCls: 'border-secondary-200 bg-ivory',
    highlight: false,
  },
  {
    num: 3,
    title: 'Clinical Tools',
    items: ['Provider management', 'Session scheduling', 'Assessments', 'Safety planning'],
    badge: 'Planned',
    badgeVariant: 'secondary' as const,
    cardCls: 'border-secondary-200 bg-ivory',
    highlight: false,
  },
  {
    num: 4,
    title: 'Advanced Features',
    items: [
      'Reports & analytics',
      'Call centre link-up',
      'Critical case alerts',
      'Cloud platform connectivity',
    ],
    badge: 'Planned',
    badgeVariant: 'secondary' as const,
    cardCls: 'border-secondary-200 bg-ivory',
    highlight: false,
  },
];

// ═══════════════════════════════════════════
// Main Page
// ═══════════════════════════════════════════
export default function BrandReviewPage() {
  const [activeSection, setActiveSection] = useState('hero');
  const isScrolling = useRef(false);

  // Scroll-spy
  useEffect(() => {
    const sectionIds = TOC.map((t) => t.id);
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry && entry.isIntersecting && !isScrolling.current) {
            setActiveSection(id);
          }
        },
        { rootMargin: '-20% 0px -70% 0px', threshold: 0 },
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const scrollTo = (id: string) => {
    isScrolling.current = true;
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      isScrolling.current = false;
    }, 800);
  };

  return (
    <div className="min-h-screen bg-ivory">
      {/* ═══════════════════════════════════════════
          STICKY HEADER
      ═══════════════════════════════════════════ */}
      <header className="sticky top-0 z-40 border-b-2 border-secondary-100 bg-ivory/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <LogoMark size={9} />
            <div>
              <p className="font-display text-base font-bold text-primary-600 sm:text-lg">
                PowerVision EAP
              </p>
              <p className="text-xs text-secondary-500">Design Preview · Draft 1</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" size="sm" className="hidden sm:inline-flex">
              February 2026
            </Badge>
            <Badge
              variant="outline"
              size="sm"
              className="border-bronze/30 bg-bronze/10 font-semibold text-bronze"
            >
              For Review
            </Badge>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════
          TWO-COLUMN LAYOUT
      ═══════════════════════════════════════════ */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* ─── STICKY SIDEBAR TOC ─── */}
        <aside className="hidden shrink-0 xl:block xl:w-60 2xl:w-64">
          <div className="sticky top-[73px] max-h-[calc(100vh-73px)] overflow-y-auto px-4 py-8 pr-2">
            <nav aria-label="Brand review sections">
              {TOC_GROUPS.map((group) => {
                const items = TOC.filter((t) => t.group === group);
                return (
                  <div key={group} className="mb-5">
                    <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-bronze">
                      {group}
                    </p>
                    <ul className="space-y-0.5">
                      {items.map((item) => (
                        <li key={item.id}>
                          <button
                            onClick={() => scrollTo(item.id)}
                            className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-all duration-150 ${
                              activeSection === item.id
                                ? 'bg-primary-50 font-semibold text-primary-700'
                                : 'text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900'
                            }`}
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* ─── MAIN CONTENT ─── */}
        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8 xl:pr-8">
          {/* ═══════════════════════════════════════════
              SECTION 1: HERO / COVER — full-bleed via negative margins
          ═══════════════════════════════════════════ */}
          <section
            id="hero"
            className="-mx-4 -mt-8 mb-14 scroll-mt-20 bg-ranger px-6 py-24 sm:-mx-6 sm:-mt-12 sm:mb-20 sm:px-12 sm:py-32 lg:-mx-8 lg:px-20 xl:-mr-8"
          >
            <div className="mx-auto max-w-3xl text-center">
              {/* Logo mark */}
              <div className="mb-8 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-600/20 ring-2 ring-ivory/10">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-xl shadow-primary-900/30">
                    <svg
                      className="h-8 w-8 text-ivory"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Logo image — actual brand wordmark */}
              <div className="mb-4 flex justify-center">
                <Image
                  src="/images/logo.png"
                  alt="PowerVision EAP"
                  width={220}
                  height={60}
                  className="h-auto w-48 object-contain opacity-90 sm:w-56"
                />
              </div>

              <h1 className="font-display text-3xl font-bold leading-tight text-ivory sm:text-4xl lg:text-5xl">
                Empowering people to thrive
                <br className="hidden sm:block" /> at work and in life.
              </h1>
              <p className="mt-4 font-display text-lg text-ivory/70 sm:text-xl">
                PowerVision EAP — Design Preview
              </p>
              <p className="mt-3 text-base text-ivory/50 sm:text-lg">
                For your review and feedback before we continue building.
              </p>

              {/* Version badges */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Badge
                  variant="outline"
                  size="sm"
                  className="border-ivory/20 bg-transparent px-4 py-1.5 text-ivory/70"
                >
                  Draft 1 · February 2026
                </Badge>
                <Badge
                  variant="outline"
                  size="sm"
                  className="border-primary-400/40 bg-primary-600/20 px-4 py-1.5 text-primary-300"
                >
                  Phase 1 of 8 · In Progress
                </Badge>
              </div>

              {/* Descriptive paragraph */}
              <p className="mx-auto mt-10 max-w-xl text-sm leading-relaxed text-ivory/60">
                This document presents the visual direction for the PowerVision EAP case management
                platform — colours, typography, components, and user experience — for your review
                and feedback before we continue building.
              </p>

              {/* Scroll indicator */}
              <div className="mt-14 flex justify-center">
                <Button
                  variant="ghost"
                  onClick={() => scrollTo('colours')}
                  className="flex flex-col items-center gap-2 text-ivory/40 hover:bg-transparent hover:text-ivory/70"
                  aria-label="Scroll to Brand Colours"
                >
                  <span className="text-xs font-medium uppercase tracking-widest">
                    Scroll to explore
                  </span>
                  <svg
                    className="h-5 w-5 animate-bounce"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </Button>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 2: BRAND COLOURS
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="colours"
              label="Brand Colours"
              description="A purposeful palette drawn from nature — grounded, trustworthy, and warm."
              group="Brand"
            />

            <div className="mx-auto max-w-5xl">
              {/* Primary Palette */}
              <div>
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Primary Palette
                </h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {primarySwatches.map((s) => (
                    <Card key={s.name} className="overflow-hidden shadow-card">
                      <div className={`h-28 w-full ${s.cls}`} />
                      <CardContent className="p-3">
                        <p className="text-sm font-semibold text-secondary-900">{s.name}</p>
                        <p className="mt-0.5 text-xs text-secondary-500">{s.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Supporting Colours */}
              <div className="mt-10">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Supporting Colours
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {supportingSwatches.map((s) => (
                    <Card key={s.name} className="overflow-hidden shadow-card">
                      <div className={`h-28 w-full ${s.cls}`} />
                      <CardContent className="p-3">
                        <p className="text-sm font-semibold text-secondary-900">{s.name}</p>
                        <p className="mt-0.5 text-xs text-secondary-500">{s.desc}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Status Colours */}
              <div className="mt-10">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Status Colours
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {statusSwatches.map((s) => (
                    <div
                      key={s.name}
                      className={`flex items-start gap-4 rounded-2xl border-2 ${s.border} ${s.cls} p-5`}
                    >
                      <div className={`mt-0.5 h-3 w-3 flex-shrink-0 rounded-full ${s.dot}`} />
                      <div>
                        <p className={`text-sm font-semibold ${s.textCls}`}>{s.name}</p>
                        <p className="mt-0.5 text-xs text-secondary-600">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Colour philosophy callout */}
              <Card className="mt-10 border-primary-100 bg-primary-50/50">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-primary-800">Why these colours?</p>
                      <p className="mt-1 text-sm text-secondary-600">
                        The palette is rooted in Brand Green — a calming, growth-oriented hue that
                        signals wellbeing and trust. Ivory replaces cold white to create a warm,
                        readable environment for extended daily use. Bronze provides a premium
                        accent without competing with the primary brand colour.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 3: TYPOGRAPHY
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="typography"
              label="Typography"
              description="Two complementary typefaces — one with character, one built for clarity."
              group="Brand"
            />

            <div className="mx-auto max-w-5xl">
              {/* Hero specimen */}
              <Card className="border-primary-100 bg-primary-50/30">
                <CardContent className="px-8 py-10 text-center">
                  <p className="font-display text-3xl font-bold leading-tight text-primary-600 sm:text-4xl lg:text-5xl">
                    Empowering people to thrive
                    <br className="hidden sm:block" /> at work and in life.
                  </p>
                </CardContent>
              </Card>

              {/* Heading hierarchy */}
              <Card className="mt-8">
                <CardContent className="space-y-4 p-6">
                  <div>
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-secondary-400">
                      Display Heading
                    </p>
                    <p className="font-display text-4xl font-bold text-primary-600">
                      Case Management
                    </p>
                  </div>
                  <div className="border-t-2 border-secondary-100 pt-4">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-secondary-400">
                      Section Heading
                    </p>
                    <p className="font-display text-2xl font-bold text-primary-600">
                      Session Details
                    </p>
                  </div>
                  <div className="border-t-2 border-secondary-100 pt-4">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-secondary-400">
                      Sub-heading
                    </p>
                    <p className="font-display text-xl text-primary-600">Employee Overview</p>
                  </div>
                  <div className="border-t-2 border-secondary-100 pt-4">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-secondary-400">
                      Body Text
                    </p>
                    <p className="text-base leading-relaxed text-secondary-700">
                      Our Employee Assistance Programme provides confidential counselling and
                      support services to employees and their immediate family members. Sessions are
                      available face-to-face, via video, or by telephone — whichever works best for
                      the individual.
                    </p>
                  </div>
                  <div className="border-t-2 border-secondary-100 pt-4">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-secondary-400">
                      Supporting Text
                    </p>
                    <p className="text-sm text-secondary-500">
                      Session notes are accessible only to assigned counselors. Last updated Feb 20,
                      2026.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Before / After comparison */}
              <div className="mt-8">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Before &amp; After
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Before */}
                  <Card variant="outlined" className="border-secondary-200 bg-secondary-50">
                    <CardContent className="p-6">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary-300 text-xs font-bold text-secondary-700">
                          ✕
                        </span>
                        <p className="text-xs font-semibold uppercase tracking-wider text-secondary-500">
                          Generic System Font
                        </p>
                      </div>
                      <div style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
                        <p className="text-2xl font-bold text-secondary-800">Case Management</p>
                        <p className="mt-2 text-sm text-secondary-600">
                          Manage and track all employee assistance cases. Sessions available for
                          counselling support.
                        </p>
                        <div className="mt-3 flex gap-2">
                          <span className="rounded-xl border-2 border-secondary-200 px-2 py-0.5 text-xs text-secondary-600">
                            Submit
                          </span>
                          <span className="rounded-xl border-2 border-secondary-200 px-2 py-0.5 text-xs text-secondary-600">
                            Cancel
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* After */}
                  <Card className="border-primary-200 bg-primary-50/40">
                    <CardContent className="p-6">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-ivory">
                          ✓
                        </span>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">
                          Brand Typography
                        </p>
                      </div>
                      <p className="font-display text-2xl font-bold text-primary-600">
                        Case Management
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-secondary-700">
                        Manage and track all employee assistance cases. Sessions available for
                        counselling support.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <Button variant="primary" size="xs">
                          Save Changes
                        </Button>
                        <Button variant="outline" size="xs">
                          Cancel
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 4: KEY COMPONENTS
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="components"
              label="Key Components"
              description="The building blocks of every screen — consistent, accessible, and brand-aligned."
              group="Experience"
            />

            <div className="mx-auto max-w-5xl">
              {/* Stat Cards */}
              <div>
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Statistics at a Glance
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <StatCard
                    label="Active Cases"
                    value="24"
                    change="↑ 3 from last month"
                    changeType="positive"
                    icon={
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                        />
                      </svg>
                    }
                  />
                  <StatCard
                    label="Sessions This Month"
                    value="147"
                    change="↑ 12% vs. previous month"
                    changeType="positive"
                    icon={
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    }
                  />
                  <StatCard
                    label="Completion Rate"
                    value="89%"
                    change="Above 85% target"
                    changeType="positive"
                    icon={
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    }
                  />
                </div>
              </div>

              {/* Sample case card */}
              <div className="mt-10">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Case Record Card
                </h3>
                <Card className="shadow-card">
                  <CardContent className="p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-50 font-display text-lg font-bold text-primary-600">
                          MS
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-display text-lg font-bold text-secondary-900">
                              Maria Santos
                            </p>
                            <StatusBadge status="active" />
                            <Badge variant="secondary" size="sm">
                              Standard
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-secondary-500">
                            Finance · Acme Corp · Referred Feb 15, 2026
                          </p>
                          <p className="mt-1 text-xs text-secondary-400">
                            Counselor: Dr. Ana Reyes · Next session: Feb 28, 2026
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="primary" size="sm">
                          View Details
                        </Button>
                        <Button variant="outline" size="sm">
                          Add Note
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Schedule a Session form */}
              <div className="mt-10">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Schedule a Session
                </h3>
                <Card className="shadow-card">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input label="Full Name" type="text" defaultValue="Maria Santos" readOnly />
                        <Input
                          label="Email Address"
                          type="email"
                          defaultValue="maria@acmecorp.com"
                          readOnly
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <SelectField label="Session Type">
                          <Select defaultValue="Individual">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Individual">Individual</SelectItem>
                              <SelectItem value="Couple">Couple</SelectItem>
                              <SelectItem value="Group">Group</SelectItem>
                            </SelectContent>
                          </Select>
                        </SelectField>
                        <Input
                          label="Preferred Date"
                          type="date"
                          defaultValue="2026-02-28"
                          readOnly
                        />
                      </div>
                      <Textarea
                        label="Additional Notes"
                        defaultValue="Prefer morning sessions. Comfortable with video sessions."
                        readOnly
                        textareaSize="sm"
                      />
                      <div className="flex gap-3 pt-1">
                        <Button variant="primary">Schedule Session</Button>
                        <Button variant="outline">Cancel</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Button Showcase */}
              <div className="mt-10">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Button Styles
                </h3>
                <Card className="shadow-card">
                  <CardContent className="p-6">
                    <div className="flex flex-wrap gap-4">
                      <div className="flex flex-col items-center gap-2">
                        <Button variant="primary">Save Changes</Button>
                        <span className="text-xs text-secondary-400">Primary Action</span>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <Button variant="outline">Cancel</Button>
                        <span className="text-xs text-secondary-400">Secondary Action</span>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <Button variant="danger">Archive</Button>
                        <span className="text-xs text-secondary-400">Danger Action</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Status badges */}
              <div className="mt-10">
                <h3 className="mb-4 font-display text-lg font-bold text-secondary-900">
                  Status Indicators
                </h3>
                <Card className="shadow-card">
                  <CardContent className="p-6">
                    <div className="flex flex-wrap gap-3">
                      <StatusBadge status="active" />
                      <StatusBadge status="pending" />
                      <StatusBadge status="completed" />
                      <StatusBadge status="closed" />
                      <StatusBadge status="urgent" />
                      <Badge variant="info" size="sm">
                        In Review
                      </Badge>
                      <Badge
                        variant="outline"
                        size="sm"
                        className="border-plum/30 bg-plum/10 text-plum"
                      >
                        Group
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 5: DASHBOARD PREVIEW
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="dashboard"
              label="Dashboard Preview"
              description="This is what your case management screen will look like."
              group="Experience"
            />

            <div className="mx-auto max-w-5xl">
              {/* Browser-frame mock */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-200 shadow-xl">
                {/* Browser chrome */}
                <div className="flex items-center gap-2 border-b-2 border-secondary-200 bg-secondary-100 px-4 py-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-auburn/70" />
                    <div className="h-3 w-3 rounded-full bg-bronze/70" />
                    <div className="h-3 w-3 rounded-full bg-forest/70" />
                  </div>
                  <div className="ml-3 flex-1 rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-1 text-center text-xs text-secondary-400">
                    powervision.app/dashboard/cases
                  </div>
                </div>

                {/* App layout */}
                <div className="flex min-h-[480px]">
                  {/* Sidebar */}
                  <div className="w-48 flex-shrink-0 bg-ranger px-3 py-4">
                    <div className="mb-5 flex items-center gap-2 px-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary-600">
                        <svg
                          className="h-4 w-4 text-ivory"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                      <p className="font-display text-sm font-bold text-ivory">PowerVision</p>
                    </div>
                    {[
                      { icon: 'M3 7h18M3 12h18M3 17h18', label: 'Dashboard', active: false },
                      {
                        icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
                        label: 'Employees',
                        active: false,
                      },
                      {
                        icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                        label: 'Cases',
                        active: true,
                      },
                      {
                        icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                        label: 'Sessions',
                        active: false,
                      },
                      {
                        icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
                        label: 'Providers',
                        active: false,
                      },
                      {
                        icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
                        label: 'Reports',
                        active: false,
                      },
                      {
                        icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
                        label: 'Settings',
                        active: false,
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`mb-0.5 flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm ${
                          item.active
                            ? 'bg-primary-600/25 font-semibold text-ivory'
                            : 'text-secondary-400 hover:bg-ivory/5 hover:text-ivory/80'
                        }`}
                      >
                        <svg
                          className="h-4 w-4 flex-shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d={item.icon}
                          />
                        </svg>
                        {item.label}
                      </div>
                    ))}
                  </div>

                  {/* Main content */}
                  <div className="flex-1 overflow-hidden bg-ivory p-5">
                    {/* Page header */}
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-xl font-bold text-primary-600">
                          Case Management
                        </h3>
                        <p className="text-xs text-secondary-500">
                          Manage and track all employee assistance cases
                        </p>
                      </div>
                      <Button variant="primary" size="xs">
                        + New Case
                      </Button>
                    </div>

                    {/* Mini stat cards */}
                    <div className="mb-4 grid grid-cols-3 gap-3">
                      {[
                        { label: 'Active Cases', value: '24', color: 'text-primary-600' },
                        { label: 'Sessions Today', value: '8', color: 'text-bronze' },
                        { label: 'Pending Review', value: '3', color: 'text-danger-600' },
                      ].map((s) => (
                        <div
                          key={s.label}
                          className="rounded-xl border-2 border-secondary-100 bg-ivory p-3"
                        >
                          <p className={`font-display text-xl font-bold ${s.color}`}>{s.value}</p>
                          <p className="text-xs text-secondary-500">{s.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-xl border-2 border-secondary-100">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                            {['Name', 'Company', 'Status', 'Type', 'Counselor', 'Updated'].map(
                              (h) => (
                                <th
                                  key={h}
                                  className="px-3 py-2 text-left font-semibold text-secondary-600"
                                >
                                  {h}
                                </th>
                              ),
                            )}
                          </tr>
                        </thead>
                        <tbody>
                          {dashboardRows.map((row) => (
                            <tr
                              key={row.name}
                              className="border-b-2 border-secondary-100 transition-colors last:border-b-0 hover:bg-secondary-50/50"
                            >
                              <td className="px-3 py-2.5 font-medium text-secondary-900">
                                {row.name}
                              </td>
                              <td className="px-3 py-2.5 text-secondary-600">{row.company}</td>
                              <td className="px-3 py-2.5">
                                <StatusBadge status={row.statusKey} />
                              </td>
                              <td className="px-3 py-2.5 text-secondary-600">{row.type}</td>
                              <td className="px-3 py-2.5 text-secondary-600">{row.counselor}</td>
                              <td className="px-3 py-2.5 text-secondary-400">{row.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-secondary-400">
                ↑ Simulated preview — all data shown is fictional
              </p>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 6: MOBILE VIEW
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="mobile"
              label="Mobile Experience"
              description="The platform is fully responsive — designed for both desktop and on-the-go use."
              group="Experience"
            />

            <div className="mx-auto max-w-5xl">
              {/* Three phone mockups */}
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                {/* Phone 1 — Home / Dashboard */}
                <div className="flex flex-col items-center">
                  {/* phone-bezel: border-4 is a deliberate exception for the physical-device mockup aesthetic */}
                  <div className="w-44 overflow-hidden rounded-[2rem] border-4 border-secondary-800 bg-secondary-900">
                    {/* Status bar */}
                    <div className="flex items-center justify-between bg-secondary-900 px-4 py-1.5">
                      <span className="text-[10px] font-medium text-ivory/60">9:41</span>
                      <div className="flex items-center gap-1">
                        <svg
                          className="h-2.5 w-2.5 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 00-6 0zm-4-4l2 2a7.074 7.074 0 0110 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
                        </svg>
                        <svg
                          className="h-2.5 w-2.5 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect x="17" y="4" width="4" height="16" rx="1" />
                          <rect x="11" y="8" width="4" height="12" rx="1" />
                          <rect x="5" y="12" width="4" height="8" rx="1" />
                        </svg>
                        <svg
                          className="h-3 w-3 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect
                            x="2"
                            y="7"
                            width="18"
                            height="10"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1"
                            fill="none"
                          />
                          <rect x="4" y="9" width="10" height="6" rx="1" />
                          <rect x="21" y="10" width="2" height="4" rx="0.5" />
                        </svg>
                      </div>
                    </div>
                    {/* Content area */}
                    <div className="bg-ivory px-3 py-3">
                      {/* static demo content */}
                      <p className="font-display text-sm font-bold text-secondary-900">
                        Good morning, Ana
                      </p>
                      <p className="mt-0.5 text-[10px] text-secondary-500">Monday, Feb 23</p>

                      {/* Mini stats */}
                      <div className="mt-2 space-y-1.5">
                        {[
                          { label: 'Active Cases', value: '12', color: 'text-primary-600' },
                          { label: 'Sessions Today', value: '4', color: 'text-bronze' },
                          { label: 'Pending', value: '2', color: 'text-danger-600' },
                        ].map((s) => (
                          <div
                            key={s.label}
                            className="flex items-center justify-between rounded-xl border-2 border-secondary-100 bg-ivory px-2.5 py-1.5"
                          >
                            <span className="text-[10px] text-secondary-500">{s.label}</span>
                            <span className={`font-display text-sm font-bold ${s.color}`}>
                              {s.value}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* My Cases Today */}
                      <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-secondary-400">
                        My Cases Today
                      </p>
                      <div className="mt-1.5 space-y-1.5">
                        {[
                          {
                            initials: 'MS',
                            name: 'Maria Santos',
                            company: 'Acme Corp',
                            status: 'active' as const,
                          },
                          {
                            initials: 'JC',
                            name: 'James Cruz',
                            company: 'GlobalTech',
                            status: 'pending' as const,
                          },
                          {
                            initials: 'AL',
                            name: 'Ana Lim',
                            company: 'PhilHealth',
                            status: 'completed' as const,
                          },
                        ].map((c) => (
                          <div
                            key={c.initials}
                            className="flex items-center gap-2 rounded-xl border-2 border-secondary-100 px-2.5 py-1.5"
                          >
                            <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50 text-[9px] font-bold text-primary-600">
                              {c.initials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[10px] font-semibold text-secondary-900">
                                {c.name}
                              </p>
                              <p className="truncate text-[9px] text-secondary-400">{c.company}</p>
                            </div>
                            <StatusBadge status={c.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Bottom nav */}
                    <div className="flex items-center justify-around border-t-2 border-secondary-100 bg-ivory px-1 py-2">
                      {[
                        {
                          icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
                          label: 'Home',
                          active: true,
                        },
                        {
                          icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                          label: 'Cases',
                          active: false,
                        },
                        {
                          icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                          label: 'Sessions',
                          active: false,
                        },
                        {
                          icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
                          label: 'Alerts',
                          active: false,
                        },
                        {
                          icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
                          label: 'Profile',
                          active: false,
                        },
                      ].map((nav) => (
                        <div key={nav.label} className="flex flex-col items-center gap-0.5">
                          <svg
                            className={`h-4 w-4 ${nav.active ? 'text-primary-600' : 'text-secondary-400'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d={nav.icon}
                            />
                          </svg>
                          <span
                            className={`text-[8px] font-medium ${nav.active ? 'text-primary-600' : 'text-secondary-400'}`}
                          >
                            {nav.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-center text-xs font-medium text-secondary-600">
                    Home Dashboard
                  </p>
                </div>

                {/* Phone 2 — Case List */}
                <div className="flex flex-col items-center">
                  {/* phone-bezel: border-4 is a deliberate exception for the physical-device mockup aesthetic */}
                  <div className="w-44 overflow-hidden rounded-[2rem] border-4 border-secondary-800 bg-secondary-900">
                    {/* Status bar */}
                    <div className="flex items-center justify-between bg-secondary-900 px-4 py-1.5">
                      <span className="text-[10px] font-medium text-ivory/60">9:41</span>
                      <div className="flex items-center gap-1">
                        <svg
                          className="h-2.5 w-2.5 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 00-6 0zm-4-4l2 2a7.074 7.074 0 0110 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
                        </svg>
                        <svg
                          className="h-2.5 w-2.5 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect x="17" y="4" width="4" height="16" rx="1" />
                          <rect x="11" y="8" width="4" height="12" rx="1" />
                          <rect x="5" y="12" width="4" height="8" rx="1" />
                        </svg>
                        <svg
                          className="h-3 w-3 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect
                            x="2"
                            y="7"
                            width="18"
                            height="10"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1"
                            fill="none"
                          />
                          <rect x="4" y="9" width="10" height="6" rx="1" />
                          <rect x="21" y="10" width="2" height="4" rx="0.5" />
                        </svg>
                      </div>
                    </div>
                    {/* Content area */}
                    <div className="bg-ivory px-3 py-3">
                      {/* Search bar */}
                      <div className="flex items-center gap-2">
                        <div className="flex flex-1 items-center gap-1.5 rounded-xl border-2 border-secondary-200 bg-ivory px-2.5 py-1.5">
                          <svg
                            className="h-3 w-3 text-secondary-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                          </svg>
                          <span className="text-[10px] text-secondary-400">Search cases…</span>
                        </div>
                        <div className="flex h-7 w-7 items-center justify-center rounded-xl border-2 border-secondary-200">
                          <svg
                            className="h-3 w-3 text-secondary-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                            />
                          </svg>
                        </div>
                      </div>

                      {/* Case cards */}
                      <div className="mt-3 space-y-2">
                        {[
                          {
                            initials: 'MS',
                            name: 'Maria Santos',
                            company: 'Acme Corp',
                            status: 'active' as const,
                            updated: '2h ago',
                          },
                          {
                            initials: 'JC',
                            name: 'James Cruz',
                            company: 'GlobalTech',
                            status: 'pending' as const,
                            updated: '5h ago',
                          },
                          {
                            initials: 'RT',
                            name: 'Roberto Tan',
                            company: 'Smart Corp',
                            status: 'urgent' as const,
                            updated: '1d ago',
                          },
                        ].map((c) => (
                          <div
                            key={c.initials}
                            className="rounded-xl border-2 border-secondary-100 px-2.5 py-2"
                          >
                            <div className="flex items-center gap-2">
                              <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary-50 text-[10px] font-bold text-primary-600">
                                {c.initials}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[11px] font-semibold text-secondary-900">
                                  {c.name}
                                </p>
                                <p className="truncate text-[9px] text-secondary-400">
                                  {c.company}
                                </p>
                              </div>
                              <StatusBadge status={c.status} />
                            </div>
                            <p className="mt-1 text-right text-[8px] text-secondary-400">
                              Updated {c.updated}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Bottom nav */}
                    <div className="flex items-center justify-around border-t-2 border-secondary-100 bg-ivory px-1 py-2">
                      {[
                        {
                          icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
                          label: 'Home',
                          active: false,
                        },
                        {
                          icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                          label: 'Cases',
                          active: true,
                        },
                        {
                          icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                          label: 'Sessions',
                          active: false,
                        },
                        {
                          icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
                          label: 'Alerts',
                          active: false,
                        },
                        {
                          icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
                          label: 'Profile',
                          active: false,
                        },
                      ].map((nav) => (
                        <div key={nav.label} className="flex flex-col items-center gap-0.5">
                          <svg
                            className={`h-4 w-4 ${nav.active ? 'text-primary-600' : 'text-secondary-400'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d={nav.icon}
                            />
                          </svg>
                          <span
                            className={`text-[8px] font-medium ${nav.active ? 'text-primary-600' : 'text-secondary-400'}`}
                          >
                            {nav.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-center text-xs font-medium text-secondary-600">
                    Case List
                  </p>
                </div>

                {/* Phone 3 — Schedule Session Form */}
                <div className="flex flex-col items-center">
                  {/* phone-bezel: border-4 is a deliberate exception for the physical-device mockup aesthetic */}
                  <div className="w-44 overflow-hidden rounded-[2rem] border-4 border-secondary-800 bg-secondary-900">
                    {/* Status bar */}
                    <div className="flex items-center justify-between bg-secondary-900 px-4 py-1.5">
                      <span className="text-[10px] font-medium text-ivory/60">9:41</span>
                      <div className="flex items-center gap-1">
                        <svg
                          className="h-2.5 w-2.5 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3a4.237 4.237 0 00-6 0zm-4-4l2 2a7.074 7.074 0 0110 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
                        </svg>
                        <svg
                          className="h-2.5 w-2.5 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect x="17" y="4" width="4" height="16" rx="1" />
                          <rect x="11" y="8" width="4" height="12" rx="1" />
                          <rect x="5" y="12" width="4" height="8" rx="1" />
                        </svg>
                        <svg
                          className="h-3 w-3 text-ivory/60"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <rect
                            x="2"
                            y="7"
                            width="18"
                            height="10"
                            rx="2"
                            stroke="currentColor"
                            strokeWidth="1"
                            fill="none"
                          />
                          <rect x="4" y="9" width="10" height="6" rx="1" />
                          <rect x="21" y="10" width="2" height="4" rx="0.5" />
                        </svg>
                      </div>
                    </div>
                    {/* Content area */}
                    <div className="bg-ivory px-3 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-secondary-400">
                        New Session
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold text-primary-600">
                        Schedule a Session
                      </p>

                      {/* Form fields */}
                      <div className="mt-3 space-y-2">
                        <div>
                          <p className="mb-0.5 text-[9px] font-medium text-secondary-500">
                            Full Name
                          </p>
                          <div className="rounded-xl border-2 border-secondary-200 bg-ivory px-2.5 py-2">
                            <span className="text-[10px] text-secondary-900">Maria Santos</span>
                          </div>
                        </div>
                        <div>
                          <p className="mb-0.5 text-[9px] font-medium text-secondary-500">
                            Session Type
                          </p>
                          <div className="flex items-center justify-between rounded-xl border-2 border-secondary-200 bg-ivory px-2.5 py-2">
                            <span className="text-[10px] text-secondary-900">Individual</span>
                            <svg
                              className="h-3 w-3 text-secondary-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <p className="mb-0.5 text-[9px] font-medium text-secondary-500">
                            Preferred Date
                          </p>
                          <div className="flex items-center justify-between rounded-xl border-2 border-secondary-200 bg-ivory px-2.5 py-2">
                            <span className="text-[10px] text-secondary-900">Feb 28, 2026</span>
                            <svg
                              className="h-3 w-3 text-secondary-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <p className="mb-0.5 text-[9px] font-medium text-secondary-500">Notes</p>
                          <div className="rounded-xl border-2 border-secondary-200 bg-ivory px-2.5 py-2">
                            <span className="text-[10px] text-secondary-400">
                              Prefer morning sessions…
                            </span>
                          </div>
                        </div>
                        <div className="rounded-xl bg-primary-600 py-2.5 text-center shadow-sm shadow-primary-600/25">
                          <span className="text-[11px] font-semibold text-ivory">
                            Schedule Session
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Bottom nav */}
                    <div className="flex items-center justify-around border-t-2 border-secondary-100 bg-ivory px-1 py-2">
                      {[
                        {
                          icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
                          label: 'Home',
                          active: false,
                        },
                        {
                          icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2',
                          label: 'Cases',
                          active: false,
                        },
                        {
                          icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                          label: 'Sessions',
                          active: true,
                        },
                        {
                          icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
                          label: 'Alerts',
                          active: false,
                        },
                        {
                          icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
                          label: 'Profile',
                          active: false,
                        },
                      ].map((nav) => (
                        <div key={nav.label} className="flex flex-col items-center gap-0.5">
                          <svg
                            className={`h-4 w-4 ${nav.active ? 'text-primary-600' : 'text-secondary-400'}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d={nav.icon}
                            />
                          </svg>
                          <span
                            className={`text-[8px] font-medium ${nav.active ? 'text-primary-600' : 'text-secondary-400'}`}
                          >
                            {nav.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-center text-xs font-medium text-secondary-600">
                    Schedule Session
                  </p>
                </div>
              </div>

              {/* Caption row — mobile design decisions */}
              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  {
                    icon: 'M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11',
                    label: '44px minimum touch targets',
                  },
                  { icon: 'M4 6h16M4 12h16M4 18h16', label: 'Single-column layouts' },
                  {
                    icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z',
                    label: 'Bottom nav for thumb reach',
                  },
                  {
                    icon: 'M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129',
                    label: '16px minimum font size',
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col items-center gap-2 rounded-2xl border-2 border-secondary-100 bg-ivory p-4 text-center"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
                      <svg
                        className="h-5 w-5 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d={item.icon}
                        />
                      </svg>
                    </div>
                    <p className="text-xs font-medium text-secondary-600">{item.label}</p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-center text-xs text-secondary-400">
                ↑ Simulated previews — responsive layouts adapt to all screen sizes
              </p>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 7: BRAND VOICE
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="voice"
              label="Brand Voice"
              description="How the product speaks to your users — human, clear, and encouraging."
              group="Experience"
            />

            <div className="mx-auto max-w-5xl">
              <div className="space-y-4">
                {/* Header row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-secondary-100 px-4 py-2 text-center text-xs font-semibold uppercase tracking-wider text-secondary-600">
                    ✕ Instead of…
                  </div>
                  <div className="rounded-xl bg-primary-50 px-4 py-2 text-center text-xs font-semibold uppercase tracking-wider text-primary-600">
                    ✓ We say…
                  </div>
                </div>

                {voicePairs.map((pair) => (
                  <div key={pair.before} className="grid grid-cols-2 gap-4">
                    <Card variant="outlined" className="border-secondary-200 bg-ivory">
                      <CardContent className="p-4">
                        <p className="text-sm text-secondary-500 line-through">{pair.before}</p>
                      </CardContent>
                    </Card>
                    <Card className="border-primary-200 bg-primary-50/50">
                      <CardContent className="p-4">
                        <p className="text-sm font-medium text-primary-800">{pair.after}</p>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>

              {/* Voice principles */}
              <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  {
                    path: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
                    title: 'Empathetic',
                    desc: 'We acknowledge the human side of every interaction.',
                  },
                  {
                    path: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z',
                    title: 'Clear',
                    desc: 'Plain language. No jargon. No confusion.',
                  },
                  {
                    path: 'M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z',
                    title: 'Encouraging',
                    desc: 'We celebrate progress and frame challenges constructively.',
                  },
                ].map((p) => (
                  <Card key={p.title}>
                    <CardContent className="p-5">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50">
                        <svg
                          className="h-8 w-8 text-primary-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d={p.path}
                          />
                        </svg>
                      </div>
                      <p className="font-display text-base font-bold text-secondary-900">
                        {p.title}
                      </p>
                      <p className="mt-1 text-sm text-secondary-500">{p.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 8: WHAT'S NEXT (ROADMAP)
          ═══════════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="roadmap"
              label="What We're Building"
              description="An 8-phase plan designed to deliver value at every milestone."
              group="Roadmap"
            />

            <div className="mx-auto max-w-5xl">
              <p className="-mt-4 mb-8 text-sm text-secondary-400">Phases 1–4 shown below.</p>

              {/* Phase cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {phases.map((phase) => (
                  <Card
                    key={phase.num}
                    className={`${phase.cardCls} ${phase.highlight ? 'shadow-lg shadow-primary-500/10' : ''}`}
                  >
                    <CardContent className="p-6">
                      <div className="mb-3 flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-secondary-500">
                            Phase {phase.num}
                          </p>
                          <p className="mt-0.5 font-display text-xl font-bold text-secondary-900">
                            {phase.title}
                          </p>
                        </div>
                        <Badge
                          variant={phase.badgeVariant}
                          size="sm"
                          className={phase.badgeClassName ?? undefined}
                        >
                          {phase.badge}
                        </Badge>
                      </div>
                      <ul className="space-y-1.5">
                        {phase.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-center gap-2 text-sm text-secondary-700"
                          >
                            <svg
                              className={`h-3.5 w-3.5 flex-shrink-0 ${phase.highlight ? 'text-primary-600' : 'text-secondary-400'}`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2.5}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Approval CTA */}
              <Card className="mt-10 border-primary-200 bg-primary-50/50">
                <CardContent className="p-8 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 shadow-lg shadow-primary-600/25">
                    <svg
                      className="h-7 w-7 text-ivory"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-primary-600 sm:text-3xl">
                    Ready to move forward?
                  </h3>
                  <p className="mx-auto mt-3 max-w-lg text-base text-secondary-600">
                    Your feedback drives what we build. If this design direction looks right,
                    we&apos;re ready to begin. Any questions or changes — just let us know.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                    <Button variant="primary" size="lg" asChild>
                      <a href="mailto:hello@powervisioneap.com">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                          />
                        </svg>
                        Send Feedback
                      </a>
                    </Button>
                    <span className="text-sm text-secondary-500">
                      or reply to your project email thread
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* ═══════════════════════════════════════════
              SECTION 9: FOOTER — full-bleed via negative margins
          ═══════════════════════════════════════════ */}
          <footer
            id="footer"
            className="-mx-4 -mb-8 scroll-mt-20 bg-ranger px-6 py-12 sm:-mx-6 sm:-mb-12 sm:px-12 lg:-mx-8 lg:px-20 xl:-mr-8"
          >
            <div className="mx-auto max-w-5xl">
              <div className="flex flex-col items-center text-center">
                {/* Logo */}
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-600/20 ring-2 ring-ivory/10">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600">
                      <svg
                        className="h-4 w-4 text-ivory"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2.5}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                  </div>
                  <p className="font-display text-lg font-bold text-ivory">PowerVision EAP</p>
                </div>

                <p className="text-sm text-ivory/60">
                  Prepared for PowerVision EAP · February 2026
                </p>
                <p className="mt-2 text-sm text-ivory/60">
                  Questions?{' '}
                  <a
                    href="mailto:hello@powervisioneap.com"
                    className="text-primary-400 underline transition-colors hover:text-primary-300"
                  >
                    hello@powervisioneap.com
                  </a>
                </p>

                <div className="mt-8 rounded-xl border-2 border-ivory/10 px-5 py-2.5">
                  <p className="text-xs font-medium uppercase tracking-widest text-ivory/30">
                    Confidential · For Client Review Only
                  </p>
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
