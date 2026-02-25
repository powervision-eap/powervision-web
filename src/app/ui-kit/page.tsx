'use client';

/**
 * PowerVision EAP - UI Kit
 * ─────────────────────────────────────────────────────────────
 * Single source of truth for all design tokens, components,
 * and interaction patterns used in the web application.
 *
 * Brand source: reference/brand/DESIGN_SYSTEM.md
 * reference/brand/Brand Guidelines.pdf
 * reference/brand/PowerVision-EAP-Brand-Kit.pdf
 *
 * All Sprints – Complete Design System
 * Tech stack: Next.js 14 · Tailwind CSS · Radix UI · CVA
 * ─────────────────────────────────────────────────────────────
 */

import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  Button,
  Input,
  Label,
  Textarea,
  Badge,
  StatusBadge,
  PriorityBadge,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Avatar,
  AvatarGroup,
  Checkbox,
  CheckboxGroup,
  Switch,
  Spinner,
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonTableRow,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectField,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableEmpty,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  SimpleTooltip,
  TooltipProvider,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuRadioGroup,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  EmptyState,
  StatCard,
  TextLink,
  CardLink,
  PageHeader,
  PageSection,
  Breadcrumbs,
  InlineLoader,
  LoadingOverlay,
  NavLink,
  NavGroup,
  Container,
  Section,
  Flex,
  Divider,
  Spacer,
  Stack,
  Grid,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';

// ─────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────

/** Labelled preview card - ivory bg, white card, brand footer */
function PreviewCard({
  title,
  children,
  id,
}: {
  title: string;
  children: React.ReactNode;
  id?: string;
}) {
  return (
    <div
      id={id}
      className="group relative overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory transition-all duration-200 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/5"
    >
      <div className="flex min-h-[180px] items-center justify-center overflow-hidden p-4 sm:min-h-[200px] sm:p-6">
        {children}
      </div>
      <div className="border-t-2 border-secondary-100 bg-secondary-50/50 px-5 py-3 sm:px-6">
        <p className="text-sm font-semibold text-secondary-900">{title}</p>
      </div>
    </div>
  );
}

/** Section heading - brand compliant H2 with anchor */
function SectionHeading({
  id,
  label,
  description,
}: {
  id?: string;
  label: string;
  description?: string;
}) {
  return (
    <div id={id} className="mb-6 scroll-mt-20 sm:mb-8">
      {/* Brand Kit p.10: H2 = Philosopher Bold, Green on light backgrounds */}
      <h2 className="font-display text-xl font-bold text-primary-600 sm:text-2xl">{label}</h2>
      {description && <p className="mt-1 text-sm text-secondary-500">{description}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────
// Sidebar TOC items
// ─────────────────────────────────────────────────
const TOC = [
  { id: 'getting-started', label: 'Getting Started', group: 'For Developers' },
  { id: 'design-principles', label: 'Design Principles', group: 'Overview' },
  { id: 'brand-colors', label: 'Brand Colors', group: 'Foundation' },
  { id: 'color-scales', label: 'Color Scales', group: 'Foundation' },
  { id: 'semantic-colors', label: 'Semantic Colors', group: 'Foundation' },
  { id: 'color-usage-rules', label: 'Color Usage', group: 'Foundation' },
  { id: 'wcag-contrast', label: 'WCAG Contrast', group: 'Foundation' },
  { id: 'font-color-combos', label: 'Font Color Combos', group: 'Foundation' },
  { id: 'surfaces', label: 'Surfaces', group: 'Foundation' },
  { id: 'typography', label: 'Typography', group: 'Foundation' },
  { id: 'icons', label: 'Iconography', group: 'Foundation' },
  { id: 'icon-usage', label: 'Icon Usage Rules', group: 'Foundation' },
  { id: 'spacing', label: 'Spacing', group: 'Tokens' },
  { id: 'shadows', label: 'Shadows', group: 'Tokens' },
  { id: 'radius', label: 'Border Radius', group: 'Tokens' },
  { id: 'animations', label: 'Animations', group: 'Tokens' },
  { id: 'easing-functions', label: 'Easing Functions', group: 'Tokens' },
  { id: 'breakpoints', label: 'Breakpoints', group: 'Tokens' },
  { id: 'z-index', label: 'Z-Index Scale', group: 'Tokens' },
  { id: 'css-custom-props', label: 'CSS Variables', group: 'For Developers' },
  { id: 'interactive-states', label: 'Interactive States', group: 'Tokens' },
  { id: 'do-donts', label: "Do's & Don'ts", group: 'Components' },
  { id: 'form-components', label: 'Form Controls', group: 'Components' },
  { id: 'data-components', label: 'Data Display', group: 'Components' },
  { id: 'layout-components', label: 'Layout', group: 'Components' },
  { id: 'nav-components', label: 'Navigation', group: 'Components' },
  { id: 'nav-link-variants', label: 'NavLink Variants', group: 'Components' },
  { id: 'overlay-components', label: 'Overlays', group: 'Components' },
  { id: 'feedback-components', label: 'Feedback', group: 'Components' },
  { id: 'component-variants', label: 'All Variants', group: 'Components' },
  { id: 'page-patterns', label: 'Page Patterns', group: 'Patterns' },
  { id: 'error-pattern', label: 'Error & 404', group: 'Patterns' },
  { id: 'search-pattern', label: 'Search & Filter', group: 'Patterns' },
  { id: 'form-pattern', label: 'Form Pattern', group: 'Patterns' },
  { id: 'confirmation-dialog', label: 'Confirmation Dialog', group: 'Patterns' },
  { id: 'inline-alerts', label: 'Inline Alerts', group: 'Patterns' },
  { id: 'empty-state-pattern', label: 'Empty State Pattern', group: 'Patterns' },
  { id: 'mobile-patterns', label: 'Mobile Patterns', group: 'Patterns' },
  { id: 'dark-bg-pattern', label: 'Dark Backgrounds', group: 'Patterns' },
  { id: 'dark-mode-tokens', label: 'Dark Mode Tokens', group: 'Patterns' },
  { id: 'data-viz-colors', label: 'Data Viz Colors', group: 'Patterns' },
  { id: 'content-guidelines', label: 'Content Guidelines', group: 'Patterns' },
  { id: 'accessibility', label: 'Accessibility', group: 'Patterns' },
  { id: 'component-api', label: 'Component API', group: 'For Developers' },
  { id: 'hooks-reference', label: 'Hooks Reference', group: 'For Developers' },
  { id: 'changelog', label: 'Changelog', group: 'For Developers' },
  { id: 'contributing', label: 'Contributing', group: 'For Developers' },
];

const TOC_GROUPS = ['Overview', 'Foundation', 'Tokens', 'Components', 'Patterns', 'For Developers'];

// ─────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────
export default function UIKitPage() {
  const [switchOn, setSwitchOn] = useState(true);
  const [checked, setChecked] = useState(true);
  const [radioValue, setRadioValue] = useState('Standard');
  const [activeSection, setActiveSection] = useState('design-principles');
  const toast = useToast();
  const [dropdownChecked, setDropdownChecked] = useState(false);
  const [dropdownRadio, setDropdownRadio] = useState('date-created');
  const [animKeys, setAnimKeys] = useState<Record<string, number>>({});
  const replayAnim = (name: string) => setAnimKeys((p) => ({ ...p, [name]: (p[name] ?? 0) + 1 }));
  const replayAllAnims = () =>
    setAnimKeys((p) => {
      const next = { ...p };
      ['fade-in', 'fade-out', 'slide-in', 'slide-out', 'scale-in', 'spin-slow'].forEach(
        (n) => (next[n] = (p[n] ?? 0) + 1),
      );
      return next;
    });
  const [easingActive, setEasingActive] = useState(false);
  const runEasingDemo = () => {
    setEasingActive(false);
    setTimeout(() => setEasingActive(true), 30);
  };
  const isScrolling = useRef(false);

  // ── Scroll-spy: highlight active TOC item as user scrolls ──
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
    // Re-enable observer after scroll animation completes (~700ms)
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
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-600/25 sm:h-10 sm:w-10">
              {/* PowerVision Icon - checkmark on grid */}
              <svg
                className="h-5 w-5 text-ivory"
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
            <div>
              {/* Brand Kit: Logo wordmark = Philosopher Bold, Green */}
              <p className="font-display text-base font-bold text-primary-600 sm:text-lg">
                PowerVision
              </p>
              <p className="text-xs text-secondary-500">Design and Brand Guidelines</p>
            </div>
          </div>

          {/* Meta badges */}
          <div className="flex items-center gap-2">
            <Badge variant="success" size="sm" dot>
              Brand Aligned
            </Badge>
            <span className="hidden rounded-xl border-2 border-secondary-200 bg-secondary-50 px-3 py-1 font-mono text-xs text-secondary-600 sm:inline">
              WCAG 2.1 AA
            </span>
          </div>
        </div>
      </header>

      {/* ═══════════════════════════════════════════
 TWO-COLUMN LAYOUT: SIDEBAR + CONTENT
 ═══════════════════════════════════════════ */}
      <div className="mx-auto flex max-w-[1440px]">
        {/* ─── STICKY SIDEBAR TOC ─── */}
        <aside className="hidden shrink-0 xl:block xl:w-60 2xl:w-64">
          <div className="sticky top-[73px] max-h-[calc(100vh-73px)] overflow-y-auto px-4 py-8 pr-2">
            <nav aria-label="Design system sections">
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
 HERO - Cover page (full-bleed ranger)
 ═══════════════════════════════════════════ */}
          <section className="-mx-4 -mt-8 mb-14 bg-ranger px-6 py-24 sm:-mx-6 sm:-mt-12 sm:mb-20 sm:px-12 sm:py-32 lg:-mx-8 lg:px-20 xl:-mr-8">
            <div className="mx-auto max-w-3xl text-center">
              {/* Logo icon mark */}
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

              {/* Brand wordmark */}
              <div className="mb-6 flex justify-center">
                <Image
                  src="/images/logo.png"
                  alt="PowerVision EAP"
                  width={220}
                  height={60}
                  className="h-auto w-44 object-contain opacity-90 sm:w-52"
                />
              </div>

              {/* Brand tagline - Philosopher Bold, Ivory */}
              <h1 className="font-display text-3xl font-bold leading-tight text-ivory sm:text-4xl lg:text-5xl">
                Empowering people to thrive
                <br className="hidden sm:block" /> at work and in life.
              </h1>

              <p className="mt-4 font-display text-lg text-ivory/70 sm:text-xl">
                Design and Brand Guidelines for Web
              </p>
              {/* Status badge */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Badge
                  variant="outline"
                  size="sm"
                  className="border-ivory/20 bg-transparent px-4 py-1.5 text-ivory/70"
                >
                  Brand Kit
                </Badge>
              </div>

              {/* Scroll to explore */}
              <div className="mt-14 flex justify-center">
                <Button
                  variant="ghost"
                  onClick={() => scrollTo('brand-colors')}
                  className="flex flex-col items-center gap-2 text-ivory/40 hover:bg-transparent hover:text-ivory/70"
                  aria-label="Scroll to Brand Colors"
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

          {/* ═══════════════════════════════════════
 DESIGN PRINCIPLES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="design-principles"
              label="Design Principles"
              description="Five principles that guide every interface in PowerVision EAP"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {[
                {
                  n: '01',
                  title: 'Compassionate Clarity',
                  desc: "Interfaces feel calm and supportive - reflecting PowerVision's empathetic brand voice. Avoid visual noise, aggressive contrast, or anxious motion.",
                  icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
                  color: 'text-primary-600',
                  bg: 'bg-primary-50',
                  border: 'border-primary-100',
                },
                {
                  n: '02',
                  title: 'Professional Trust',
                  desc: 'Healthcare-grade professionality. Clean layouts, deliberate hierarchy, consistent spacing. Every detail signals reliability to clinicians and clients.',
                  icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
                  color: 'text-lapis',
                  bg: 'bg-info-50',
                  border: 'border-info-100',
                },
                {
                  n: '03',
                  title: 'Accessible by Default',
                  desc: 'WCAG 2.1 AA minimum on every component from day one - not an afterthought. Every color pairing, every interactive state, every focus ring.',
                  icon: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
                  color: 'text-success-600',
                  bg: 'bg-success-50',
                  border: 'border-success-200',
                },
                {
                  n: '04',
                  title: 'Performance First',
                  desc: 'Lightweight assets, self-hosted fonts, optimised loading. Sub-second perceived load. No design decision should cost unnecessary bytes or render cycles.',
                  icon: 'M13 10V3L4 14h7v7l9-11h-7z',
                  color: 'text-bronze',
                  bg: 'bg-accent-50',
                  border: 'border-accent-200',
                },
                {
                  n: '05',
                  title: 'Consistent but Flexible',
                  desc: 'A strict token system with intentional escape hatches. Components are composable - not rigid. Variants exist for a reason; custom overrides should be the exception.',
                  icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z',
                  color: 'text-plum',
                  bg: 'bg-plum/5',
                  border: 'border-plum/20',
                },
              ].map((p) => (
                <div
                  key={p.n}
                  className={`flex flex-col gap-3 rounded-2xl border-2 ${p.border} ${p.bg} p-5`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ivory/70 ${p.color}`}
                    >
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d={p.icon}
                        />
                      </svg>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-secondary-400">
                      {p.n}
                    </span>
                  </div>
                  <div>
                    <p className={`font-semibold ${p.color}`}>{p.title}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-secondary-600">{p.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Brand Personality - Appendix A */}
            <div className="mt-8">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-bronze">
                Brand Personality · Appendix A
              </p>
              <p className="mb-5 font-display text-sm font-semibold italic text-primary-600">
                &ldquo;Empowering people to thrive at work and in life.&rdquo;
              </p>

              {/* 6 personality trait chips */}
              <div className="mb-6 flex flex-wrap gap-2.5">
                {[
                  {
                    trait: 'Compassionate',
                    icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
                    color: 'text-primary-600',
                    bg: 'bg-primary-50',
                    border: 'border-primary-200',
                  },
                  {
                    trait: 'Empowering',
                    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
                    color: 'text-bronze',
                    bg: 'bg-accent-50',
                    border: 'border-accent-200',
                  },
                  {
                    trait: 'Professional',
                    icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
                    color: 'text-lapis',
                    bg: 'bg-info-50',
                    border: 'border-info-200',
                  },
                  {
                    trait: 'Reliable',
                    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
                    color: 'text-success-600',
                    bg: 'bg-success-50',
                    border: 'border-success-200',
                  },
                  {
                    trait: 'Supportive',
                    icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
                    color: 'text-moonstone',
                    bg: 'bg-info-50/50',
                    border: 'border-info-100',
                  },
                  {
                    trait: 'Inclusive',
                    icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
                    color: 'text-plum',
                    bg: 'bg-plum/5',
                    border: 'border-plum/20',
                  },
                ].map((t) => (
                  <div
                    key={t.trait}
                    className={`flex items-center gap-2 rounded-xl border-2 ${t.border} ${t.bg} px-3.5 py-2`}
                  >
                    <svg
                      className={`h-4 w-4 ${t.color}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d={t.icon}
                      />
                    </svg>
                    <span className={`text-xs font-semibold ${t.color}`}>{t.trait}</span>
                  </div>
                ))}
              </div>

              {/* Voice tones - 2 cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                  <div className="mb-3 flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50">
                      <svg
                        className="h-4 w-4 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                        />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-secondary-900">Functional Voice</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Clear', 'Direct', 'Action-oriented', 'Professional'].map((w) => (
                      <span
                        key={w}
                        className="rounded-lg border-2 border-secondary-100 bg-ivory px-2.5 py-1 text-[11px] font-medium text-secondary-700"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-secondary-500">
                    Used in UI labels, button text, error messages, table headers, and system
                    notifications. Prioritise clarity and brevity.
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-primary-100 bg-primary-50/50 p-5">
                  <div className="mb-3 flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-100">
                      <svg
                        className="h-4 w-4 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-primary-600">Compassionate Voice</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['Empathetic', 'Warm', 'Encouraging', 'Respectful'].map((w) => (
                      <span
                        key={w}
                        className="rounded-lg border-2 border-primary-100 bg-ivory px-2.5 py-1 text-[11px] font-medium text-primary-700"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-secondary-500">
                    Used in onboarding, empty states, success messages, and counselor-facing
                    content. Reflect the empathetic nature of EAP services.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 BRAND COLORS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="brand-colors"
              label="Brand Colors"
              description="Colors directly from the PowerVision EAP Brand Kit"
            />

            {/* Primary palette */}
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-bronze">
              Primary
            </p>
            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {[
                {
                  name: 'Green',
                  token: 'brand-green',
                  hex: '#12722E',
                  bg: 'bg-brand-green',
                  light: false,
                },
                {
                  name: 'Ivory',
                  token: 'ivory',
                  hex: '#FFFFF0',
                  bg: 'bg-ivory',
                  light: true,
                  ring: true,
                },
                { name: 'Bronze', token: 'bronze', hex: '#D3863A', bg: 'bg-bronze', light: false },
                { name: 'Ranger', token: 'ranger', hex: '#13290B', bg: 'bg-ranger', light: false },
                { name: 'Forest', token: 'forest', hex: '#229944', bg: 'bg-forest', light: false },
              ].map((c) => (
                <div
                  key={c.name}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
                >
                  <div
                    className={`h-20 sm:h-24 ${c.bg} ${c.ring ? 'ring-1 ring-inset ring-secondary-200' : ''} flex items-end justify-start p-2`}
                  >
                    <span
                      className={`font-mono text-[9px] font-bold ${c.light ? 'text-secondary-500' : 'text-ivory/80'}`}
                    >
                      {c.hex}
                    </span>
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="text-sm font-semibold text-secondary-900">{c.name}</p>
                    <code className="mt-0.5 block font-mono text-xs text-secondary-500">
                      {c.token}
                    </code>
                  </div>
                </div>
              ))}
            </div>

            {/* Secondary palette */}
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-bronze">
              Secondary
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {[
                {
                  name: 'Moonstone',
                  token: 'moonstone',
                  hex: '#5C9EAD',
                  bg: 'bg-moonstone',
                  light: false,
                },
                { name: 'Lapis', token: 'lapis', hex: '#033F63', bg: 'bg-lapis', light: false },
                {
                  name: 'Eggplant',
                  token: 'eggplant',
                  hex: '#420217',
                  bg: 'bg-eggplant',
                  light: false,
                },
                { name: 'Plum', token: 'plum', hex: '#8D3B72', bg: 'bg-plum', light: false },
                { name: 'Auburn', token: 'auburn', hex: '#AB2133', bg: 'bg-auburn', light: false },
              ].map((c) => (
                <div
                  key={c.name}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
                >
                  <div className={`h-20 sm:h-24 ${c.bg} flex items-end justify-start p-2`}>
                    <span className="font-mono text-[9px] font-bold text-ivory/80">{c.hex}</span>
                  </div>
                  <div className="p-3 sm:p-4">
                    <p className="text-sm font-semibold text-secondary-900">{c.name}</p>
                    <code className="mt-0.5 block font-mono text-xs text-secondary-500">
                      {c.token}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 COLOR SCALES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="color-scales"
              label="Color Scales"
              description="Light to dark shades of each brand color, used for backgrounds, text, and borders"
            />
            <div className="space-y-5">
              {[
                {
                  label: 'Primary (Green)',
                  steps: [
                    { s: '50', bg: 'bg-primary-50', light: true },
                    { s: '100', bg: 'bg-primary-100', light: true },
                    { s: '200', bg: 'bg-primary-200', light: true },
                    { s: '300', bg: 'bg-primary-300', light: true },
                    { s: '400', bg: 'bg-primary-400', light: true },
                    { s: '500', bg: 'bg-primary-500', light: false },
                    { s: '600', bg: 'bg-primary-600', light: false },
                    { s: '700', bg: 'bg-primary-700', light: false },
                    { s: '800', bg: 'bg-primary-800', light: false },
                    { s: '900', bg: 'bg-primary-900', light: false },
                    { s: '950', bg: 'bg-primary-950', light: false },
                  ],
                  textLight: 'text-primary-900/50',
                  textDark: 'text-ivory/80',
                },
                {
                  label: 'Accent (Bronze)',
                  steps: [
                    { s: '50', bg: 'bg-accent-50', light: true },
                    { s: '100', bg: 'bg-accent-100', light: true },
                    { s: '200', bg: 'bg-accent-200', light: true },
                    { s: '300', bg: 'bg-accent-300', light: true },
                    { s: '400', bg: 'bg-accent-400', light: true },
                    { s: '500', bg: 'bg-accent-500', light: false },
                    { s: '600', bg: 'bg-accent-600', light: false },
                    { s: '700', bg: 'bg-accent-700', light: false },
                    { s: '800', bg: 'bg-accent-800', light: false },
                    { s: '900', bg: 'bg-accent-900', light: false },
                  ],
                  textLight: 'text-accent-900/50',
                  textDark: 'text-ivory/80',
                },
                {
                  label: 'Neutral (Ranger-based)',
                  steps: [
                    { s: '50', bg: 'bg-secondary-50', light: true },
                    { s: '100', bg: 'bg-secondary-100', light: true },
                    { s: '200', bg: 'bg-secondary-200', light: true },
                    { s: '300', bg: 'bg-secondary-300', light: true },
                    { s: '400', bg: 'bg-secondary-400', light: true },
                    { s: '500', bg: 'bg-secondary-500', light: false },
                    { s: '600', bg: 'bg-secondary-600', light: false },
                    { s: '700', bg: 'bg-secondary-700', light: false },
                    { s: '800', bg: 'bg-secondary-800', light: false },
                    { s: '900', bg: 'bg-secondary-900', light: false },
                    { s: '950', bg: 'bg-secondary-950', light: false },
                  ],
                  textLight: 'text-secondary-900/50',
                  textDark: 'text-ivory/80',
                },
              ].map((scale) => (
                <div key={scale.label}>
                  <p className="mb-2 text-xs font-medium text-secondary-600">{scale.label}</p>
                  <div className="flex overflow-hidden rounded-2xl border-2 border-secondary-100">
                    {scale.steps.map(({ s, bg, light }) => (
                      <div
                        key={s}
                        className={`flex h-14 flex-1 items-end justify-center pb-1.5 sm:h-20 sm:pb-2 ${bg}`}
                      >
                        <span
                          className={`font-mono text-[7px] font-bold sm:text-[10px] ${light ? scale.textLight : scale.textDark}`}
                        >
                          {s}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 SEMANTIC COLORS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="semantic-colors"
              label="Semantic Colors"
              description="Colors for success, warning, error, and information states"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Success',
                  desc: 'Positive actions, confirmations, active states',
                  swatches: [
                    { token: 'success-50', bg: 'bg-success-50', light: true },
                    { token: 'success-500', bg: 'bg-success-500', light: false },
                    { token: 'success-600', bg: 'bg-success-600', light: false },
                  ],
                  badge: (
                    <Badge variant="success" size="sm" dot>
                      Active
                    </Badge>
                  ),
                },
                {
                  label: 'Warning',
                  desc: 'Cautions, pending states, advisory notices',
                  swatches: [
                    { token: 'warning-50', bg: 'bg-warning-50', light: true },
                    { token: 'warning-500', bg: 'bg-warning-500', light: false },
                    { token: 'warning-600', bg: 'bg-warning-600', light: false },
                  ],
                  badge: (
                    <Badge variant="warning" size="sm">
                      Pending
                    </Badge>
                  ),
                },
                {
                  label: 'Danger',
                  desc: 'Errors, destructive actions, critical alerts',
                  swatches: [
                    { token: 'danger-50', bg: 'bg-danger-50', light: true },
                    { token: 'danger-500', bg: 'bg-danger-500', light: false },
                    { token: 'danger-600', bg: 'bg-danger-600', light: false },
                  ],
                  badge: (
                    <Badge variant="danger" size="sm">
                      Critical
                    </Badge>
                  ),
                },
                {
                  label: 'Info',
                  desc: 'Informational content, tips, neutral alerts',
                  swatches: [
                    { token: 'info-50', bg: 'bg-info-50', light: true },
                    { token: 'info-500', bg: 'bg-info-500', light: false },
                    { token: 'info-600', bg: 'bg-info-600', light: false },
                  ],
                  badge: (
                    <Badge variant="info" size="sm">
                      Info
                    </Badge>
                  ),
                },
              ].map((sem) => (
                <div
                  key={sem.label}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
                >
                  <div className="flex">
                    {sem.swatches.map((sw) => (
                      <div key={sw.token} className={`h-14 flex-1 ${sw.bg}`} />
                    ))}
                  </div>
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-semibold text-secondary-900">{sem.label}</p>
                      {sem.badge}
                    </div>
                    <p className="text-xs text-secondary-500">{sem.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 COLOR USAGE RULES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="color-usage-rules"
              label="Color Usage Rules"
              description="When to use each color and what it communicates to the user"
            />
            <div className="space-y-3">
              {[
                {
                  color: 'Primary (Green) #12722E',
                  dot: 'bg-primary-600',
                  use: [
                    'Primary action buttons (one per page)',
                    'Active nav states & selected rows',
                    'Form focus rings & borders',
                    'Links and interactive text',
                    'Brand identity elements',
                  ],
                  avoid: [
                    'Secondary / supporting actions (use Outline or Ghost)',
                    'Decorative elements with no interaction',
                    'More than one Primary button in the same viewport',
                  ],
                },
                {
                  color: 'Danger (Auburn) #AB2133',
                  dot: 'bg-auburn',
                  use: [
                    'Destructive & irreversible actions (Delete, Revoke, Remove)',
                    'Critical error states and messages',
                    'Required field validation that blocks submission',
                  ],
                  avoid: [
                    "Warnings that don't block the user (use Warning/Bronze instead)",
                    'General emphasis or highlight',
                    'Any action the user can undo',
                  ],
                },
                {
                  color: 'Warning (Bronze) #D3863A',
                  dot: 'bg-bronze',
                  use: [
                    "Caution states that don't block (session expiry, storage full)",
                    'Advisory notices and soft alerts',
                    'Pending / in-review status badges',
                  ],
                  avoid: [
                    'Destructive actions (use Danger/Auburn)',
                    'Body text - fails AA contrast at normal size',
                    'Primary button backgrounds',
                  ],
                },
                {
                  color: 'Success (Forest) #229944',
                  dot: 'bg-forest',
                  use: [
                    'Confirmation messages ("Saved successfully")',
                    'Active / enabled status badges',
                    'Completed workflow steps',
                    'Positive metric changes in dashboards',
                  ],
                  avoid: [
                    'Actions that could go wrong (use Primary)',
                    'Non-binary state indicators',
                    "Progress bars that aren't yet complete",
                  ],
                },
                {
                  color: 'Info (Moonstone) #5C9EAD',
                  dot: 'bg-moonstone',
                  use: [
                    'Neutral informational alerts and tips',
                    'In-progress status badges',
                    'Data visualisation series 3 (chart fills)',
                    'Help text and contextual guidance',
                  ],
                  avoid: [
                    'Success states (use Forest/Success)',
                    'Warnings with urgency',
                    'Primary interactive elements',
                  ],
                },
                {
                  color: 'Secondary (Neutral)',
                  dot: 'bg-secondary-500',
                  use: [
                    'Supporting text, labels, captions',
                    'Borders, dividers, and structural lines',
                    'Disabled states and placeholders',
                    'Non-primary navigation items',
                  ],
                  avoid: [
                    'Primary actions - always use a semantic color for buttons',
                    'Status indicators that need semantic meaning',
                    'Headers or headings (use brand colors)',
                  ],
                },
              ].map((rule) => (
                <div
                  key={rule.color}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
                >
                  <div className="flex items-center gap-3 border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                    <span className={`h-3 w-3 shrink-0 rounded-full ${rule.dot}`} />
                    <p className="text-xs font-semibold text-secondary-800">{rule.color}</p>
                  </div>
                  <div className="grid gap-0 sm:grid-cols-2">
                    <div className="p-4 sm:border-r-2 sm:border-secondary-100">
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-success-600">
                        ✓ Use for
                      </p>
                      <ul className="space-y-1">
                        {rule.use.map((u, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-secondary-700">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-success-500" />
                            {u}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t-2 border-secondary-100 p-4 sm:border-t-0">
                      <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-danger-600">
                        ✗ Avoid
                      </p>
                      <ul className="space-y-1">
                        {rule.avoid.map((a, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-secondary-500">
                            <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-danger-400" />
                            {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 WCAG CONTRAST
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="wcag-contrast"
              label="WCAG 2.1 AA Contrast"
              description="Text and background color combinations verified to meet accessibility contrast requirements"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Pairing
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      FG
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      BG
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Ratio
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                      Level
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                      Preview
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      pair: 'Ranger on Ivory',
                      fg: '#13290B',
                      bg: '#FFFFF0',
                      ratio: '16.8:1',
                      level: 'AAA',
                      fgCls: 'text-ranger',
                      bgCls: 'bg-ivory',
                      border: 'border-secondary-200',
                    },
                    {
                      pair: 'Green on Ivory',
                      fg: '#12722E',
                      bg: '#FFFFF0',
                      ratio: '6.2:1',
                      level: 'AA',
                      fgCls: 'text-primary-600',
                      bgCls: 'bg-ivory',
                      border: 'border-secondary-200',
                    },
                    {
                      pair: 'Ivory on Green',
                      fg: '#FFFFF0',
                      bg: '#12722E',
                      ratio: '6.2:1',
                      level: 'AA',
                      fgCls: 'text-ivory',
                      bgCls: 'bg-primary-600',
                      border: 'border-transparent',
                    },
                    {
                      pair: 'Ivory on Ranger',
                      fg: '#FFFFF0',
                      bg: '#13290B',
                      ratio: '16.8:1',
                      level: 'AAA',
                      fgCls: 'text-ivory',
                      bgCls: 'bg-ranger',
                      border: 'border-transparent',
                    },
                    {
                      pair: 'secondary-700 on Ivory',
                      fg: '#47583D',
                      bg: '#FFFFF0',
                      ratio: '8.4:1',
                      level: 'AAA',
                      fgCls: 'text-secondary-700',
                      bgCls: 'bg-ivory',
                      border: 'border-secondary-200',
                    },
                    {
                      pair: 'secondary-500 on Ivory',
                      fg: '#7D8972',
                      bg: '#FFFFF0',
                      ratio: '4.6:1',
                      level: 'AA',
                      fgCls: 'text-secondary-500',
                      bgCls: 'bg-ivory',
                      border: 'border-secondary-200',
                    },
                    {
                      pair: 'Auburn on Ivory',
                      fg: '#AB2133',
                      bg: '#FFFFF0',
                      ratio: '6.1:1',
                      level: 'AA',
                      fgCls: 'text-auburn',
                      bgCls: 'bg-ivory',
                      border: 'border-secondary-200',
                    },
                    {
                      pair: 'Ivory on Auburn',
                      fg: '#FFFFF0',
                      bg: '#AB2133',
                      ratio: '6.1:1',
                      level: 'AA',
                      fgCls: 'text-ivory',
                      bgCls: 'bg-auburn',
                      border: 'border-transparent',
                    },
                    {
                      pair: 'Ivory on Lapis',
                      fg: '#FFFFF0',
                      bg: '#033F63',
                      ratio: '12.5:1',
                      level: 'AAA',
                      fgCls: 'text-ivory',
                      bgCls: 'bg-lapis',
                      border: 'border-transparent',
                    },
                    {
                      pair: 'Bronze on Ivory ⚠',
                      fg: '#D3863A',
                      bg: '#FFFFF0',
                      ratio: '3.2:1',
                      level: 'Large only',
                      fgCls: 'text-bronze',
                      bgCls: 'bg-ivory',
                      border: 'border-secondary-200',
                    },
                  ].map((row) => (
                    <tr key={row.pair} className="transition-colors hover:bg-secondary-50/50">
                      <td className="px-4 py-3 text-xs font-medium text-secondary-800">
                        {row.pair}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-600">{row.fg}</td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-500">{row.bg}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-xl px-2.5 py-1 text-xs font-bold ${row.level === 'AAA' ? 'bg-primary-100 text-primary-700' : row.level === 'AA' ? 'bg-info-50 text-info-600' : 'bg-warning-50 text-warning-600'}`}
                        >
                          {row.ratio}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <span
                          className={`rounded-xl px-2 py-0.5 text-xs font-semibold ${row.level === 'AAA' ? 'bg-primary-50 text-primary-600' : row.level === 'AA' ? 'bg-success-50 text-success-600' : 'bg-warning-50 text-warning-600'}`}
                        >
                          {row.level}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 lg:table-cell">
                        <div
                          className={`inline-flex items-center justify-center rounded-xl border-2 px-3 py-1.5 text-xs font-semibold ${row.bgCls} ${row.fgCls} ${row.border}`}
                        >
                          Aa
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-secondary-400">
              ⚠ <strong className="text-secondary-600">Bronze (#D3863A) on Ivory = 3.2:1</strong> -
              fails AA for normal text. Use{' '}
              <strong>only for large text (18pt+) or decorative elements</strong> (h4-h6
              subheadings, section labels). Never for body copy or interactive text.
            </p>
          </section>

          {/* ═══════════════════════════════════════
              FONT COLOR COMBINATIONS
          ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="font-color-combos"
              label="Font Color Combinations"
              description="Exactly which colour goes on which element - approved pairings from the Brand Kit for light and dark backgrounds"
            />
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Light */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Light Backgrounds - Ivory
                </p>
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                      <tr>
                        {['Element', 'Typeface', 'Colour', 'Preview'].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100">
                      {[
                        {
                          el: 'Headline',
                          face: 'Philosopher Bold',
                          hex: 'Green #12722E',
                          preview: (
                            <span className="font-display text-lg font-bold text-primary-600">
                              Aa
                            </span>
                          ),
                        },
                        {
                          el: 'Subheading',
                          face: 'Roboto Medium',
                          hex: 'Bronze #D3863A',
                          preview: <span className="text-lg font-semibold text-bronze">Aa</span>,
                        },
                        {
                          el: 'Body copy',
                          face: 'Roboto Regular',
                          hex: 'Ranger #13290B',
                          preview: <span className="text-lg text-secondary-900">Aa</span>,
                        },
                        {
                          el: 'Footnote',
                          face: 'Roboto Light',
                          hex: 'Forest #229944',
                          preview: <span className="text-lg font-light text-forest">Aa</span>,
                        },
                      ].map((row) => (
                        <tr key={row.el}>
                          <td className="px-4 py-3 text-xs font-medium text-secondary-800">
                            {row.el}
                          </td>
                          <td className="px-4 py-3 text-xs text-secondary-500">{row.face}</td>
                          <td className="px-4 py-3 text-xs text-secondary-500">{row.hex}</td>
                          <td className="px-4 py-3">{row.preview}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Dark */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Dark Backgrounds - Ranger / Brand Green
                </p>
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                      <tr>
                        {['Element', 'Typeface', 'Colour', 'Preview'].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100">
                      {[
                        {
                          el: 'Headline',
                          face: 'Philosopher Bold',
                          hex: 'Forest #229944',
                          preview: (
                            <span className="font-display text-lg font-bold text-forest">Aa</span>
                          ),
                          bg: 'bg-ranger',
                        },
                        {
                          el: 'Subheading',
                          face: 'Roboto Medium',
                          hex: 'Bronze #D3863A',
                          preview: <span className="text-lg font-semibold text-bronze">Aa</span>,
                          bg: 'bg-ranger',
                        },
                        {
                          el: 'Body copy',
                          face: 'Roboto Regular',
                          hex: 'Ivory #FFFFF0',
                          preview: <span className="text-lg text-ivory">Aa</span>,
                          bg: 'bg-ranger',
                        },
                        {
                          el: 'Footnote',
                          face: 'Roboto Light',
                          hex: 'Ivory #FFFFF0',
                          preview: <span className="text-lg font-light text-ivory/60">Aa</span>,
                          bg: 'bg-ranger',
                        },
                      ].map((row) => (
                        <tr key={row.el}>
                          <td className="px-4 py-3 text-xs font-medium text-secondary-800">
                            {row.el}
                          </td>
                          <td className="px-4 py-3 text-xs text-secondary-500">{row.face}</td>
                          <td className="px-4 py-3 text-xs text-secondary-500">{row.hex}</td>
                          <td className={`px-4 py-3 ${row.bg} m-1.5 rounded-lg`}>{row.preview}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            {/* Live side-by-side preview */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
                <h2 className="font-display text-2xl font-bold text-primary-600">
                  Session Overview
                </h2>
                <h5 className="mt-1 text-sm font-semibold text-bronze">
                  Week of 17 - 21 February 2026
                </h5>
                <p className="mt-3 text-sm text-secondary-900">
                  Three counselling sessions completed across two active cases. All notes submitted
                  for review.
                </p>
                <p className="mt-2 text-xs font-light text-forest">Last updated by Ana Santos</p>
              </div>
              <div className="rounded-2xl bg-ranger p-6">
                <h2 className="font-display text-2xl font-bold text-forest">Session Overview</h2>
                <h5 className="mt-1 text-sm font-semibold text-bronze">
                  Week of 17 - 21 February 2026
                </h5>
                <p className="mt-3 text-sm text-ivory">
                  Three counselling sessions completed across two active cases. All notes submitted
                  for review.
                </p>
                <p className="mt-2 text-xs font-light text-ivory/60">Last updated by Ana Santos</p>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 SURFACES & BACKGROUNDS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="surfaces"
              label="Surfaces & Backgrounds"
              description="Background layers used across the app, from page base to elevated cards and modals"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  token: 'bg-ivory',
                  name: 'Ivory - Base Surface',
                  hex: '#FFFFF0',
                  usage: 'Page body, cards, inputs, modals',
                  cls: 'bg-ivory ring-1 ring-inset ring-secondary-200',
                },
                {
                  token: 'bg-secondary-50',
                  name: 'Secondary-50 - Recessed',
                  hex: 'bg-secondary-50',
                  usage: 'Alternating sections, table stripes, sidebar areas',
                  cls: 'bg-secondary-50',
                },
                {
                  token: 'bg-secondary-100',
                  name: 'Secondary-100 - Contrast',
                  hex: 'bg-secondary-100',
                  usage: 'Code blocks, disabled fields, hover fills',
                  cls: 'bg-secondary-100',
                },
                {
                  token: 'bg-primary-50',
                  name: 'Primary-50 - Active Highlight',
                  hex: 'bg-primary-50',
                  usage: 'Active nav item, selected row, focus tint',
                  cls: 'bg-primary-50',
                },
                {
                  token: 'bg-danger-50',
                  name: 'Danger-50 - Error Background',
                  hex: 'bg-danger-50',
                  usage: 'Error alerts, destructive action backgrounds',
                  cls: 'bg-danger-50',
                },
                {
                  token: 'from-secondary-50 via-ivory',
                  name: 'Gradient - Dashboard',
                  hex: 'from-secondary-50 via-ivory to-secondary-100',
                  usage: 'Main dashboard page background',
                  cls: 'bg-gradient-to-br from-secondary-50 via-ivory to-secondary-100',
                },
              ].map((s) => (
                <div
                  key={s.token}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-200"
                >
                  <div className={`h-24 sm:h-28 ${s.cls}`} />
                  <div className="border-t-2 border-secondary-200 bg-ivory p-4">
                    <p className="text-sm font-semibold text-secondary-900">{s.name}</p>
                    <code className="mt-0.5 block font-mono text-xs text-secondary-500">
                      {s.token}
                    </code>
                    <p className="mt-1 text-xs text-secondary-400">{s.usage}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 TYPOGRAPHY
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="typography"
              label="Typography"
              description="Philosopher for headings, Roboto for body text - as specified in the Brand Kit"
            />

            {/* Font usage rules from brand kit */}
            <div className="mb-6 overflow-hidden rounded-2xl border-2 border-secondary-100">
              <div className="grid grid-cols-2 divide-x-2 divide-secondary-100 sm:grid-cols-4">
                {[
                  {
                    role: 'H1–H3 Headline',
                    font: 'Philosopher Bold',
                    color: 'Green',
                    cls: 'text-primary-600',
                  },
                  {
                    role: 'H4–H6 Subhead',
                    font: 'Roboto Medium',
                    color: 'Bronze',
                    cls: 'text-bronze',
                  },
                  {
                    role: 'Body Copy',
                    font: 'Roboto Regular',
                    color: 'Ranger',
                    cls: 'text-ranger',
                  },
                  {
                    role: 'Footnote / Caption',
                    font: 'Roboto Light',
                    color: 'Forest',
                    cls: 'text-forest',
                  },
                ].map((t) => (
                  <div key={t.role} className="p-4">
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-400">
                      {t.role}
                    </p>
                    <p className={`text-sm font-semibold ${t.cls}`}>{t.color}</p>
                    <p className="mt-0.5 text-xs text-secondary-500">{t.font}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
              <Card variant="default" padding="lg">
                <p className="mb-5 text-[10px] font-semibold uppercase tracking-widest text-bronze">
                  Philosopher - Display
                </p>
                <h1 className="mb-2">Empowering people to thrive</h1>
                <h2 className="mb-2">Case Management Dashboard</h2>
                <h3>Active Sessions</h3>
                <p className="mt-4 font-mono text-xs text-secondary-400">
                  font-display · text-primary-600 · tracking-tight
                </p>
              </Card>
              <Card variant="default" padding="lg">
                <p className="mb-5 text-[10px] font-semibold uppercase tracking-widest text-bronze">
                  Roboto - Body & Subhead
                </p>
                <h4 className="mb-1.5">Provider Assignment</h4>
                <h5 className="mb-1.5">Session Schedule</h5>
                <h6 className="mb-3">Intake Notes</h6>
                <p className="text-base">Dr. Santos is scheduled for 3 sessions this week.</p>
                <p className="text-sm text-secondary-600">Last updated 5 minutes ago</p>
                <p className="caption mt-1">EAP-2024-0042 - Created Feb 17, 2026</p>
              </Card>
            </div>

            {/* CSS utility text classes */}
            <div className="mt-5 overflow-hidden rounded-2xl border-2 border-secondary-100">
              <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  CSS Utility Classes - globals.css
                </p>
              </div>
              <div className="divide-y divide-secondary-100">
                {[
                  {
                    cls: '.caption',
                    sample: 'Caption — image credit, table note, or media label',
                    code: 'text-xs font-light text-forest',
                  },
                  {
                    cls: '.footnote',
                    sample: 'Footnote — citation, legal reference, or source attribution',
                    code: 'text-xs font-light text-forest',
                  },
                  {
                    cls: '.helper-text',
                    sample: 'Helper text — form field guidance shown below an input',
                    code: 'text-xs font-light text-forest',
                  },
                  {
                    cls: '.link',
                    sample: 'Inline anchor link',
                    code: 'text-primary-600 hover:text-primary-700 cursor-pointer',
                  },
                  {
                    cls: '.link-underline',
                    sample: 'Underlined anchor link',
                    code: 'text-primary-600 underline-offset-4 hover:underline',
                  },
                  {
                    cls: '.label',
                    sample: 'Form field label',
                    code: 'text-sm font-medium text-secondary-700 mb-1.5 block',
                  },
                  {
                    cls: '.card',
                    sample: '',
                    code: 'rounded-2xl border-2 border-secondary-100 bg-ivory shadow-card',
                  },
                  {
                    cls: '.input',
                    sample: '',
                    code: 'border-2 border-secondary-200 bg-ivory rounded-xl focus:border-primary-600',
                  },
                ].map((item) => (
                  <div
                    key={item.cls}
                    className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:gap-6"
                  >
                    <code className="w-28 shrink-0 rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs text-secondary-800">
                      {item.cls}
                    </code>
                    {item.sample && (
                      <span
                        className={
                          item.cls === '.caption' ||
                          item.cls === '.footnote' ||
                          item.cls === '.helper-text'
                            ? 'caption'
                            : item.cls === '.link'
                              ? 'link'
                              : item.cls === '.link-underline'
                                ? 'link-underline'
                                : item.cls === '.label'
                                  ? 'label mb-0'
                                  : 'text-sm text-secondary-600'
                        }
                      >
                        {item.sample}
                      </span>
                    )}
                    <code className="ml-auto hidden font-mono text-[10px] text-secondary-400 lg:block">
                      {item.code}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Type Scale Reference (DS §4.2) ── */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Type Scale
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <table className="w-full text-sm">
                  <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                    <tr>
                      {['Token', 'Size', 'Line Height', 'Weight', 'Font', 'Used for'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary-100">
                    {[
                      {
                        token: 'display',
                        size: '3rem · 48px',
                        lh: '1.1',
                        wt: '700',
                        font: 'Philosopher',
                        usage: 'Hero headlines, landing pages',
                      },
                      {
                        token: 'h1',
                        size: '2.25rem · 36px',
                        lh: '1.2',
                        wt: '700',
                        font: 'Philosopher',
                        usage: 'Page titles',
                      },
                      {
                        token: 'h2',
                        size: '1.875rem · 30px',
                        lh: '1.25',
                        wt: '700',
                        font: 'Philosopher',
                        usage: 'Section headers',
                      },
                      {
                        token: 'h3',
                        size: '1.5rem · 24px',
                        lh: '1.3',
                        wt: '400',
                        font: 'Philosopher',
                        usage: 'Sub-section headers',
                      },
                      {
                        token: 'h4',
                        size: '1.25rem · 20px',
                        lh: '1.4',
                        wt: '500',
                        font: 'Roboto Medium',
                        usage: 'Card titles, sidebar headers',
                      },
                      {
                        token: 'h5',
                        size: '1.125rem · 18px',
                        lh: '1.4',
                        wt: '500',
                        font: 'Roboto Medium',
                        usage: 'Group labels',
                      },
                      {
                        token: 'h6',
                        size: '1rem · 16px',
                        lh: '1.5',
                        wt: '500',
                        font: 'Roboto Medium',
                        usage: 'Small headers, list group titles',
                      },
                      {
                        token: 'body-lg',
                        size: '1.125rem · 18px',
                        lh: '1.6',
                        wt: '400',
                        font: 'Roboto',
                        usage: 'Lead paragraphs',
                      },
                      {
                        token: 'body',
                        size: '1rem · 16px',
                        lh: '1.5',
                        wt: '400',
                        font: 'Roboto',
                        usage: 'Default body text',
                      },
                      {
                        token: 'body-sm',
                        size: '0.875rem · 14px',
                        lh: '1.4',
                        wt: '400',
                        font: 'Roboto',
                        usage: 'Secondary text, table cells',
                      },
                      {
                        token: 'caption',
                        size: '0.75rem · 12px',
                        lh: '1.3',
                        wt: '300',
                        font: 'Roboto Light',
                        usage: 'Timestamps, helper text, footnotes',
                      },
                      {
                        token: 'overline',
                        size: '0.6875rem · 11px',
                        lh: '1.5',
                        wt: '500',
                        font: 'Roboto Medium',
                        usage: 'All-caps category labels, section tags',
                      },
                    ].map((row) => (
                      <tr key={row.token} className="hover:bg-secondary-50/40">
                        <td className="px-4 py-2.5">
                          <code className="rounded bg-secondary-100 px-1.5 py-0.5 font-mono text-[11px] text-secondary-800">
                            {row.token}
                          </code>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-secondary-600">
                          {row.size}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-secondary-500">
                          {row.lh}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-secondary-500">
                          {row.wt}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-secondary-600">{row.font}</td>
                        <td className="px-4 py-2.5 text-xs text-secondary-500">{row.usage}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Font Weight + Letter Spacing (DS §4.3–4.4) ── */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {/* Font weights */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Font Weights
                </p>
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                      <tr>
                        {['Weight', 'Roboto', 'Philosopher', 'Used for'].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100">
                      {[
                        {
                          weight: '300',
                          roboto: 'Light',
                          phil: '-',
                          usage: 'Captions, footnotes, timestamps',
                        },
                        {
                          weight: '400',
                          roboto: 'Regular',
                          phil: 'Regular',
                          usage: 'Body text, H3',
                        },
                        {
                          weight: '500',
                          roboto: 'Medium',
                          phil: '-',
                          usage: 'Labels, nav items, subheadings',
                        },
                        {
                          weight: '700',
                          roboto: 'Bold',
                          phil: 'Bold',
                          usage: 'H1–H2, emphasis, strong',
                        },
                      ].map((row) => (
                        <tr key={row.weight} className="hover:bg-secondary-50/40">
                          <td className="px-4 py-2.5">
                            <code className="rounded bg-secondary-100 px-1.5 py-0.5 font-mono text-[11px] text-secondary-800">
                              {row.weight}
                            </code>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-secondary-700">{row.roboto}</td>
                          <td className="px-4 py-2.5 text-xs text-secondary-500">{row.phil}</td>
                          <td className="px-4 py-2.5 text-xs text-secondary-500">{row.usage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {/* Letter spacing */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Letter Spacing
                </p>
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                      <tr>
                        {['Token', 'Value', 'Used for'].map((h) => (
                          <th
                            key={h}
                            className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-secondary-100">
                      {[
                        { token: 'tracking-tighter', value: '-0.05em', usage: 'Display headings' },
                        { token: 'tracking-tight', value: '-0.025em', usage: 'H1, H2' },
                        { token: 'tracking-normal', value: '0', usage: 'Body text' },
                        { token: 'tracking-wide', value: '0.025em', usage: 'Button labels' },
                        { token: 'tracking-wider', value: '0.05em', usage: 'Overline text' },
                        {
                          token: 'tracking-widest',
                          value: '0.1em',
                          usage: 'All-caps small labels',
                        },
                      ].map((row) => (
                        <tr key={row.token} className="hover:bg-secondary-50/40">
                          <td className="px-4 py-2.5">
                            <code className="rounded bg-secondary-100 px-1.5 py-0.5 font-mono text-[11px] text-secondary-800">
                              {row.token}
                            </code>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-secondary-600">
                            {row.value}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-secondary-500">{row.usage}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 ICONOGRAPHY
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="icons"
              label="Iconography"
              description="Lucide React icons used throughout the platform - consistent stroke weight and sizing"
            />
            <div className="mb-4 flex items-start gap-3 rounded-2xl border-2 border-secondary-100 bg-secondary-50/50 p-4">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-bronze"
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
              <div>
                <p className="text-xs font-semibold text-secondary-800">
                  Lucide React · Stroke Icons
                </p>
                <p className="mt-1 text-xs text-secondary-600">
                  All icons use{' '}
                  <code className="rounded bg-secondary-200 px-1 font-mono text-[11px]">
                    strokeWidth=2
                  </code>{' '}
                  and{' '}
                  <code className="rounded bg-secondary-200 px-1 font-mono text-[11px]">
                    currentColor
                  </code>
                  . Size tokens:{' '}
                  <code className="rounded bg-secondary-200 px-1 font-mono text-[11px]">
                    h-4 w-4
                  </code>{' '}
                  (16px) ·{' '}
                  <code className="rounded bg-secondary-200 px-1 font-mono text-[11px]">
                    h-5 w-5
                  </code>{' '}
                  (20px) ·{' '}
                  <code className="rounded bg-secondary-200 px-1 font-mono text-[11px]">
                    h-6 w-6
                  </code>{' '}
                  (24px). Install:{' '}
                  <code className="rounded bg-secondary-200 px-1 font-mono text-[11px]">
                    lucide-react
                  </code>{' '}
                  is already in the project.
                </p>
              </div>
            </div>

            {/* Icon showcase - inline SVGs matching Lucide style */}
            <div className="rounded-2xl border-2 border-secondary-100 bg-ivory">
              <div className="grid grid-cols-4 gap-0 divide-x-0 sm:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
                {[
                  {
                    name: 'Home',
                    d: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4',
                  },
                  {
                    name: 'User',
                    d: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
                  },
                  {
                    name: 'Settings',
                    d: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
                  },
                  {
                    name: 'Bell',
                    d: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9',
                  },
                  { name: 'Search', d: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
                  { name: 'Plus', d: 'M12 4v16m8-8H4' },
                  { name: 'X', d: 'M6 18L18 6M6 6l12 12' },
                  { name: 'Check', d: 'M5 13l4 4L19 7' },
                  {
                    name: 'Edit',
                    d: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z',
                  },
                  {
                    name: 'Trash',
                    d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
                  },
                  {
                    name: 'Eye',
                    d: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z',
                  },
                  {
                    name: 'Download',
                    d: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4',
                  },
                  {
                    name: 'Upload',
                    d: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12',
                  },
                  {
                    name: 'Filter',
                    d: 'M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z',
                  },
                  {
                    name: 'Calendar',
                    d: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
                  },
                  { name: 'Clock', d: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
                  {
                    name: 'Mail',
                    d: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
                  },
                  {
                    name: 'Phone',
                    d: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z',
                  },
                  {
                    name: 'Lock',
                    d: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
                  },
                  { name: 'ChevronRight', d: 'M9 5l7 7-7 7' },
                ].map((icon) => (
                  <div
                    key={icon.name}
                    className="flex flex-col items-center gap-2 border-b border-r border-secondary-100 p-4 hover:bg-secondary-50/50"
                  >
                    <svg
                      className="h-5 w-5 text-secondary-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={icon.d}
                      />
                    </svg>
                    <span className="text-center font-mono text-[9px] text-secondary-400">
                      {icon.name}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="font-mono text-xs text-secondary-500">
                  <code className="rounded bg-secondary-200 px-1.5 py-0.5">
                    import &#123; Home, User, Settings &#125; from &apos;lucide-react&apos;
                  </code>{' '}
                  · All icons inherit{' '}
                  <code className="rounded bg-secondary-200 px-1.5 py-0.5">currentColor</code> · use
                  text-* to tint
                </p>
              </div>
            </div>

            {/* Icon size scale - */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Icon Sizes
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <table className="w-full text-left text-sm">
                  <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                        Token
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                        Size
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                        Tailwind
                      </th>
                      <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                        Preview
                      </th>
                      <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                        Usage
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary-100">
                    {[
                      {
                        token: 'icon-xs',
                        size: '12px',
                        tw: 'h-3 w-3',
                        cls: 'h-3 w-3',
                        usage: 'Inline text indicators',
                      },
                      {
                        token: 'icon-sm',
                        size: '16px',
                        tw: 'h-4 w-4',
                        cls: 'h-4 w-4',
                        usage: 'Compact UI, table actions',
                      },
                      {
                        token: 'icon-md',
                        size: '20px',
                        tw: 'h-5 w-5',
                        cls: 'h-5 w-5',
                        usage: 'Default - buttons, nav items',
                      },
                      {
                        token: 'icon-lg',
                        size: '24px',
                        tw: 'h-6 w-6',
                        cls: 'h-6 w-6',
                        usage: 'Headers, empty states',
                      },
                      {
                        token: 'icon-xl',
                        size: '32px',
                        tw: 'h-8 w-8',
                        cls: 'h-8 w-8',
                        usage: 'Feature highlights, stats',
                      },
                      {
                        token: 'icon-2xl',
                        size: '48px',
                        tw: 'h-12 w-12',
                        cls: 'h-12 w-12',
                        usage: 'Empty states, onboarding',
                      },
                    ].map((s) => (
                      <tr key={s.token} className="transition-colors hover:bg-secondary-50/50">
                        <td className="px-4 py-3">
                          <code className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs text-secondary-800">
                            {s.token}
                          </code>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-secondary-600">{s.size}</td>
                        <td className="px-4 py-3">
                          <code className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs text-secondary-800">
                            {s.tw}
                          </code>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">
                          <svg
                            className={`${s.cls} text-primary-600`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                        </td>
                        <td className="hidden px-4 py-3 text-xs text-secondary-500 lg:table-cell">
                          {s.usage}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Icon color rules - */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Icon Colors
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <table className="w-full text-left text-sm">
                  <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                    <tr>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                        Context
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                        Token
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                        Tailwind Class
                      </th>
                      <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                        Preview
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary-100">
                    {[
                      {
                        context: 'Default',
                        token: 'secondary-500',
                        tw: 'text-secondary-500',
                        color: 'text-secondary-500',
                      },
                      {
                        context: 'Primary action',
                        token: 'primary-600',
                        tw: 'text-primary-600',
                        color: 'text-primary-600',
                      },
                      {
                        context: 'Active / Selected',
                        token: 'primary-600',
                        tw: 'text-primary-600',
                        color: 'text-primary-600',
                      },
                      {
                        context: 'Success',
                        token: 'success-500',
                        tw: 'text-success-500',
                        color: 'text-success-500',
                      },
                      {
                        context: 'Warning',
                        token: 'warning-500',
                        tw: 'text-warning-500',
                        color: 'text-warning-500',
                      },
                      {
                        context: 'Danger',
                        token: 'danger-600',
                        tw: 'text-danger-600',
                        color: 'text-danger-600',
                      },
                      {
                        context: 'Disabled',
                        token: 'secondary-300',
                        tw: 'text-secondary-300',
                        color: 'text-secondary-300',
                      },
                      {
                        context: 'On dark bg',
                        token: 'ivory',
                        tw: 'text-ivory',
                        color: 'text-ivory',
                      },
                    ].map((r) => (
                      <tr
                        key={r.context}
                        className={`transition-colors hover:bg-secondary-50/50 ${r.context === 'On bg dark' ? 'bg-ranger' : ''}`}
                      >
                        <td
                          className={`px-4 py-3 text-xs font-semibold ${r.context === 'On bg dark' ? 'text-ivory' : 'text-secondary-800'}`}
                        >
                          {r.context}
                        </td>
                        <td className="px-4 py-3">
                          <code
                            className={`rounded-lg px-2 py-0.5 font-mono text-xs ${r.context === 'On bg dark' ? 'bg-ivory/10 text-ivory' : 'bg-secondary-100 text-secondary-800'}`}
                          >
                            {r.token}
                          </code>
                        </td>
                        <td className="px-4 py-3">
                          <code
                            className={`rounded-lg px-2 py-0.5 font-mono text-xs ${r.context === 'On bg dark' ? 'bg-ivory/10 text-ivory' : 'bg-secondary-100 text-secondary-800'}`}
                          >
                            {r.tw}
                          </code>
                        </td>
                        <td className="hidden px-4 py-3 sm:table-cell">
                          <svg
                            className={`h-5 w-5 ${r.color}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 ICON USAGE RULES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="icon-usage"
              label="Icon Usage Rules"
              description="How to use icons correctly across the platform"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {/* DO column */}
              <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-5">
                <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-success-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Do
                </p>
                <ul className="text-success-800 space-y-2.5 text-xs">
                  {[
                    <>
                      Use{' '}
                      <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                        strokeWidth=2
                      </code>{' '}
                      for all Lucide icons - matches our visual weight
                    </>,
                    <>
                      Pair icons with visible text labels for accessibility (
                      <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                        aria-hidden=&quot;true&quot;
                      </code>{' '}
                      on the icon)
                    </>,
                    <>
                      Use{' '}
                      <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                        currentColor
                      </code>{' '}
                      and Tailwind{' '}
                      <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                        text-*
                      </code>{' '}
                      classes to tint - never hardcode fill/stroke hex
                    </>,
                    <>
                      Use the size tokens below - default is{' '}
                      <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                        icon-md (h-5 w-5)
                      </code>
                    </>,
                    <>
                      Add{' '}
                      <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                        aria-label
                      </code>{' '}
                      on icon-only buttons (no visible text)
                    </>,
                  ].map((text, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success-500" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* DON'T column */}
              <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-5">
                <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-danger-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  Don&apos;t
                </p>
                <ul className="text-danger-800 space-y-2.5 text-xs">
                  {[
                    <>Mix icon libraries - use Lucide React exclusively throughout the platform</>,
                    <>Use filled icons - our system is stroke-only for visual consistency</>,
                    <>
                      Resize icons arbitrarily - only use the 6 defined size tokens (xs through 2xl)
                    </>,
                    <>
                      Use icons as the only means of conveying information (WCAG: no icon-only
                      meaning)
                    </>,
                    <>
                      Use{' '}
                      <code className="rounded bg-danger-100 px-1 font-mono text-[11px]">
                        text-secondary-500
                      </code>{' '}
                      on disabled icons - use{' '}
                      <code className="rounded bg-danger-100 px-1 font-mono text-[11px]">
                        text-secondary-300
                      </code>{' '}
                      instead
                    </>,
                  ].map((text, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger-500" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 SPACING TOKENS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="spacing"
              label="Spacing Scale"
              description="Consistent spacing scale used across all components and page layouts"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Token
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Value
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Pixels
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                      Visual
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                      Usage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      token: 'space-1',
                      value: '0.25rem',
                      px: '4px',
                      w: 'w-1',
                      usage: 'Icon padding, micro gaps',
                    },
                    {
                      token: 'space-2',
                      value: '0.5rem',
                      px: '8px',
                      w: 'w-2',
                      usage: 'Tight spacing, badge padding',
                    },
                    {
                      token: 'space-3',
                      value: '0.75rem',
                      px: '12px',
                      w: 'w-3',
                      usage: 'Input padding, list gaps',
                    },
                    {
                      token: 'space-4',
                      value: '1rem',
                      px: '16px',
                      w: 'w-4',
                      usage: 'Standard component padding',
                    },
                    {
                      token: 'space-5',
                      value: '1.25rem',
                      px: '20px',
                      w: 'w-5',
                      usage: 'Card padding sm',
                    },
                    {
                      token: 'space-6',
                      value: '1.5rem',
                      px: '24px',
                      w: 'w-6',
                      usage: 'Card padding md, section gaps',
                    },
                    {
                      token: 'space-8',
                      value: '2rem',
                      px: '32px',
                      w: 'w-8',
                      usage: 'Card padding lg, page section spacing',
                    },
                    {
                      token: 'space-12',
                      value: '3rem',
                      px: '48px',
                      w: 'w-12',
                      usage: 'Section margins',
                    },
                    {
                      token: 'space-16',
                      value: '4rem',
                      px: '64px',
                      w: 'w-16',
                      usage: 'Page top padding',
                    },
                    {
                      token: 'space-20',
                      value: '5rem',
                      px: '80px',
                      w: 'w-20',
                      usage: 'Major section breaks',
                    },
                  ].map((s) => (
                    <tr key={s.token} className="transition-colors hover:bg-secondary-50/50">
                      <td className="px-4 py-3">
                        <code className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs text-secondary-800">
                          {s.token}
                        </code>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-600">{s.value}</td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-500">{s.px}</td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <div className={`h-3 rounded-sm bg-primary-300 ${s.w}`} />
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-500 lg:table-cell">
                        {s.usage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 SHADOWS & ELEVATION
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="shadows"
              label="Shadows & Elevation"
              description="Shadows used to create depth and separate layers in the interface"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  token: 'shadow-xs',
                  label: 'XS',
                  cls: 'shadow-xs',
                  usage: 'Subtle inset, badge',
                  desc: '0 1px 2px rgba(0,0,0,0.05)',
                },
                {
                  token: 'shadow-sm / shadow-card',
                  label: 'Card (Default)',
                  cls: 'shadow-card',
                  usage: 'Default card elevation',
                  desc: '0 1px 3px rgba(0,0,0,0.05)',
                },
                {
                  token: 'shadow-md',
                  label: 'MD',
                  cls: 'shadow-md',
                  usage: 'Hover card, raised elements',
                  desc: '0 4px 6px rgba(0,0,0,0.1)',
                },
                {
                  token: 'shadow-card-hover',
                  label: 'Card Hover',
                  cls: 'shadow-card-hover',
                  usage: 'Interactive card hover state',
                  desc: '0 4px 12px rgba(0,0,0,0.08)',
                },
                {
                  token: 'shadow-dropdown',
                  label: 'Dropdown',
                  cls: 'shadow-dropdown',
                  usage: 'Dropdowns, popovers, tooltips',
                  desc: '0 4px 12px rgba(0,0,0,0.15)',
                },
                {
                  token: 'shadow-xl',
                  label: 'XL / Modal',
                  cls: 'shadow-xl',
                  usage: 'Dialogs, modals, elevated overlays',
                  desc: '0 20px 25px rgba(0,0,0,0.1)',
                },
              ].map((s) => (
                <div
                  key={s.token}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
                >
                  <div className="flex h-24 items-center justify-center bg-secondary-50/50 p-4 sm:h-28">
                    <div
                      className={`h-16 w-full max-w-[180px] rounded-2xl border-2 border-secondary-100 bg-ivory ${s.cls}`}
                    />
                  </div>
                  <div className="border-t-2 border-secondary-100 p-4">
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-sm font-semibold text-secondary-900">{s.label}</p>
                    </div>
                    <code className="block font-mono text-xs text-secondary-500">{s.token}</code>
                    <p className="mt-1 text-xs text-secondary-400">{s.usage}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 BORDER RADIUS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="radius"
              label="Border Radius"
              description="Corner rounding values used on buttons, cards, inputs, and containers"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Token
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Value
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Visual
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                      Used On
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      token: 'rounded-sm',
                      value: '0.25rem / 4px',
                      cls: 'rounded-sm',
                      usage: 'Tag chips, inline code',
                    },
                    {
                      token: 'rounded / rounded-md',
                      value: '0.5rem / 8px',
                      cls: 'rounded-md',
                      usage: 'Checkboxes, small icons',
                    },
                    {
                      token: 'rounded-lg',
                      value: '0.75rem / 12px',
                      cls: 'rounded-lg',
                      usage: 'Table cells, subtle elements',
                    },
                    {
                      token: 'rounded-xl',
                      value: '1rem / 16px',
                      cls: 'rounded-xl',
                      usage: 'Buttons, inputs, badges, chips ← primary',
                    },
                    {
                      token: 'rounded-2xl',
                      value: '1.5rem / 24px',
                      cls: 'rounded-2xl',
                      usage: 'Cards, modals, sidebars ← primary',
                    },
                    {
                      token: 'rounded-full',
                      value: '9999px',
                      cls: 'rounded-full',
                      usage: 'Avatars, status dots, progress rings',
                    },
                  ].map((r) => (
                    <tr key={r.token} className="transition-colors hover:bg-secondary-50/50">
                      <td className="px-4 py-3">
                        <code className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs text-secondary-800">
                          {r.token}
                        </code>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-600">{r.value}</td>
                      <td className="px-4 py-3">
                        <div
                          className={`h-8 w-16 border-2 border-primary-300 bg-primary-50 ${r.cls}`}
                        />
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-500 lg:table-cell">
                        {r.usage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 ANIMATION TOKENS
 ═══════════════════════════════════════ */}
          <section id="animations" className="mb-14 scroll-mt-20 sm:mb-20">
            <div className="mb-6 flex items-center justify-between gap-4">
              <SectionHeading
                label="Animations & Motion"
                description="Click ↻ on any card or Replay All to watch it again"
              />
              <button
                onClick={replayAllAnims}
                className="shrink-0 rounded-xl border-2 border-primary-200 bg-primary-50 px-4 py-2 text-xs font-semibold text-primary-700 transition-all hover:border-primary-300 hover:bg-primary-100 active:scale-95"
              >
                ↻ Replay All
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  name: 'fade-in',
                  cls: 'animate-fade-in',
                  desc: 'Opacity 0→1 · 200ms · ease-out',
                  usage: 'Modals, dropdowns, tooltips appearing',
                },
                {
                  name: 'fade-out',
                  cls: 'animate-fade-out',
                  desc: 'Opacity 1→0 · 200ms · ease-in',
                  usage: 'Modals, dropdowns dismissing',
                },
                {
                  name: 'slide-in',
                  cls: 'animate-slide-in',
                  desc: 'Y -10px→0 + fade · 200ms · ease-out',
                  usage: 'Dropdown menus, panels',
                },
                {
                  name: 'slide-out',
                  cls: 'animate-slide-out',
                  desc: 'Y 0→-10px + fade · 200ms · ease-in',
                  usage: 'Dropdowns closing',
                },
                {
                  name: 'scale-in',
                  cls: 'animate-scale-in',
                  desc: 'Scale 0.95→1 + fade · 150ms · ease-out',
                  usage: 'Dialogs, popovers',
                },
                {
                  name: 'spin-slow',
                  cls: 'animate-spin-slow',
                  desc: 'Full rotation · 2000ms · linear',
                  usage: 'Extended loading indicators',
                },
              ].map((anim) => (
                <div
                  key={anim.name}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
                >
                  <div className="relative flex h-24 items-center justify-center bg-secondary-50/50">
                    {/* Animated element - key changes on replay, remounting restarts the CSS animation */}
                    <div
                      key={`${anim.name}-${animKeys[anim.name] ?? 0}`}
                      className={`${anim.cls} flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-primary-200 bg-primary-50 shadow-sm`}
                    >
                      {anim.name === 'spin-slow' ? (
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
                            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                          />
                        </svg>
                      ) : (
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
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                    {/* Per-card replay button */}
                    <button
                      onClick={() => replayAnim(anim.name)}
                      className="absolute right-2 top-2 rounded-lg border-2 border-secondary-200 bg-ivory px-2 py-1 text-[10px] font-semibold text-secondary-500 transition-all hover:border-primary-300 hover:text-primary-600 active:scale-95"
                      aria-label={`Replay ${anim.name}`}
                    >
                      ↻
                    </button>
                  </div>
                  <div className="border-t-2 border-secondary-100 p-4">
                    <code className="block font-mono text-xs font-semibold text-secondary-800">
                      animate-{anim.name}
                    </code>
                    <p className="mt-1 text-xs text-secondary-500">{anim.desc}</p>
                    <p className="mt-1 text-[11px] text-secondary-400">{anim.usage}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border-2 border-secondary-100 bg-ivory px-5 py-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Transition Duration Tokens
              </p>
              <div className="flex flex-wrap gap-3">
                {[
                  { token: 'duration-150', ms: '150ms', usage: 'Micro-interactions, focus rings' },
                  { token: 'duration-200', ms: '200ms', usage: 'Default - most components' },
                  { token: 'duration-250', ms: '250ms', usage: 'Sidebar, drawer open/close' },
                  { token: 'duration-300', ms: '300ms', usage: 'Page transitions, modals' },
                ].map((d) => (
                  <div
                    key={d.token}
                    className="flex items-center gap-3 rounded-xl border-2 border-secondary-100 bg-secondary-50/50 px-3 py-2"
                  >
                    <code className="font-mono text-xs text-secondary-700">{d.token}</code>
                    <span className="text-xs text-secondary-500">{d.ms}</span>
                    <span className="hidden text-[11px] text-secondary-400 sm:block">
                      - {d.usage}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Animation Patterns Reference (DS §11.4) ── */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                When to Use Each Animation
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <table className="w-full text-sm">
                  <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                    <tr>
                      {['Animation', 'Duration', 'Easing', 'Apply to / Class'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary-100">
                    {[
                      {
                        name: 'Fade in',
                        dur: '200ms',
                        ease: 'ease-out',
                        use: 'Modals, tooltips, toasts appearing',
                      },
                      {
                        name: 'Fade out',
                        dur: '200ms',
                        ease: 'ease-in',
                        use: 'Modals, tooltips, toasts dismissing',
                      },
                      {
                        name: 'Slide in - top',
                        dur: '200ms',
                        ease: 'ease-out',
                        use: 'Dropdowns, notifications from top',
                      },
                      {
                        name: 'Slide in - bottom',
                        dur: '300ms',
                        ease: 'ease-out',
                        use: 'Mobile bottom sheets, drawer panels · CSS-only (translate-y)',
                      },
                      {
                        name: 'Slide in - right',
                        dur: '300ms',
                        ease: 'ease-out',
                        use: 'Slide-over panels, detail drawers · CSS-only (translate-x)',
                      },
                      {
                        name: 'Scale in',
                        dur: '150ms',
                        ease: 'ease-out',
                        use: 'Popovers, context menus, tooltips',
                      },
                      {
                        name: 'Skeleton pulse',
                        dur: '2s loop',
                        ease: 'ease-in-out',
                        use: 'Loading skeletons · use <Skeleton /> component (animate-pulse built-in)',
                      },
                      {
                        name: 'Spinner',
                        dur: '1s loop',
                        ease: 'linear',
                        use: 'Button loading state, page load',
                      },
                      {
                        name: 'Button press',
                        dur: '100ms',
                        ease: 'ease-out',
                        use: 'scale(0.98) on active - all primary buttons',
                      },
                    ].map((row) => (
                      <tr key={row.name} className="hover:bg-secondary-50/40">
                        <td className="px-4 py-2.5 text-xs font-medium text-secondary-800">
                          {row.name}
                        </td>
                        <td className="px-4 py-2.5">
                          <code className="rounded bg-secondary-100 px-1.5 py-0.5 font-mono text-[11px] text-secondary-700">
                            {row.dur}
                          </code>
                        </td>
                        <td className="px-4 py-2.5">
                          <code className="rounded bg-primary-50 px-1.5 py-0.5 font-mono text-[11px] text-primary-700">
                            {row.ease}
                          </code>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-secondary-500">{row.use}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 EASING FUNCTIONS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="easing-functions"
              label="Easing Functions"
              description="Controls how elements speed up and slow down when entering, exiting, or repositioning"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Token
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Cubic Bezier
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                      Direction
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                      Usage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      token: 'ease-out',
                      bezier: 'cubic-bezier(0, 0, 0.2, 1)',
                      dir: 'Entering',
                      usage:
                        'Modals opening, tooltips appearing, dropdowns sliding in, toasts entering',
                    },
                    {
                      token: 'ease-in',
                      bezier: 'cubic-bezier(0.4, 0, 1, 1)',
                      dir: 'Exiting',
                      usage: 'Modals closing, toasts dismissing, elements leaving the viewport',
                    },
                    {
                      token: 'ease-in-out',
                      bezier: 'cubic-bezier(0.4, 0, 0.2, 1)',
                      dir: 'Repositioning',
                      usage:
                        'Elements changing position, sidebar expanding/collapsing, tabs switching',
                    },
                    {
                      token: 'linear',
                      bezier: 'cubic-bezier(0, 0, 1, 1)',
                      dir: 'Constant',
                      usage:
                        'Spinner rotation, progress bars, loading animations - no deceleration',
                    },
                  ].map((e) => (
                    <tr key={e.token} className="transition-colors hover:bg-secondary-50/50">
                      <td className="px-4 py-3">
                        <code className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs font-semibold text-secondary-800">
                          {e.token}
                        </code>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-600">{e.bezier}</td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-700 sm:table-cell">
                        <span
                          className={`rounded-xl px-2 py-0.5 text-xs font-medium ${e.dir === 'Entering' ? 'bg-success-50 text-success-700' : e.dir === 'Exiting' ? 'bg-danger-50 text-danger-700' : e.dir === 'Repositioning' ? 'bg-info-50 text-info-700' : 'bg-secondary-100 text-secondary-600'}`}
                        >
                          {e.dir}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-500 lg:table-cell">
                        {e.usage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                The Golden Rule of Easing
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border-2 border-success-100 bg-success-50 p-3">
                  <p className="text-xs font-semibold text-success-700">
                    Things entering → ease-out
                  </p>
                  <p className="mt-1 text-[11px] text-success-600">
                    Starts fast, ends slow. Natural acceleration from the source.
                  </p>
                </div>
                <div className="rounded-xl border-2 border-danger-100 bg-danger-50 p-3">
                  <p className="text-xs font-semibold text-danger-700">Things leaving → ease-in</p>
                  <p className="mt-1 text-[11px] text-danger-600">
                    Starts slow, ends fast. Feels intentional, not jarring.
                  </p>
                </div>
                <div className="rounded-xl border-2 border-info-100 bg-info-50 p-3">
                  <p className="text-xs font-semibold text-info-700">
                    Things repositioning → ease-in-out
                  </p>
                  <p className="mt-1 text-[11px] text-info-600">
                    Symmetric. Smooth start AND end. For elements that stay visible.
                  </p>
                </div>
              </div>
            </div>

            {/* ── Live easing demo ── */}
            <div className="mt-5 rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Live Demo - watch how each easing feels
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={runEasingDemo}
                    className="rounded-xl border-2 border-primary-600 bg-primary-600 px-3 py-1.5 text-xs font-semibold text-ivory transition-all hover:border-primary-700 hover:bg-primary-700 active:scale-95"
                  >
                    ▶ Run
                  </button>
                  <button
                    onClick={() => setEasingActive(false)}
                    className="rounded-xl border-2 border-secondary-200 px-3 py-1.5 text-xs font-semibold text-secondary-600 transition-all hover:border-secondary-300 active:scale-95"
                  >
                    ↺ Reset
                  </button>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  {
                    label: 'ease-out',
                    bezier: 'cubic-bezier(0, 0, 0.2, 1)',
                    color: 'bg-primary-600',
                    dir: 'Entering - fast start, slow end',
                  },
                  {
                    label: 'ease-in',
                    bezier: 'cubic-bezier(0.4, 0, 1, 1)',
                    color: 'bg-danger-500',
                    dir: 'Exiting - slow start, fast end',
                  },
                  {
                    label: 'ease-in-out',
                    bezier: 'cubic-bezier(0.4, 0, 0.2, 1)',
                    color: 'bg-info-600',
                    dir: 'Repositioning - smooth both ends',
                  },
                  {
                    label: 'linear',
                    bezier: 'cubic-bezier(0, 0, 1, 1)',
                    color: 'bg-secondary-500',
                    dir: 'Constant - no acceleration',
                  },
                ].map((e) => (
                  <div key={e.label} className="flex items-center gap-3">
                    <code className="w-[7.5rem] shrink-0 rounded-lg bg-secondary-100 px-2 py-1 font-mono text-[10px] font-semibold text-secondary-700">
                      {e.label}
                    </code>
                    <div className="relative h-7 flex-1 overflow-hidden rounded-full bg-secondary-100">
                      <div
                        className={`absolute top-1.5 h-4 w-4 rounded-full ${e.color} shadow-md`}
                        style={{
                          left: easingActive ? 'calc(100% - 1.25rem)' : '0.25rem',
                          transition: `left 1000ms ${e.bezier}`,
                        }}
                      />
                    </div>
                    <span className="hidden w-44 shrink-0 text-[10px] text-secondary-400 sm:block">
                      {e.dir}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] text-secondary-400">
                All four balls travel the same distance in 1000ms - the easing function controls
                acceleration.
              </p>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 BREAKPOINTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="breakpoints"
              label="Responsive Breakpoints"
              description="Screen size breakpoints - all components are designed to work from mobile through desktop"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Prefix
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Min Width
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                      Device
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                      Common Use in PowerVision
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      prefix: '(base)',
                      min: '0px',
                      device: 'Mobile portrait',
                      usage: 'Single column, compact cards, stacked form fields',
                    },
                    {
                      prefix: 'sm:',
                      min: '640px',
                      device: 'Mobile landscape / large phone',
                      usage: '2-col grids begin, wider tap targets, sm:px-6',
                    },
                    {
                      prefix: 'md:',
                      min: '768px',
                      device: 'Tablet portrait',
                      usage: 'Sidebar appears, full navigation visible',
                    },
                    {
                      prefix: 'lg:',
                      min: '1024px',
                      device: 'Tablet landscape / laptop',
                      usage: '3–4 col grids, full dashboard layout, lg:hidden mobile nav',
                    },
                    {
                      prefix: 'xl:',
                      min: '1280px',
                      device: 'Desktop',
                      usage: 'TOC sidebar shows (xl:block), 4-col component grid',
                    },
                    {
                      prefix: '2xl:',
                      min: '1536px',
                      device: 'Wide desktop',
                      usage: 'max-w-[1440px] container fills viewport, xl:w-64 sidebar',
                    },
                  ].map((bp) => (
                    <tr key={bp.prefix} className="transition-colors hover:bg-secondary-50/50">
                      <td className="px-4 py-3">
                        <code className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-xs font-semibold text-secondary-800">
                          {bp.prefix}
                        </code>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-secondary-600">{bp.min}</td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-600 sm:table-cell">
                        {bp.device}
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-500 lg:table-cell">
                        {bp.usage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Visual breakpoint ruler */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-bronze">
                Visual Ruler (relative to 1536px max)
              </p>
              <div className="relative h-8 overflow-hidden rounded-xl border-2 border-secondary-100">
                <div className="absolute inset-0 bg-secondary-100" />
                <div className="absolute inset-y-0 left-0 w-[41.7%] bg-primary-200/70" />
                <div className="absolute inset-y-0 left-0 w-[50%] bg-primary-300/60" />
                <div className="absolute inset-y-0 left-0 w-[66.7%] bg-primary-400/50" />
                <div className="absolute inset-y-0 left-0 w-[83.3%] bg-primary-500/35" />
                <div className="absolute inset-y-0 left-0 w-full bg-primary-600/20" />
                {[
                  { label: 'sm 640', pct: '41.7%' },
                  { label: 'md 768', pct: '50%' },
                  { label: 'lg 1024', pct: '66.7%' },
                  { label: 'xl 1280', pct: '83.3%' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="absolute inset-y-0 flex items-center"
                    style={{ left: m.pct }}
                  >
                    <div className="h-full w-px bg-primary-700/40" />
                    <span className="ml-0.5 font-mono text-[8px] font-bold text-primary-800">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 Z-INDEX SCALE
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="z-index"
              label="Z-Index Scale"
              description="Controls which elements appear above others on the page"
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  token: 'z-0',
                  value: '0',
                  usage: 'Base content',
                  example: 'Page content, cards, form elements',
                  color: 'bg-secondary-100 text-secondary-600',
                },
                {
                  token: 'z-10',
                  value: '10',
                  usage: 'Slightly elevated',
                  example: 'Sticky table headers, loading overlays on sections',
                  color: 'bg-secondary-200 text-secondary-700',
                },
                {
                  token: 'z-20',
                  value: '20',
                  usage: 'Floating elements',
                  example: 'Floating action buttons, progress indicators',
                  color: 'bg-primary-100 text-primary-700',
                },
                {
                  token: 'z-30',
                  value: '30',
                  usage: 'Sticky panels',
                  example: 'Sticky page sub-headers, inline filters',
                  color: 'bg-primary-200 text-primary-700',
                },
                {
                  token: 'z-40',
                  value: '40',
                  usage: 'Site navigation',
                  example: 'Main header (sticky top-0 z-40), sidebar overlay',
                  color: 'bg-primary-300 text-primary-800',
                },
                {
                  token: 'z-50',
                  value: '50',
                  usage: 'Overlay layer',
                  example: 'Modals, drawers, toasts, dropdowns, tooltips',
                  color: 'bg-primary-600 text-ivory',
                },
              ].map((item) => (
                <div
                  key={item.token}
                  className="flex items-start gap-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-4"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <code className="font-mono text-xs font-bold">{item.value}</code>
                  </div>
                  <div>
                    <code className="font-mono text-xs font-semibold text-secondary-800">
                      {item.token}
                    </code>
                    <p className="mt-0.5 text-xs font-medium text-secondary-700">{item.usage}</p>
                    <p className="mt-0.5 text-[11px] text-secondary-400">{item.example}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 INTERACTIVE STATES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="interactive-states"
              label="Interactive States"
              description="How every component looks when hovered, focused, clicked, disabled, or loading"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Default */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  Default
                </p>
                <Button variant="outline" size="sm" className="w-full">
                  Default State
                </Button>
                <p className="mt-2 font-mono text-[11px] text-secondary-400">
                  border-secondary-200 · bg-ivory
                </p>
              </div>
              {/* Hover */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  Hover
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full hover:border-secondary-300 hover:bg-secondary-50 hover:shadow-md"
                >
                  Hovered State
                </Button>
                <p className="mt-2 font-mono text-[11px] text-secondary-400">
                  border-secondary-300 · bg-secondary-50 · shadow-md
                </p>
              </div>
              {/* Focus */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  Focus (WCAG)
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full ring-4 ring-primary-500/20 ring-offset-2"
                >
                  Focused State
                </Button>
                <p className="mt-2 font-mono text-[11px] text-secondary-400">
                  ring-4 ring-primary-500/20 ring-offset-2
                </p>
              </div>
              {/* Active/Pressed */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  Active / Pressed
                </p>
                <Button variant="primary" size="sm" className="w-full scale-[0.98]">
                  Pressed State
                </Button>
                <p className="mt-2 font-mono text-[11px] text-secondary-400">
                  active:scale-[0.98] · bg-primary-700
                </p>
              </div>
              {/* Disabled */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  Disabled
                </p>
                <Button variant="primary" size="sm" className="w-full" disabled>
                  Disabled State
                </Button>
                <p className="mt-2 font-mono text-[11px] text-secondary-400">
                  opacity-50 · pointer-events-none · cursor-not-allowed
                </p>
              </div>
              {/* Loading */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  Loading
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  isLoading
                  loadingText="Processing…"
                >
                  Loading
                </Button>
                <p className="mt-2 font-mono text-[11px] text-secondary-400">
                  isLoading prop · spinner + loadingText
                </p>
              </div>
            </div>

            {/* Input states */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Default', cls: 'border-secondary-200', desc: 'border-secondary-200' },
                { label: 'Hover', cls: 'border-secondary-300', desc: 'hover:border-secondary-300' },
                {
                  label: 'Focus',
                  cls: 'border-primary-500 ring-4 ring-primary-500/10',
                  desc: 'border-primary-500 ring-4 ring-primary-500/10',
                },
                {
                  label: 'Error',
                  cls: 'border-danger-400 bg-danger-50/50',
                  desc: 'border-danger-400 bg-danger-50/50',
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border-2 border-secondary-100 bg-ivory p-4"
                >
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                    {s.label}
                  </p>
                  <div
                    className={`rounded-xl border-2 bg-ivory px-3 py-2 text-sm text-secondary-500 ${s.cls}`}
                  >
                    ana@powervision.ph
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] text-secondary-400">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 DO'S & DON'TS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="do-donts"
              label="Component Do's & Don'ts"
              description="Common mistakes to avoid when using components"
            />

            {/* ── Button Do/Don't ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Button - Variant Selection
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-success-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Do
                  </p>
                  <div className="text-success-800 space-y-3 text-xs">
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="primary" size="xs">
                          Submit
                        </Button>
                      </div>
                      <p>
                        <strong>One Primary per form/section.</strong> It marks the single most
                        important action. Pair with Outline for cancel.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="outline" size="xs">
                          Cancel
                        </Button>
                      </div>
                      <p>
                        <strong>Outline for cancel/secondary.</strong> Lower visual weight keeps
                        hierarchy clear.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="danger" size="xs">
                          Delete
                        </Button>
                      </div>
                      <p>
                        <strong>Danger only for destructive & irreversible.</strong> Delete, revoke,
                        permanently remove.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="ghost" size="xs">
                          Edit
                        </Button>
                      </div>
                      <p>
                        <strong>Ghost for low-emphasis inline actions.</strong> Table row actions,
                        toolbars, icon-only buttons.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-danger-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Don&apos;t
                  </p>
                  <div className="text-danger-800 space-y-3 text-xs">
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="primary" size="xs">
                          Save
                        </Button>
                        <Button variant="primary" size="xs">
                          Cancel
                        </Button>
                      </div>
                      <p>
                        <strong>Two Primary buttons side by side.</strong> Destroys hierarchy - user
                        doesn&apos;t know which action to take.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="danger" size="xs">
                          Clear
                        </Button>
                      </div>
                      <p>
                        <strong>Danger for reversible actions.</strong> &quot;Clear form&quot; or
                        &quot;Reset&quot; are not destructive - use Outline.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex shrink-0 gap-2">
                        <Button variant="primary" size="xs">
                          Click here to view the case details
                        </Button>
                      </div>
                      <p>
                        <strong>Long labels that describe, not act.</strong> Labels must be
                        verb-first, max 3 words: &quot;View Case&quot; not &quot;Click here to
                        view&quot;.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Typography Do/Don't ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Typography - Hierarchy
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-success-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Do
                  </p>
                  <div className="space-y-3 rounded-xl border-2 border-success-100 bg-ivory p-4">
                    <h2 className="font-display text-xl font-bold text-primary-600">
                      Page Title (H2)
                    </h2>
                    <h4 className="text-base text-bronze">Section Subheading (H4)</h4>
                    <p className="text-sm text-ranger">
                      Body copy uses Roboto Regular in Ranger. Clear reading hierarchy from display
                      to body.
                    </p>
                    <p className="caption">Footnote / caption in Forest</p>
                  </div>
                </div>
                <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-danger-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Don&apos;t
                  </p>
                  <div className="space-y-3 rounded-xl border-2 border-danger-100 bg-ivory p-4">
                    <p className="font-display text-xl font-bold text-ranger">
                      Title in Ranger (wrong color)
                    </p>
                    <p className="text-base font-bold text-primary-600">
                      Body in Green + Bold (wrong role)
                    </p>
                    <p className="text-xs font-bold uppercase text-bronze">
                      ALL CAPS BODY COPY (never)
                    </p>
                    <p className="text-[10px] text-secondary-400">
                      Body at 10px - below 14px minimum
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Spacing Do/Don't ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Spacing & Layout - The 4px Grid Rule
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-success-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Do - use Tailwind spacing tokens
                  </p>
                  <div className="text-success-800 space-y-2 font-mono text-[11px]">
                    <p>
                      <code className="rounded bg-success-100 px-1.5">gap-4</code> → 16px - standard
                      component gap
                    </p>
                    <p>
                      <code className="rounded bg-success-100 px-1.5">p-6</code> → 24px - card
                      padding md
                    </p>
                    <p>
                      <code className="rounded bg-success-100 px-1.5">mb-14</code> → 56px - section
                      spacing
                    </p>
                    <p>
                      <code className="rounded bg-success-100 px-1.5">px-5 py-3</code> → consistent
                      table cell padding
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-danger-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                    Don&apos;t - avoid magic numbers
                  </p>
                  <div className="text-danger-800 space-y-2 font-mono text-[11px]">
                    <p>
                      <code className="rounded bg-danger-100 px-1.5">mt-[13px]</code> → arbitrary
                      value breaks the grid
                    </p>
                    <p>
                      <code className="rounded bg-danger-100 px-1.5">p-[7px]</code> → not on 4px
                      base - use p-2 (8px)
                    </p>
                    <p>
                      <code className="rounded bg-danger-100 px-1.5">gap-[18px]</code> → use gap-4
                      (16px) or gap-5 (20px)
                    </p>
                    <p>
                      <code className="rounded bg-danger-100 px-1.5">
                        style=&#123;&#123; margin: &#39;22px&#39; &#125;&#125;
                      </code>{' '}
                      → inline styles for layout, never
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Color Do/Don't ── */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Color - Never Do
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: 'Bronze on body text',
                    cls: 'text-bronze',
                    sample: 'Session notes saved.',
                    verdict: 'danger',
                    note: 'Bronze = 3.2:1 ratio at 14px. Fails AA. Use for large headings only.',
                  },
                  {
                    label: 'Custom hex overrides',
                    cls: 'text-[#e53e3e]',
                    sample: 'Error: required field',
                    verdict: 'danger',
                    note: 'Use text-danger-600 (Auburn). Never raw hex - breaks the token system.',
                  },
                  {
                    label: 'Green on Green',
                    cls: 'text-primary-400',
                    sample: 'Active status text',
                    verdict: 'danger',
                    note: 'primary-400 on primary-50 backgrounds = too low contrast. Use primary-700+.',
                  },
                  {
                    label: 'White text anywhere',
                    cls: 'text-white',
                    sample: 'Submit',
                    verdict: 'danger',
                    note: 'Use text-ivory. Pure #FFFFFF is not a brand token - use the brand "white".',
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border-2 border-danger-100 bg-danger-50 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-danger-700">
                        ✗ {c.label}
                      </p>
                    </div>
                    <div className="mb-2 rounded-xl border-2 border-danger-100 bg-ivory px-3 py-2">
                      <p className={`text-sm ${c.cls}`}>{c.sample}</p>
                    </div>
                    <p className="text-[11px] text-danger-700">{c.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Component States Do/Don't */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-success-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Do
                </p>
                <div className="space-y-2">
                  {[
                    {
                      code: '<Skeleton className="h-4 w-full" />',
                      note: 'Show skeleton loaders while data fetches',
                    },
                    {
                      code: '<EmptyState icon={…} title="No cases" />',
                      note: 'Show empty state with action when list is empty',
                    },
                    {
                      code: 'toast.error(title, message)',
                      note: 'Show error toast when an API call fails',
                    },
                  ].map((d) => (
                    <div
                      key={d.code}
                      className="rounded-xl border-2 border-success-100 bg-ivory px-3 py-2"
                    >
                      <code className="text-success-800 block font-mono text-[10px]">{d.code}</code>
                      <p className="mt-0.5 text-[11px] text-success-600">{d.note}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-danger-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  Don&apos;t
                </p>
                <div className="space-y-2">
                  {[
                    {
                      code: '<div className="h-4" />',
                      note: 'Never use empty divs as loading placeholders',
                    },
                    {
                      code: '{data && <Table ... />}',
                      note: 'Never render nothing when data is absent - show empty state',
                    },
                    {
                      code: 'catch (e) { console.log(e) }',
                      note: 'Never swallow errors silently - always notify the user',
                    },
                  ].map((d) => (
                    <div
                      key={d.code}
                      className="rounded-xl border-2 border-danger-100 bg-ivory px-3 py-2"
                    >
                      <code className="text-danger-800 block font-mono text-[10px]">{d.code}</code>
                      <p className="mt-0.5 text-[11px] text-danger-600">{d.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Component Anatomy Do/Don't */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-success-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  Do
                </p>
                <div className="space-y-2">
                  {[
                    {
                      code: 'border-2 border-secondary-100',
                      note: 'Always use border-2 for standard width',
                    },
                    {
                      code: 'rounded-xl (buttons, inputs)',
                      note: 'Use rounded-xl (16px) for interactive controls',
                    },
                    {
                      code: 'rounded-2xl (cards, dialogs)',
                      note: 'Use rounded-2xl (24px) for container elements',
                    },
                  ].map((d) => (
                    <div
                      key={d.code}
                      className="rounded-xl border-2 border-success-100 bg-ivory px-3 py-2"
                    >
                      <code className="text-success-800 block font-mono text-[10px]">{d.code}</code>
                      <p className="mt-0.5 text-[11px] text-success-600">{d.note}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-danger-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                  Don&apos;t
                </p>
                <div className="space-y-2">
                  {[
                    {
                      code: 'border border-gray-200',
                      note: 'Never use border (1px) or gray-* tokens',
                    },
                    {
                      code: 'rounded-md',
                      note: 'Never use rounded-md - use rounded-xl or rounded-2xl',
                    },
                    {
                      code: 'bg-white',
                      note: 'Never use bg-white - use bg-ivory for brand warmth',
                    },
                  ].map((d) => (
                    <div
                      key={d.code}
                      className="rounded-xl border-2 border-danger-100 bg-ivory px-3 py-2"
                    >
                      <code className="text-danger-800 block font-mono text-[10px]">{d.code}</code>
                      <p className="mt-0.5 text-[11px] text-danger-600">{d.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 FORM COMPONENTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="form-components"
              label="Form Controls"
              description="Form controls follow a consistent label, input, hint, error hierarchy - all states are keyboard-accessible"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {/* Button Variants */}
              <PreviewCard title="Button - Variants">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Button variant="primary" size="sm">
                      Primary
                    </Button>
                    <Button variant="secondary" size="sm">
                      Secondary
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                      Outline
                    </Button>
                    <Button variant="danger" size="sm">
                      Danger
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      Ghost
                    </Button>
                    <Button variant="link" size="sm">
                      Link
                    </Button>
                  </div>
                  <p className="max-w-[200px] text-center text-[10px] leading-relaxed text-secondary-500">
                    Use <span className="font-semibold text-primary-600">link</span> variant inline:{' '}
                    &ldquo;Session saved.{' '}
                    <Button variant="link" size="sm" className="inline h-auto p-0 text-[10px]">
                      View case
                    </Button>
                    &rdquo;
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="success" size="sm">
                      Success
                    </Button>
                    <Button variant="warning" size="sm">
                      Warning
                    </Button>
                  </div>
                  <p className="text-center font-mono text-[9px] text-secondary-400">
                    8 variants total · link = inline prose action
                  </p>
                </div>
              </PreviewCard>

              {/* Button Sizes */}
              <PreviewCard title="Button - Sizes">
                <div className="flex flex-wrap items-end justify-center gap-2">
                  <div className="flex flex-col items-center gap-1.5">
                    <Button size="xs">XS</Button>
                    <span className="font-mono text-[9px] text-secondary-400">h-8</span>
                    <span className="text-[8px] font-semibold text-danger-600">
                      Not for mobile*
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Button size="sm">SM</Button>
                    <span className="font-mono text-[9px] text-secondary-400">h-9</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Button size="md">MD</Button>
                    <span className="font-mono text-[9px] text-secondary-400">h-11</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Button size="lg">LG</Button>
                    <span className="font-mono text-[9px] text-secondary-400">h-12</span>
                  </div>
                  <div className="flex flex-col items-center gap-1.5">
                    <Button size="xl">XL</Button>
                    <span className="font-mono text-[9px] text-secondary-400">h-14</span>
                  </div>
                </div>
                <p className="mt-2 text-center text-[9px] text-danger-600">
                  * xs (32px) fails WCAG 2.5.5 touch target (44px min). Desktop only.
                </p>
              </PreviewCard>

              {/* Button States */}
              <PreviewCard title="Button - States">
                <div className="flex flex-col items-center gap-3">
                  <Button variant="primary" size="sm" isLoading loadingText="Saving...">
                    Saving
                  </Button>
                  <Button variant="outline" size="sm" disabled>
                    Disabled
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="success" size="sm">
                      Success
                    </Button>
                    <Button variant="warning" size="sm">
                      Warning
                    </Button>
                  </div>
                </div>
              </PreviewCard>

              {/* Input */}
              <PreviewCard title="Input">
                <div className="w-full max-w-[220px] space-y-3">
                  <Input label="Full Name" placeholder="e.g. Ana Santos" inputSize="sm" />
                  <Input
                    label="Email"
                    placeholder="e.g. ana@powervision.ph"
                    inputSize="sm"
                    error="Invalid email address"
                  />
                </div>
              </PreviewCard>

              {/* Input states */}
              <PreviewCard title="Input - Focus">
                <div className="w-full max-w-[220px]">
                  <Input
                    label="Email Address"
                    placeholder="ana@powervision.ph"
                    inputSize="sm"
                    className="border-primary-500 ring-4 ring-primary-500/10"
                  />
                  <p className="mt-2 font-mono text-[10px] text-secondary-400">
                    border-primary-500 + ring-4 ring-primary-500/10
                  </p>
                </div>
              </PreviewCard>

              <PreviewCard title="Input - States">
                <div className="w-full max-w-[220px] space-y-3">
                  <Input label="Client ID" value="EAP-001" inputSize="sm" disabled />
                  <Input
                    label="Email"
                    value="bad-email"
                    inputSize="sm"
                    variant="error"
                    error="Invalid email address."
                  />
                  <Input
                    label="Email Verified"
                    value="ana@powervision.ph"
                    inputSize="sm"
                    variant="success"
                  />
                  <Input
                    label="With Icon"
                    placeholder="Search…"
                    inputSize="sm"
                    icon={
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
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    }
                  />
                </div>
              </PreviewCard>

              {/* Textarea */}
              <PreviewCard title="Textarea">
                <div className="w-full max-w-[240px] space-y-3">
                  <Textarea
                    label="Session Notes"
                    placeholder="Write observations…"
                    textareaSize="sm"
                    className="min-h-[60px]"
                  />
                  <Textarea
                    label="Case Summary"
                    placeholder="Required field"
                    textareaSize="sm"
                    className="min-h-[50px]"
                    error="Case summary is required"
                  />
                  <Textarea
                    label="Archived Notes"
                    value="Closed by Dr. Reyes"
                    textareaSize="sm"
                    className="min-h-[50px]"
                    disabled
                  />
                </div>
              </PreviewCard>

              {/* Select */}
              <PreviewCard title="Select">
                <div className="w-full max-w-[220px] space-y-3">
                  <SelectField label="Case Type">
                    <Select>
                      <SelectTrigger size="sm">
                        <SelectValue placeholder="Choose type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="counseling">Counseling</SelectItem>
                        <SelectItem value="crisis">Crisis Intervention</SelectItem>
                        <SelectItem value="coaching">Life Coaching</SelectItem>
                      </SelectContent>
                    </Select>
                  </SelectField>
                  <SelectField label="Provider">
                    <Select disabled>
                      <SelectTrigger size="sm">
                        <SelectValue placeholder="Locked" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="locked">Locked</SelectItem>
                      </SelectContent>
                    </Select>
                  </SelectField>
                </div>
              </PreviewCard>

              {/* Radio Group */}
              <PreviewCard title="Radio Group">
                <div className="w-full max-w-[220px] space-y-2">
                  <p className="mb-2 text-sm font-medium text-secondary-700">Priority Level</p>
                  {['Standard', 'Urgent', 'Critical'].map((opt) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-sm transition-all ${radioValue === opt ? 'border-primary-600 bg-primary-50 font-medium text-primary-700' : 'border-secondary-200 bg-ivory text-secondary-700 hover:border-secondary-300'}`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${radioValue === opt ? 'border-primary-600' : 'border-secondary-300'}`}
                      >
                        {radioValue === opt && (
                          <span className="h-2 w-2 rounded-full bg-primary-600" />
                        )}
                      </span>
                      <input
                        type="radio"
                        name="priority"
                        value={opt}
                        checked={radioValue === opt}
                        onChange={(e) => setRadioValue(e.target.value)}
                        className="sr-only"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              </PreviewCard>

              {/* Checkbox */}
              <PreviewCard title="Checkbox">
                <div className="flex flex-col gap-3">
                  <Checkbox
                    label="Checked"
                    checked={checked}
                    onCheckedChange={(v) => setChecked(v === true)}
                  />
                  <Checkbox label="Unchecked" />
                  <Checkbox label="Disabled" disabled />
                </div>
              </PreviewCard>

              {/* Switch */}
              <PreviewCard title="Switch">
                <div className="flex flex-col items-start gap-3">
                  <Switch
                    label="Notifications on"
                    checked={switchOn}
                    onCheckedChange={setSwitchOn}
                  />
                  <Switch label="Disabled off" checked={false} disabled />
                </div>
              </PreviewCard>

              {/* Label (standalone) */}
              <PreviewCard title="Label">
                <div className="w-full max-w-[220px] space-y-4">
                  <div>
                    <Label htmlFor="demo-input">
                      Full Name <span className="text-danger-500">*</span>
                    </Label>
                    <input
                      id="demo-input"
                      className="input input-sm mt-1 h-10 w-full rounded-xl border-2 border-secondary-200 bg-ivory px-3 text-sm placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none"
                      placeholder="e.g. Ana Santos"
                    />
                  </div>
                  <div>
                    <Label>Disabled Field</Label>
                    <input
                      className="input h-10 w-full cursor-not-allowed rounded-xl border-2 border-secondary-200 bg-secondary-50 px-3 text-sm text-secondary-500"
                      value="Read only"
                      disabled
                      readOnly
                    />
                  </div>
                </div>
              </PreviewCard>

              {/* CheckboxGroup */}
              <PreviewCard title="Checkbox Group">
                <div className="w-full max-w-[220px]">
                  <CheckboxGroup label="Notification Preferences">
                    <Checkbox label="Email alerts" defaultChecked />
                    <Checkbox label="SMS notifications" defaultChecked />
                    <Checkbox label="Push notifications" />
                    <Checkbox label="Weekly digest" disabled />
                  </CheckboxGroup>
                </div>
              </PreviewCard>

              {/* Tabs - all 3 variants */}
              <PreviewCard title="Tabs - Default">
                <div className="w-full max-w-[250px]">
                  <Tabs defaultValue="tab1">
                    <TabsList variant="default">
                      <TabsTrigger value="tab1" variant="default">
                        Overview
                      </TabsTrigger>
                      <TabsTrigger value="tab2" variant="default">
                        Details
                      </TabsTrigger>
                      <TabsTrigger value="tab3" variant="default">
                        Notes
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="tab1" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        Case overview - status, priority, and assigned counselor.
                      </p>
                    </TabsContent>
                    <TabsContent value="tab2" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        Client details - contact info, referral source, and intake date.
                      </p>
                    </TabsContent>
                    <TabsContent value="tab3" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        Session notes and follow-up actions from the last appointment.
                      </p>
                    </TabsContent>
                  </Tabs>
                </div>
              </PreviewCard>

              <PreviewCard title="Tabs - Pills">
                <div className="w-full max-w-[250px]">
                  <Tabs defaultValue="tab1">
                    <TabsList variant="pills">
                      <TabsTrigger value="tab1" variant="pills">
                        All
                      </TabsTrigger>
                      <TabsTrigger value="tab2" variant="pills">
                        Active
                      </TabsTrigger>
                      <TabsTrigger value="tab3" variant="pills">
                        Closed
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="tab1" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        15 cases total across all statuses.
                      </p>
                    </TabsContent>
                    <TabsContent value="tab2" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        8 active cases currently in progress.
                      </p>
                    </TabsContent>
                    <TabsContent value="tab3" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        7 cases resolved and closed this quarter.
                      </p>
                    </TabsContent>
                  </Tabs>
                </div>
              </PreviewCard>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 DATA DISPLAY COMPONENTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="data-components"
              label="Data Display"
              description="Components for presenting case data, user profiles, and status indicators"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {/* Badge variants */}
              <PreviewCard title="Badge">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Badge variant="default" size="sm">
                    Default
                  </Badge>
                  <Badge variant="success" size="sm" dot>
                    Active
                  </Badge>
                  <Badge variant="warning" size="sm">
                    Pending
                  </Badge>
                  <Badge variant="danger" size="sm">
                    Critical
                  </Badge>
                  <Badge variant="info" size="sm">
                    Info
                  </Badge>
                  <Badge variant="secondary" size="sm">
                    Secondary
                  </Badge>
                  <Badge variant="outline" size="sm">
                    Outline
                  </Badge>
                  <Badge variant="gradient" size="sm">
                    Gradient
                  </Badge>
                </div>
              </PreviewCard>

              <PreviewCard title="Badge - Sizes">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="default" size="sm">
                      Small
                    </Badge>
                    <Badge variant="default" size="md">
                      Medium
                    </Badge>
                    <Badge variant="default" size="lg">
                      Large
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="success" size="sm" dot>
                      Active
                    </Badge>
                    <Badge variant="success" size="md" dot>
                      Active
                    </Badge>
                    <Badge variant="success" size="lg" dot>
                      Active
                    </Badge>
                  </div>
                  <p className="text-center font-mono text-[9px] text-secondary-400">
                    sm (default) · md · lg
                  </p>
                </div>
              </PreviewCard>

              {/* Status & Priority Badges */}
              <PreviewCard title="Status / Priority Badges">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <StatusBadge status="new" />
                  <StatusBadge status="in_progress" />
                  <StatusBadge status="completed" />
                  <StatusBadge status="closed" />
                  <StatusBadge status="urgent" />
                  <PriorityBadge priority="critical" />
                  <PriorityBadge priority="high" />
                  <PriorityBadge priority="medium" />
                  <PriorityBadge priority="low" />
                </div>
              </PreviewCard>

              {/* Table */}
              <PreviewCard title="Table">
                <div className="w-full text-sm">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Case #</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">EAP-001</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar name="Ana Santos" size="xs" />
                            <span>Ana Santos</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status="active" />
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">EAP-002</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar name="Marco Reyes" size="xs" />
                            <span>Marco Reyes</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <StatusBadge status="in_progress" />
                            <PriorityBadge priority="high" />
                          </div>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">EAP-003</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar name="Ben Lim" size="xs" />
                            <span>Ben Lim</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StatusBadge status="completed" />
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </PreviewCard>

              {/* Table Empty */}
              <PreviewCard title="Table - Empty State">
                <div className="w-full text-sm">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Role</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableEmpty message="No users found. Invite your first user." />
                    </TableBody>
                  </Table>
                </div>
              </PreviewCard>

              {/* Avatar */}
              <PreviewCard title="Avatar">
                <div className="flex items-end gap-4">
                  {[
                    {
                      size: 'xs' as const,
                      name: 'Ana Santos',
                      status: 'online' as const,
                      px: '24px',
                    },
                    { size: 'sm' as const, name: 'Ben Cruz', status: 'away' as const, px: '32px' },
                    { size: 'md' as const, name: 'Carla Lim', status: 'busy' as const, px: '40px' },
                    {
                      size: 'lg' as const,
                      name: 'David Tan',
                      status: 'offline' as const,
                      px: '48px',
                    },
                    {
                      size: 'xl' as const,
                      name: 'Elena Reyes',
                      status: 'online' as const,
                      px: '64px',
                    },
                  ].map((a) => (
                    <div key={a.size} className="flex flex-col items-center gap-1.5">
                      <Avatar name={a.name} size={a.size} status={a.status} />
                      <span className="font-mono text-[10px] text-secondary-400">
                        {a.size} {a.px}
                      </span>
                    </div>
                  ))}
                </div>
              </PreviewCard>

              {/* Stat Card - positive */}
              <PreviewCard title="Stat Card - Positive">
                <div className="w-full">
                  <StatCard
                    label="Active Cases"
                    value={142}
                    change="+12%"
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
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    }
                  />
                </div>
              </PreviewCard>

              {/* Stat Card - negative */}
              <PreviewCard title="Stat Card - Negative">
                <div className="w-full">
                  <StatCard
                    label="Missed Sessions"
                    value={8}
                    change="-3 this week"
                    changeType="negative"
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
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    }
                  />
                </div>
              </PreviewCard>

              {/* Description List */}
              <PreviewCard title="Description List">
                <div className="w-full divide-y divide-secondary-100 text-sm">
                  {[
                    ['Client', 'Ana Santos'],
                    ['Case Type', 'Counseling'],
                    ['Sessions', '6 of 8'],
                    ['Status', 'Active'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2">
                      <span className="text-secondary-500">{k}</span>
                      <span className="font-medium text-secondary-900">{v}</span>
                    </div>
                  ))}
                </div>
              </PreviewCard>

              {/* Card component */}
              <PreviewCard title="Card">
                <Card variant="default" hover className="w-full">
                  <CardHeader>
                    <div>
                      <CardTitle className="text-sm">Session Summary</CardTitle>
                      <CardDescription>Week of Feb 17–21, 2026</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-secondary-600">
                      3 sessions completed this week across 2 active cases.
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button variant="ghost" size="xs">
                      View All
                    </Button>
                  </CardFooter>
                </Card>
              </PreviewCard>

              {/* Table with Footer */}
              <PreviewCard title="Table - Footer">
                <div className="w-full text-sm">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Sessions</TableCell>
                        <TableCell className="text-right font-medium">6</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Cases</TableCell>
                        <TableCell className="text-right font-medium">12</TableCell>
                      </TableRow>
                    </TableBody>
                    <TableFooter>
                      <TableRow>
                        <TableCell className="font-semibold">Total</TableCell>
                        <TableCell className="text-right font-bold text-primary-600">18</TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>
              </PreviewCard>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 LAYOUT COMPONENTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="layout-components"
              label="Layout System"
              description="Structural primitives for page grids, content stacking, and section spacing"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {/* Grid */}
              <PreviewCard title="Grid Layout">
                <Grid cols={3} className="w-full max-w-[260px] gap-2">
                  {['EAP-001', 'EAP-002', 'EAP-003', 'EAP-004', 'EAP-005', 'EAP-006'].map((id) => (
                    <div
                      key={id}
                      className="flex h-10 items-center justify-center rounded-xl bg-primary-50 text-xs font-semibold text-primary-700"
                    >
                      {id}
                    </div>
                  ))}
                </Grid>
              </PreviewCard>

              {/* Stack */}
              <PreviewCard title="Stack Layout">
                <Stack gap="sm" className="w-full max-w-[240px]">
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 px-4 py-2 text-xs text-secondary-600">
                    Patient intake form
                  </div>
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 px-4 py-2 text-xs text-secondary-600">
                    Session notes
                  </div>
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50 px-4 py-2 text-xs text-secondary-600">
                    Provider assignment
                  </div>
                </Stack>
              </PreviewCard>

              {/* Card with padding variants */}
              <PreviewCard title="Card - Variants">
                <div className="flex w-full max-w-[240px] flex-col gap-2">
                  <Card variant="default" padding="sm" className="text-xs text-secondary-600">
                    <span className="font-semibold text-secondary-900">12 Active Cases</span>
                    <span className="mt-0.5 block text-secondary-400">Updated 5 min ago</span>
                  </Card>
                  <Card variant="outlined" padding="sm" className="text-xs text-secondary-600">
                    <span className="font-semibold text-secondary-900">3 Pending Reviews</span>
                    <span className="mt-0.5 block text-secondary-400">
                      Requires manager approval
                    </span>
                  </Card>
                  <Card variant="elevated" padding="sm" className="text-xs text-secondary-600">
                    <span className="font-semibold text-secondary-900">1 Critical Case</span>
                    <span className="mt-0.5 block text-danger-500">Immediate attention needed</span>
                  </Card>
                  <Card variant="gradient" padding="sm" className="text-xs text-secondary-600">
                    <span className="font-semibold text-secondary-900">Weekly Utilization</span>
                    <span className="mt-0.5 block text-secondary-400">
                      87% of sessions completed this week
                    </span>
                  </Card>
                </div>
              </PreviewCard>

              {/* Container sizes */}
              <PreviewCard title="Container">
                <div className="w-full max-w-[260px] space-y-2">
                  {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
                    <Container key={size} size={size} className="rounded-lg bg-primary-50 px-0">
                      <div className="flex h-6 items-center justify-center">
                        <span className="font-mono text-[10px] font-semibold text-primary-700">
                          {size}
                        </span>
                      </div>
                    </Container>
                  ))}
                  <p className="font-mono text-[10px] text-secondary-400">
                    sm=3xl · md=5xl · lg=6xl · xl=7xl
                  </p>
                </div>
              </PreviewCard>

              {/* Section spacing */}
              <PreviewCard title="Section Spacing">
                <div className="w-full max-w-[240px] space-y-1">
                  {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
                    <Section key={s} spacing={s} className="rounded-xl bg-primary-50">
                      <div className="flex h-5 items-center justify-center">
                        <span className="font-mono text-[10px] text-primary-700">
                          spacing=&quot;{s}&quot;
                        </span>
                      </div>
                    </Section>
                  ))}
                </div>
              </PreviewCard>

              {/* Flex */}
              <PreviewCard title="Flex">
                <div className="w-full max-w-[240px] space-y-3">
                  <Flex
                    gap="sm"
                    align="center"
                    justify="between"
                    className="rounded-xl border-2 border-secondary-100 px-3 py-2"
                  >
                    <span className="text-xs text-secondary-600">justify-between</span>
                    <Badge variant="default" size="sm">
                      12
                    </Badge>
                  </Flex>
                  <Flex
                    gap="sm"
                    align="center"
                    justify="center"
                    className="rounded-xl border-2 border-secondary-100 px-3 py-2"
                  >
                    <Avatar name="Ana Santos" size="xs" />
                    <span className="text-xs text-secondary-700">Ana Santos</span>
                  </Flex>
                  <Flex
                    gap="xs"
                    wrap
                    className="rounded-xl border-2 border-secondary-100 px-3 py-2"
                  >
                    {['Counseling', 'Crisis', 'Coaching'].map((t) => (
                      <Badge key={t} variant="secondary" size="sm">
                        {t}
                      </Badge>
                    ))}
                  </Flex>
                </div>
              </PreviewCard>

              {/* Divider & Spacer */}
              <PreviewCard title="Divider & Spacer">
                <div className="w-full max-w-[220px]">
                  <p className="text-xs text-secondary-600">Account details</p>
                  <Divider className="my-3" />
                  <p className="text-xs text-secondary-600">Emergency contacts</p>
                  <Spacer size="sm" />
                  <div className="rounded-xl bg-secondary-50 px-3 py-2 text-xs text-secondary-500">
                    Notification preferences
                  </div>
                  <Spacer size="md" />
                  <div className="rounded-xl bg-secondary-50 px-3 py-2 text-xs text-secondary-500">
                    Billing information
                  </div>
                </div>
              </PreviewCard>
            </div>

            {/* ── Responsive 12-column grid ── */}
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                12-Column Responsive Grid
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                  <p className="text-xs text-secondary-500">
                    Columns collapse from 12 on desktop to 8 on tablet to 4 on mobile. All layout
                    decisions snap to this grid.
                  </p>
                </div>
                {[
                  { label: 'Desktop', breakpoint: 'xl 1280px+', cols: 12, active: 12 },
                  { label: 'Laptop', breakpoint: 'lg 1024px', cols: 12, active: 12 },
                  { label: 'Tablet', breakpoint: 'md 768px', cols: 12, active: 8 },
                  { label: 'Mobile', breakpoint: 'sm 640px', cols: 4, active: 4 },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center gap-4 border-b border-secondary-100 px-5 py-3 last:border-0"
                  >
                    <div className="w-20 shrink-0">
                      <p className="text-xs font-semibold text-secondary-800">{row.label}</p>
                      <p className="text-[10px] text-secondary-400">{row.breakpoint}</p>
                    </div>
                    <div className="flex flex-1 gap-0.5">
                      {Array.from({ length: row.cols }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-5 flex-1 rounded-sm ${i < row.active ? 'bg-primary-500' : 'bg-secondary-100'}`}
                        />
                      ))}
                    </div>
                    <p className="w-10 shrink-0 text-right text-xs font-semibold text-secondary-500">
                      {row.active} col
                    </p>
                  </div>
                ))}
              </div>
              {/* Common layout patterns */}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  { pattern: 'App Shell', structure: 'Sidebar 256px + fluid main content area' },
                  { pattern: 'Detail Page', structure: '8-col content + 4-col sidebar panel' },
                  { pattern: 'Form Layout', structure: 'Single column, max 640px, centred' },
                ].map((p) => (
                  <div
                    key={p.pattern}
                    className="rounded-xl border-2 border-secondary-100 bg-secondary-50/50 p-4"
                  >
                    <p className="text-xs font-semibold text-secondary-800">{p.pattern}</p>
                    <p className="mt-1 text-[11px] text-secondary-500">{p.structure}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 NAVIGATION COMPONENTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="nav-components"
              label="Navigation"
              description="Navigation components used throughout the app"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {/* Sidebar */}
              <PreviewCard title="Sidebar Nav">
                <div className="w-full max-w-[200px] space-y-1 rounded-xl border-2 border-secondary-100 bg-ivory p-3">
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-xl border-2 border-primary-100 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"
                      />
                    </svg>
                    Dashboard
                  </div>
                  {/* Cases */}
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
                    <svg
                      className="h-4 w-4 text-secondary-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    Cases
                  </div>
                  {/* Hotline — phone icon */}
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
                    <svg
                      className="h-4 w-4 text-secondary-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    Hotline
                  </div>
                  {/* Employees — people icon */}
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
                    <svg
                      className="h-4 w-4 text-secondary-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Employees
                  </div>
                  {/* Disabled/future sprint item */}
                  <div className="flex cursor-not-allowed items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-secondary-300 opacity-50">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                    <span>Reports</span>
                  </div>
                </div>
              </PreviewCard>

              {/* Navbar */}
              <PreviewCard title="Top Navbar">
                <div className="w-full rounded-xl border-2 border-secondary-100 bg-ivory px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary-600">
                        <svg
                          className="h-3.5 w-3.5 text-ivory"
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
                      <span className="font-display text-sm font-bold text-primary-600">
                        PowerVision
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="font-semibold text-primary-600">Dashboard</span>
                      <span className="cursor-pointer text-secondary-500 hover:text-secondary-700">
                        Cases
                      </span>
                      <span className="cursor-pointer text-secondary-500 hover:text-secondary-700">
                        Reports
                      </span>
                    </div>
                  </div>
                </div>
              </PreviewCard>

              {/* Tabs */}
              <PreviewCard title="Tabs - Underline">
                <div className="w-full max-w-[250px]">
                  <Tabs defaultValue="overview">
                    <TabsList variant="underline">
                      <TabsTrigger value="overview" variant="underline">
                        Overview
                      </TabsTrigger>
                      <TabsTrigger value="sessions" variant="underline">
                        Sessions
                      </TabsTrigger>
                      <TabsTrigger value="notes" variant="underline">
                        Notes
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="overview" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        Case overview - status and assigned counselor.
                      </p>
                    </TabsContent>
                    <TabsContent value="sessions" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        4 sessions scheduled - next on Friday at 2 PM.
                      </p>
                    </TabsContent>
                    <TabsContent value="notes" className="mt-3">
                      <p className="text-sm text-secondary-600">
                        Last note added 2 days ago by Dr. Santos.
                      </p>
                    </TabsContent>
                  </Tabs>
                </div>
              </PreviewCard>

              {/* Pagination (pattern, not a component) */}
              <PreviewCard title="Pagination (Pattern)">
                <div className="flex items-center gap-1">
                  <button className="flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-sm text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                    Prev
                  </button>
                  <button className="h-9 w-9 cursor-pointer rounded-xl bg-primary-600 text-sm font-semibold text-ivory">
                    1
                  </button>
                  <button className="h-9 w-9 cursor-pointer rounded-xl text-sm text-secondary-600 hover:bg-secondary-100">
                    2
                  </button>
                  <button className="h-9 w-9 cursor-pointer rounded-xl text-sm text-secondary-600 hover:bg-secondary-100">
                    3
                  </button>
                  <button className="flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-sm text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700">
                    Next
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
                <p className="mt-2 text-center text-[9px] text-secondary-500">
                  Pattern only - use{' '}
                  <code className="rounded bg-secondary-100 px-1 font-mono">usePagination</code>{' '}
                  hook + these styles. Not an importable component.
                </p>
              </PreviewCard>

              {/* Breadcrumbs */}
              <PreviewCard title="Breadcrumbs">
                <div className="flex flex-col gap-4">
                  <Breadcrumbs
                    items={[
                      { label: 'Dashboard', href: '#' },
                      { label: 'Cases', href: '#' },
                      { label: 'EAP-001' },
                    ]}
                  />
                </div>
              </PreviewCard>

              {/* Text Links */}
              <PreviewCard title="Text Links - Variants + Sizes">
                <div className="flex flex-col items-start gap-3">
                  <div className="space-y-1.5">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-bronze">
                      Variants
                    </p>
                    <TextLink href="#" variant="primary">
                      Primary link
                    </TextLink>
                    <TextLink href="#" variant="secondary" className="block">
                      Secondary link
                    </TextLink>
                    <TextLink href="#" variant="muted" className="block">
                      Muted link
                    </TextLink>
                    <TextLink href="#" variant="arrow">
                      View all cases
                    </TextLink>
                    <TextLink href="#" variant="arrow" direction="left">
                      Go back
                    </TextLink>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-bronze">
                      Sizes
                    </p>
                    <TextLink href="#" variant="primary" size="sm">
                      Small link (sm)
                    </TextLink>
                    <TextLink href="#" variant="primary" size="md" className="block">
                      Medium link (md - default)
                    </TextLink>
                    <TextLink href="#" variant="primary" size="lg" className="block">
                      Large link (lg)
                    </TextLink>
                  </div>
                </div>
              </PreviewCard>

              {/* Card Link */}
              <PreviewCard title="Card Link - default">
                <CardLink href="#" variant="default" padding="sm" className="w-full max-w-[220px]">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary-50 p-2">
                      <svg
                        className="h-5 w-5 text-primary-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-secondary-900">Open Cases</p>
                      <p className="text-xs text-secondary-500">12 active</p>
                    </div>
                  </div>
                </CardLink>
              </PreviewCard>

              <PreviewCard title="Card Link - outline + padding">
                <div className="flex w-full max-w-[220px] flex-col gap-3">
                  <CardLink href="#" variant="outline" padding="sm">
                    <p className="text-xs font-semibold text-secondary-700">View All Cases</p>
                    <p className="text-[11px] text-secondary-400">12 active, 3 pending review</p>
                  </CardLink>
                  <CardLink href="#" variant="default" padding="lg">
                    <p className="text-xs font-semibold text-secondary-700">Session Schedule</p>
                    <p className="text-[11px] text-secondary-400">Next session: Friday at 2 PM</p>
                  </CardLink>
                  <CardLink href="#" variant="default" padding="none" className="border-dashed p-3">
                    <p className="text-xs font-semibold text-secondary-700">Provider Roster</p>
                    <p className="text-[11px] text-secondary-400">8 counselors available today</p>
                  </CardLink>
                </div>
              </PreviewCard>

              {/* NavGroup - sidebar section grouper.
                  NOTE: This demo intentionally shows Dashboard + Users in the sidebar,
                  while the mobile nav demo above shows Dashboard + Cases + Providers + Settings.
                  They demonstrate different nav contexts — do not "align" them. */}
              <PreviewCard title="Nav Group">
                <div className="w-full max-w-[200px] space-y-3 rounded-xl border-2 border-secondary-100 bg-ivory p-3">
                  <NavGroup label="Main">
                    <div className="flex items-center gap-2.5 rounded-xl border-2 border-primary-100 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700">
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
                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"
                        />
                      </svg>
                      Dashboard
                    </div>
                    <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
                      <svg
                        className="h-4 w-4 text-secondary-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Users
                    </div>
                  </NavGroup>
                  <NavGroup label="Settings">
                    <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
                      <svg
                        className="h-4 w-4 text-secondary-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Settings
                    </div>
                  </NavGroup>
                </div>
              </PreviewCard>

              {/* MobileNav */}
              <PreviewCard title="Mobile Nav">
                <div className="relative w-full max-w-[280px]">
                  <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                    {/* simulated phone screen content */}
                    <div className="h-20 bg-gradient-to-br from-secondary-50 to-ivory" />
                    {/* MobileNav rendered inline (not fixed) for preview */}
                    <div className="flex items-center justify-around border-t-2 border-secondary-100 bg-ivory px-2 py-2">
                      {[
                        {
                          label: 'Dashboard',
                          icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4',
                          active: true,
                        },
                        {
                          label: 'Cases',
                          icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
                          active: false,
                        },
                        {
                          label: 'Providers',
                          icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
                          active: false,
                        },
                        {
                          label: 'Settings',
                          icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
                          active: false,
                        },
                      ].map((item) => (
                        <button
                          key={item.label}
                          className={`flex flex-col items-center gap-1 px-3 py-1.5 text-[10px] ${item.active ? 'font-semibold text-primary-600' : 'text-secondary-500'}`}
                        >
                          <svg
                            className={`h-5 w-5 ${item.active ? 'text-primary-600' : 'text-secondary-400'}`}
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
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-center font-mono text-[10px] text-secondary-400">
                    MobileNav · fixed bottom-0 · lg:hidden
                  </p>
                </div>
              </PreviewCard>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 NAVLINK VARIANTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="nav-link-variants"
              label="NavLink - All Variants"
              description="NavLink auto-activates based on the current route - five variants for sidebar, top nav, tabs, pills, and mobile. Pass disabled to suppress navigation on restricted routes."
            />
            {/* Usage note */}
            <div className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-primary-100 bg-primary-50/50 p-4">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-primary-600"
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
              <p className="text-xs text-secondary-600">
                <strong className="text-secondary-800">Active state is automatic</strong> -{' '}
                <code className="rounded bg-secondary-200 px-1 py-0.5 font-mono text-[10px]">
                  NavLink
                </code>{' '}
                calls{' '}
                <code className="rounded bg-secondary-200 px-1 py-0.5 font-mono text-[10px]">
                  usePathname()
                </code>{' '}
                internally. Items matching the current URL receive{' '}
                <code className="rounded bg-secondary-200 px-1 py-0.5 font-mono text-[10px]">
                  data-[active=true]
                </code>{' '}
                styles automatically. Demos below use{' '}
                <code className="rounded bg-secondary-200 px-1 py-0.5 font-mono text-[10px]">
                  href=&quot;/ui-kit&quot;
                </code>{' '}
                to simulate an active link on this page.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Sidebar variant */}
              <PreviewCard title="NavLink - sidebar">
                <div className="w-full max-w-[200px] space-y-1 rounded-xl border-2 border-secondary-100 bg-ivory p-2">
                  <NavLink
                    href="/ui-kit"
                    variant="sidebar"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"
                        />
                      </svg>
                    }
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    href="/dashboard/cases"
                    variant="sidebar"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    }
                  >
                    Cases
                  </NavLink>
                  <NavLink
                    href="/dashboard/users"
                    variant="sidebar"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    }
                  >
                    Users
                  </NavLink>
                  <NavLink
                    href="/dashboard/reports"
                    variant="sidebar"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                    }
                  >
                    Reports
                  </NavLink>
                </div>
              </PreviewCard>

              {/* topnav variant */}
              <PreviewCard title="NavLink - topnav">
                <div className="flex flex-nowrap items-center gap-1 overflow-x-auto rounded-xl border-2 border-secondary-100 bg-ivory px-3 py-2">
                  <NavLink href="/ui-kit" variant="topnav">
                    Dashboard
                  </NavLink>
                  <NavLink href="/dashboard/cases" variant="topnav">
                    Cases
                  </NavLink>
                  <NavLink href="/dashboard/reports" variant="topnav">
                    Reports
                  </NavLink>
                  <NavLink href="/dashboard/providers" variant="topnav">
                    Providers
                  </NavLink>
                </div>
              </PreviewCard>

              {/* tab variant */}
              <PreviewCard title="NavLink - tab">
                <div className="flex items-center gap-1 border-b-2 border-secondary-200 pb-0">
                  <NavLink href="/ui-kit" variant="tab">
                    Overview
                  </NavLink>
                  <NavLink href="/dashboard" variant="tab">
                    Sessions
                  </NavLink>
                  <NavLink href="/dashboard/cases" variant="tab">
                    Notes
                  </NavLink>
                </div>
              </PreviewCard>

              {/* pill variant */}
              <PreviewCard title="NavLink - pill">
                <div className="flex items-center gap-2 rounded-xl bg-secondary-100 p-1.5">
                  <NavLink href="/ui-kit" variant="pill">
                    All
                  </NavLink>
                  <NavLink href="/dashboard" variant="pill">
                    Active
                  </NavLink>
                  <NavLink href="/dashboard/cases" variant="pill">
                    Closed
                  </NavLink>
                </div>
              </PreviewCard>

              {/* mobile variant */}
              <PreviewCard title="NavLink - mobile">
                <div className="flex w-full items-center justify-around border-t-2 border-secondary-100 bg-ivory pt-3">
                  <NavLink
                    href="/ui-kit"
                    variant="mobile"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0h4"
                        />
                      </svg>
                    }
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    href="/dashboard/cases"
                    variant="mobile"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    }
                  >
                    Cases
                  </NavLink>
                  <NavLink
                    href="/dashboard/providers"
                    variant="mobile"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    }
                  >
                    Providers
                  </NavLink>
                  <NavLink
                    href="/dashboard/settings"
                    variant="mobile"
                    icon={
                      <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    }
                  >
                    Settings
                  </NavLink>
                </div>
              </PreviewCard>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 OVERLAY COMPONENTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="overlay-components"
              label="Overlays"
              description="Dialogs block the viewport and require explicit action. Dropdowns and tooltips are non-blocking. Never use a dialog for a simple success confirmation."
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {/* Dialog */}
              <PreviewCard title="Dialog / Modal">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      Open Dialog
                    </Button>
                  </DialogTrigger>
                  <DialogContent size="md">
                    <DialogHeader>
                      <DialogTitle>Archive Case</DialogTitle>
                      <DialogDescription>
                        Are you sure you&apos;d like to archive this case? This can be reversed.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline" size="sm">
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm">
                        Confirm
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <div className="mt-3 w-full">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                    Available Sizes
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(['sm', 'md', 'lg', 'xl', '2xl', 'full'] as const).map((s) => (
                      <span
                        key={s}
                        className="rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-[10px] text-secondary-600"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </PreviewCard>

              {/* Dropdown Menu */}
              <PreviewCard title="Dropdown Menu">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Actions
                      <svg
                        className="ml-1 h-4 w-4"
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
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuLabel>Case Actions</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>
                      <svg
                        className="mr-2 h-4 w-4 text-secondary-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                      View
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <svg
                        className="mr-2 h-4 w-4 text-secondary-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-danger-600">
                      <svg
                        className="mr-2 h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </PreviewCard>

              {/* Tooltip */}
              <PreviewCard title="Tooltip">
                <TooltipProvider>
                  <div className="flex items-center gap-3">
                    <SimpleTooltip content="View case details" side="top">
                      <Button variant="outline" size="sm">
                        Hover me
                      </Button>
                    </SimpleTooltip>
                    <SimpleTooltip content="Edit record" side="bottom">
                      <Button variant="ghost" size="icon-sm">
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
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </Button>
                    </SimpleTooltip>
                  </div>
                </TooltipProvider>
              </PreviewCard>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 FEEDBACK COMPONENTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="feedback-components"
              label="Feedback"
              description="Loading indicators, toast notifications, and empty states"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {/* Spinner */}
              <PreviewCard title="Spinner">
                <div className="space-y-4">
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                      Sizes
                    </p>
                    <div className="flex items-center gap-6">
                      {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size) => (
                        <div key={size} className="flex flex-col items-center gap-2">
                          <Spinner size={size} color="primary" />
                          <span className="font-mono text-[10px] text-secondary-400">{size}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                      Colors
                    </p>
                    <div className="flex items-center gap-6">
                      {[
                        { color: 'primary' as const, label: 'primary', bg: 'bg-ivory' },
                        { color: 'white' as const, label: 'white', bg: 'bg-ranger' },
                        { color: 'secondary' as const, label: 'secondary', bg: 'bg-ivory' },
                        { color: 'current' as const, label: 'current', bg: 'bg-ivory' },
                      ].map((c) => (
                        <div key={c.label} className="flex flex-col items-center gap-2">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.bg}`}
                          >
                            <Spinner size="md" color={c.color} />
                          </div>
                          <span className="font-mono text-[10px] text-secondary-400">
                            {c.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </PreviewCard>

              {/* Skeleton */}
              <PreviewCard title="Skeleton">
                <div className="w-full max-w-[200px] space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-3/5" />
                  <div className="flex gap-2 pt-1">
                    <Skeleton className="h-8 w-16 rounded-xl" />
                    <Skeleton className="h-8 w-16 rounded-xl" />
                  </div>
                </div>
              </PreviewCard>

              {/* Skeleton Text */}
              <PreviewCard title="Skeleton Text">
                <div className="w-full max-w-[200px]">
                  <SkeletonText lines={4} />
                </div>
              </PreviewCard>

              {/* Skeleton Card */}
              <PreviewCard title="Skeleton Card">
                <div className="w-full max-w-[240px]">
                  <SkeletonCard />
                </div>
              </PreviewCard>

              {/* Inline Loader */}
              <PreviewCard title="Inline Loader">
                <div className="w-full max-w-[200px]">
                  <InlineLoader message="Loading sessions…" />
                </div>
              </PreviewCard>

              {/* Loading Overlay */}
              <PreviewCard title="Loading Overlay">
                <div className="relative h-24 w-full max-w-[200px] overflow-hidden rounded-2xl border-2 border-secondary-100 bg-secondary-50">
                  <p className="p-4 text-xs text-secondary-400">Content below overlay</p>
                  <LoadingOverlay message="Saving…" />
                </div>
              </PreviewCard>

              {/* Toast - live demo using useToast() hook */}
              <PreviewCard title="Toast (Live)">
                <div className="flex w-full max-w-[240px] flex-col items-center gap-2">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-bronze">
                    useToast() - triggers real toasts
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => toast.success('Session saved', 'Notes updated successfully.')}
                  >
                    ✓ Success Toast
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    fullWidth
                    onClick={() => toast.error('Save failed', "We couldn't save your changes.")}
                  >
                    ✕ Error Toast
                  </Button>
                  <Button
                    variant="warning"
                    size="sm"
                    fullWidth
                    onClick={() =>
                      toast.warning('Session expiring', 'Your session expires in 5 minutes.')
                    }
                  >
                    ⚠ Warning Toast
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() =>
                      toast.info('Update available', 'A new version has been deployed.')
                    }
                  >
                    ℹ Info Toast
                  </Button>
                  <code className="mt-1 block w-full rounded-xl bg-secondary-100 px-2 py-1.5 font-mono text-[10px] leading-relaxed text-secondary-600">
                    const toast = useToast()
                    <br />
                    toast.success(title, msg)
                    <br />
                    toast.error(title, msg)
                    <br />
                    toast.warning(title, msg)
                    <br />
                    toast.info(title, msg)
                    <br />
                    toast.dismiss()
                  </code>
                  <div className="mt-2 w-full rounded-xl border-2 border-secondary-100 bg-ivory">
                    <div className="divide-y divide-secondary-100 text-[10px]">
                      {[
                        { prop: 'Position', value: 'Top-right (desktop) · Bottom-center (mobile)' },
                        { prop: 'Duration', value: '5 000 ms auto-dismiss' },
                        { prop: 'Max width', value: '384 px (max-w-sm)' },
                        { prop: 'Mount', value: '<ToastContainer /> in root layout' },
                        {
                          prop: 'ARIA',
                          value:
                            'aria-live="polite" (success/info/warning) · aria-live="assertive" (error)',
                        },
                      ].map((r) => (
                        <div key={r.prop} className="flex items-center gap-2 px-2.5 py-1.5">
                          <span className="w-16 shrink-0 font-semibold text-secondary-700">
                            {r.prop}
                          </span>
                          <span className="text-secondary-500">{r.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </PreviewCard>

              {/* Loading Page */}
              <PreviewCard title="Loading Page">
                <div className="w-full">
                  {/* Visual simulation - LoadingPage is position:fixed and cannot nest in a card */}
                  <div
                    className="relative overflow-hidden rounded-2xl border-2 border-secondary-100 bg-secondary-50"
                    style={{ height: '140px' }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center bg-ivory/80 backdrop-blur-sm">
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-500/25">
                          <Spinner size="md" color="white" />
                        </div>
                        <p className="text-xs font-medium text-secondary-600">Loading dashboard…</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl border-2 border-secondary-100 bg-secondary-50/50 p-3">
                    <p className="font-mono text-[10px] text-secondary-500">
                      <span className="font-semibold text-primary-700">import</span>{' '}
                      {'{ LoadingPage }'}{' '}
                      <span className="font-semibold text-primary-700">from</span>{' '}
                      <span className="text-bronze">&apos;@/components/ui&apos;</span>
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-secondary-500">
                      {'<LoadingPage message="Loading dashboard…" />'}
                    </p>
                    <p className="mt-1.5 text-[10px] text-secondary-400">
                      Renders fixed inset-0 z-50 · backdrop-blur · accepts optional message prop
                    </p>
                  </div>
                </div>
              </PreviewCard>

              {/* SkeletonTableRow */}
              <PreviewCard title="Skeleton Table Row">
                <div className="w-full text-sm">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <SkeletonTableRow cols={4} />
                      <SkeletonTableRow cols={4} />
                      <SkeletonTableRow cols={4} />
                    </TableBody>
                  </Table>
                </div>
              </PreviewCard>

              {/* Empty State */}
              <PreviewCard title="Empty State">
                <div className="w-full max-w-[240px]">
                  <EmptyState
                    title="No sessions yet"
                    description="Schedule your first session to get started."
                    icon={
                      <svg
                        className="h-7 w-7"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    }
                    action={<Button size="xs">Schedule</Button>}
                  />
                </div>
              </PreviewCard>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 COMPONENT VARIANTS - DEEP DIVE
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="component-variants"
              label="All Variants - Deep Dive"
              description="All component sizes, variants, and states shown together"
            />

            {/* ── Input: all sizes + success + hint + required ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Input - All Sizes · Success · Hint · Required
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <PreviewCard title="Input - SM">
                  <div className="w-full">
                    <Input label="Full Name" placeholder="e.g. Ana Santos" inputSize="sm" />
                  </div>
                </PreviewCard>
                <PreviewCard title="Input - MD">
                  <div className="w-full">
                    <Input label="Full Name" placeholder="e.g. Ana Santos" inputSize="md" />
                  </div>
                </PreviewCard>
                <PreviewCard title="Input - LG">
                  <div className="w-full">
                    <Input label="Full Name" placeholder="e.g. Ana Santos" inputSize="lg" />
                  </div>
                </PreviewCard>
                <PreviewCard title="Input - Success">
                  <div className="w-full">
                    <Input
                      label="Email"
                      value="ana@powervision.ph"
                      inputSize="md"
                      variant="success"
                      readOnly
                    />
                  </div>
                </PreviewCard>
                <PreviewCard title="Input - Hint">
                  <div className="w-full">
                    <Input
                      label="Password"
                      placeholder="Min 8 characters"
                      inputSize="md"
                      type="password"
                      hint="Uppercase + number + symbol required."
                    />
                  </div>
                </PreviewCard>
                <PreviewCard title="Input - Required">
                  <div className="w-full">
                    <Input
                      label="Client Name"
                      placeholder="e.g. Ana Santos"
                      inputSize="md"
                      required
                    />
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Textarea: default + error + hint + charCount ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Textarea - Default · Error · Hint · CharCount/MaxLength
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <PreviewCard title="Textarea - Default">
                  <div className="w-full">
                    <Textarea
                      label="Case Summary"
                      placeholder="e.g. Brief description of the presenting concern..."
                      textareaSize="sm"
                    />
                  </div>
                </PreviewCard>
                <PreviewCard title="Textarea - Error">
                  <div className="w-full">
                    <Textarea
                      label="Case Summary"
                      placeholder="e.g. Client reported difficulty concentrating at work..."
                      textareaSize="sm"
                      error="Case summary is required."
                    />
                  </div>
                </PreviewCard>
                <PreviewCard title="Textarea - Hint">
                  <div className="w-full">
                    <Textarea
                      label="Session Summary"
                      placeholder="e.g. Brief summary of session outcomes and next steps..."
                      textareaSize="sm"
                      hint="Visible to assigned provider only."
                    />
                  </div>
                </PreviewCard>
                <PreviewCard title="Textarea - CharCount">
                  <div className="w-full">
                    <Textarea
                      label="Closing Notes"
                      value="Client expressed interest in follow-up counseling for workplace stress management."
                      textareaSize="sm"
                      charCount
                      maxLength={200}
                      onChange={() => {}}
                    />
                  </div>
                </PreviewCard>
                <PreviewCard title="Textarea - Disabled">
                  <div className="w-full">
                    <Textarea
                      label="Session Notes"
                      value="Closed by Dr. Reyes"
                      textareaSize="sm"
                      disabled
                    />
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Select: grouped + error + hint ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Select - Grouped with SelectLabel · Error · Hint
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <PreviewCard title="Select - Grouped">
                  <div className="w-full max-w-[220px]">
                    <SelectField label="Category">
                      <Select>
                        <SelectTrigger size="sm">
                          <SelectValue placeholder="Choose…" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Clinical</SelectLabel>
                            <SelectItem value="counseling">Counseling</SelectItem>
                            <SelectItem value="crisis">Crisis Intervention</SelectItem>
                          </SelectGroup>
                          <SelectSeparator />
                          <SelectGroup>
                            <SelectLabel>Support</SelectLabel>
                            <SelectItem value="coaching">Life Coaching</SelectItem>
                            <SelectItem value="financial">Financial Advice</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </SelectField>
                  </div>
                </PreviewCard>
                <PreviewCard title="Select - Error">
                  <div className="w-full max-w-[220px]">
                    <SelectField label="Provider" error="Please select a provider." required>
                      <Select>
                        <SelectTrigger size="sm" variant="error">
                          <SelectValue placeholder="Choose provider" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="santos">Dr. Ana Santos</SelectItem>
                        </SelectContent>
                      </Select>
                    </SelectField>
                  </div>
                </PreviewCard>
                <PreviewCard title="Select - Hint">
                  <div className="w-full max-w-[220px]">
                    <SelectField label="Priority" hint="Affects case queue placement.">
                      <Select defaultValue="standard">
                        <SelectTrigger size="sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                          <SelectItem value="critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </SelectField>
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Checkbox: variants + sizes + description ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Checkbox - Variants · Sizes · Description prop
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <PreviewCard title="Checkbox - Variants">
                  <div className="flex flex-col gap-3">
                    <Checkbox label="Default (checked)" variant="default" defaultChecked />
                    <Checkbox label="Success variant" variant="success" defaultChecked />
                    <Checkbox label="Danger variant" variant="danger" defaultChecked />
                  </div>
                </PreviewCard>
                <PreviewCard title="Checkbox - Sizes">
                  <div className="flex flex-col gap-3">
                    <Checkbox label="Small (sm)" size="sm" defaultChecked />
                    <Checkbox label="Medium (md)" size="md" defaultChecked />
                    <Checkbox label="Large (lg)" size="lg" defaultChecked />
                  </div>
                </PreviewCard>
                <PreviewCard title="Checkbox - Description">
                  <div className="w-full max-w-[220px] space-y-1">
                    <Checkbox
                      label="Email notifications"
                      description="Receive case updates via email."
                      defaultChecked
                    />
                    <Checkbox label="SMS alerts" description="For critical cases only." />
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Switch: variants + sizes + description ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Switch - Variants · Sizes · Description prop
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <PreviewCard title="Switch - Variants">
                  <div className="w-full max-w-[220px] space-y-4">
                    <Switch
                      label="Default"
                      variant="default"
                      checked={switchOn}
                      onCheckedChange={setSwitchOn}
                    />
                    <Switch label="Success" variant="success" defaultChecked />
                    <Switch label="Danger" variant="danger" defaultChecked />
                  </div>
                </PreviewCard>
                <PreviewCard title="Switch - Sizes">
                  <div className="w-full max-w-[220px] space-y-4">
                    <Switch label="Small (sm)" size="sm" defaultChecked />
                    <Switch label="Medium (md, default)" size="md" defaultChecked />
                    <Switch label="Large (lg)" size="lg" defaultChecked />
                  </div>
                </PreviewCard>
                <PreviewCard title="Switch - Description">
                  <div className="w-full max-w-[240px] space-y-4">
                    <Switch
                      label="Two-Factor Auth"
                      description="Adds security layer on login."
                      defaultChecked
                    />
                    <Switch label="Marketing emails" description="Monthly newsletters." />
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Avatar: all sizes + image + overflow ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Avatar - All 5 Sizes · Image src · AvatarGroup max overflow
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <PreviewCard title="Avatar - All Sizes">
                  <div className="flex items-end gap-3">
                    {(
                      [
                        { sz: 'xs', px: '24px' },
                        { sz: 'sm', px: '32px' },
                        { sz: 'md', px: '40px' },
                        { sz: 'lg', px: '48px' },
                        { sz: 'xl', px: '64px' },
                      ] as { sz: 'xs' | 'sm' | 'md' | 'lg' | 'xl'; px: string }[]
                    ).map(({ sz, px }) => (
                      <div key={sz} className="flex flex-col items-center gap-1.5">
                        <Avatar name="Ana Santos" size={sz} status="online" />
                        <span className="font-mono text-[9px] font-semibold text-secondary-600">
                          {sz}
                        </span>
                        <span className="font-mono text-[9px] text-secondary-400">{px}</span>
                      </div>
                    ))}
                  </div>
                </PreviewCard>
                <PreviewCard title="Avatar - Image src">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-center gap-2">
                      <Avatar
                        src="data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2040%2040%22%3E%3Ccircle%20cx=%2220%22%20cy=%2220%22%20r=%2220%22%20fill=%22%2312722E%22/%3E%3Ccircle%20cx=%2220%22%20cy=%2214%22%20r=%228%22%20fill=%22%23FFFFF0%22/%3E%3Cpath%20d=%22M3%2040c0-9.4%207.6-17%2017-17s17%207.6%2017%2017%22%20fill=%22%23FFFFF0%22/%3E%3C/svg%3E"
                        name="Ana Santos"
                        size="lg"
                        status="online"
                      />
                      <span className="text-xs text-secondary-500">Photo uploaded</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <Avatar name="David Tan" size="lg" status="away" />
                      <span className="text-xs text-secondary-500">No photo available</span>
                    </div>
                  </div>
                </PreviewCard>
                <PreviewCard title="AvatarGroup - max=3 overflow">
                  <div className="flex flex-col items-center gap-3">
                    <AvatarGroup max={3}>
                      <Avatar name="Ana Santos" size="md" />
                      <Avatar name="Ben Cruz" size="md" />
                      <Avatar name="Carla Lim" size="md" />
                      <Avatar name="David Tan" size="md" />
                      <Avatar name="Emma Park" size="md" />
                      <Avatar name="Felix Reyes" size="md" />
                    </AvatarGroup>
                    <p className="text-xs text-secondary-500">6 avatars · max=3 → +3</p>
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Badge: all sizes ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Badge - SM · MD · LG sizes
              </p>
              <div className="grid gap-4 sm:grid-cols-3">
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <PreviewCard key={sz} title={`Badge - ${sz.toUpperCase()}`}>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <Badge variant="default" size={sz}>
                        Default
                      </Badge>
                      <Badge variant="success" size={sz} dot>
                        Active
                      </Badge>
                      <Badge variant="warning" size={sz}>
                        Pending
                      </Badge>
                      <Badge variant="danger" size={sz}>
                        Critical
                      </Badge>
                      <Badge variant="gradient" size={sz}>
                        Gradient
                      </Badge>
                    </div>
                  </PreviewCard>
                ))}
              </div>
            </div>

            {/* ── Button: fullWidth + icon ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Button - fullWidth · icon · icon-sm sizes
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <PreviewCard title="Button - fullWidth">
                  <div className="w-full max-w-[240px] space-y-2">
                    <Button variant="primary" size="md" fullWidth>
                      Full Width Primary
                    </Button>
                    <Button variant="outline" size="md" fullWidth>
                      Full Width Outline
                    </Button>
                    <Button variant="danger" size="md" fullWidth>
                      Full Width Danger
                    </Button>
                  </div>
                </PreviewCard>
                <PreviewCard title="Button - Icon sizes">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-center gap-1.5">
                      <Button variant="primary" size="icon">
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
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                      </Button>
                      <span className="font-mono text-[9px] text-secondary-400">icon</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <Button variant="outline" size="icon-sm">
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
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </Button>
                      <span className="font-mono text-[9px] text-secondary-400">icon-sm</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5">
                      <Button variant="ghost" size="icon-sm">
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
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </Button>
                      <span className="font-mono text-[9px] text-secondary-400">ghost icon-sm</span>
                    </div>
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Dialog: all 6 sizes ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Dialog - All 6 Sizes
              </p>
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {(['sm', 'md', 'lg', 'xl', '2xl', 'full'] as const).map((size) => (
                  <PreviewCard key={size} title={`Dialog - ${size}`}>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          Open {size}
                        </Button>
                      </DialogTrigger>
                      <DialogContent size={size}>
                        <DialogHeader>
                          <DialogTitle>Dialog - {size}</DialogTitle>
                          <DialogDescription>
                            Are you sure you want to archive this case? You can restore it from the
                            Archives section at any time.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                          <Button variant="outline" size="sm">
                            Cancel
                          </Button>
                          <Button variant="primary" size="sm">
                            Confirm
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </PreviewCard>
                ))}
              </div>
            </div>

            {/* ── Table row states ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Table - isClickable · isSelected row states
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <PreviewCard title="TableRow - isClickable">
                  <div className="w-full text-sm">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Case</TableHead>
                          <TableHead>Client</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow isClickable>
                          <TableCell className="font-medium">EAP-001</TableCell>
                          <TableCell>Ana Santos</TableCell>
                          <TableCell>
                            <StatusBadge status="active" />
                          </TableCell>
                        </TableRow>
                        <TableRow isClickable>
                          <TableCell className="font-medium">EAP-002</TableCell>
                          <TableCell>Marco Reyes</TableCell>
                          <TableCell>
                            <StatusBadge status="in_progress" />
                          </TableCell>
                        </TableRow>
                        <TableRow isClickable>
                          <TableCell className="font-medium">EAP-003</TableCell>
                          <TableCell>Ben Lim</TableCell>
                          <TableCell>
                            <StatusBadge status="completed" />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </PreviewCard>
                <PreviewCard title="TableRow - isSelected">
                  <div className="w-full text-sm">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Case</TableHead>
                          <TableHead>Client</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow isClickable>
                          <TableCell className="font-medium">EAP-001</TableCell>
                          <TableCell>Ana Santos</TableCell>
                          <TableCell>
                            <StatusBadge status="active" />
                          </TableCell>
                        </TableRow>
                        <TableRow isClickable isSelected>
                          <TableCell className="font-medium">EAP-002</TableCell>
                          <TableCell>Marco Reyes</TableCell>
                          <TableCell>
                            <StatusBadge status="in_progress" />
                          </TableCell>
                        </TableRow>
                        <TableRow isClickable>
                          <TableCell className="font-medium">EAP-003</TableCell>
                          <TableCell>Ben Lim</TableCell>
                          <TableCell>
                            <StatusBadge status="completed" />
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </PreviewCard>
              </div>
            </div>

            {/* ── Tooltip: all 4 sides ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Tooltip - All 4 sides
              </p>
              <PreviewCard title="Tooltip - top · right · bottom · left">
                <TooltipProvider>
                  <div className="flex items-center justify-center gap-4">
                    {(
                      [
                        { side: 'top', content: 'View session history' },
                        { side: 'right', content: 'Mark as critical' },
                        { side: 'bottom', content: 'Download report' },
                        { side: 'left', content: 'Assign provider' },
                      ] as { side: 'top' | 'right' | 'bottom' | 'left'; content: string }[]
                    ).map(({ side, content }) => (
                      <SimpleTooltip key={side} content={content} side={side}>
                        <Button variant="outline" size="sm">
                          {side}
                        </Button>
                      </SimpleTooltip>
                    ))}
                  </div>
                </TooltipProvider>
              </PreviewCard>
            </div>

            {/* ── DropdownMenu advanced ── */}
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                DropdownMenu - variant=&quot;danger&quot; · CheckboxItem · RadioItem · Shortcut ·
                Submenu
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <PreviewCard title="Dropdown - danger variant">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        Actions
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Case Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        <svg
                          className="mr-2 h-4 w-4 text-secondary-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        View
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {/* Use variant="danger" prop - not className override */}
                      <DropdownMenuItem variant="danger">
                        <svg
                          className="mr-2 h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </PreviewCard>

                <PreviewCard title="Dropdown - CheckboxItem">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        Columns
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Toggle Columns</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuCheckboxItem
                        checked={dropdownChecked}
                        onCheckedChange={setDropdownChecked}
                      >
                        Case Number
                      </DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem checked>Client Name</DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem checked>Status</DropdownMenuCheckboxItem>
                      <DropdownMenuCheckboxItem>Provider</DropdownMenuCheckboxItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </PreviewCard>

                <PreviewCard title="Dropdown - RadioItem">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        Sort By
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Sort Order</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuRadioGroup
                        value={dropdownRadio}
                        onValueChange={setDropdownRadio}
                      >
                        <DropdownMenuRadioItem value="date-created">
                          Date Created
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="last-updated">
                          Last Updated
                        </DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="priority">Priority</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="alpha">Alphabetical</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </PreviewCard>

                <PreviewCard title="Dropdown - Shortcut + Sub">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        More
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>
                        Edit <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Duplicate <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>Export As</DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem>PDF</DropdownMenuItem>
                          <DropdownMenuItem>Excel (.xlsx)</DropdownMenuItem>
                          <DropdownMenuItem>CSV</DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="danger">
                        Delete <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </PreviewCard>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 PAGE PATTERNS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="page-patterns"
              label="Page Patterns"
              description="Common page layouts used across the dashboard"
            />
            <div className="space-y-4">
              {/* Page Header */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5 sm:p-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Page Header
                </p>
                <PageHeader
                  title="User Management"
                  description="Invite, manage, and assign roles to platform users"
                  breadcrumbs={[
                    { label: 'Dashboard', href: '#' },
                    { label: 'Settings', href: '#' },
                    { label: 'Users' },
                  ]}
                  badge={
                    <Badge variant="default" size="sm">
                      42 Users
                    </Badge>
                  }
                  actions={
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Export
                      </Button>
                      <Button variant="primary" size="sm">
                        Invite User
                      </Button>
                    </div>
                  }
                  spacing="none"
                />
              </div>

              {/* Page Section */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5 sm:p-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Page Section
                </p>
                <PageSection
                  title="Active Users"
                  description="Users with access to the platform"
                  actions={
                    <Button variant="outline" size="xs">
                      View All
                    </Button>
                  }
                >
                  <div className="flex items-center gap-3 rounded-xl bg-secondary-50/50 px-4 py-3 text-sm text-secondary-500">
                    3 active users with admin-level access across 2 accounts.
                  </div>
                </PageSection>
              </div>

              {/* Auth page layout pattern */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5 sm:p-6">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Auth Page Layout
                </p>
                <div className="flex justify-center">
                  <div className="w-full max-w-sm overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory shadow-card">
                    {/* Auth card header - brand gradient */}
                    <div className="bg-gradient-to-br from-primary-600 to-primary-700 p-6 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory/20">
                        <svg
                          className="h-6 w-6 text-ivory"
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
                      <h2 className="font-display text-lg font-bold text-ivory">Welcome back</h2>
                      <p className="mt-1 text-sm text-ivory/80">Sign in to PowerVision EAP</p>
                    </div>
                    <div className="space-y-4 p-6">
                      <Input
                        label="Email address"
                        placeholder="e.g. ana@powervision.ph"
                        inputSize="sm"
                        type="email"
                      />
                      <Input
                        label="Password"
                        placeholder="Min 8 characters"
                        inputSize="sm"
                        type="password"
                      />
                      <Button variant="primary" size="md" fullWidth>
                        Sign In
                      </Button>
                      <p className="text-center text-xs text-secondary-500">
                        <TextLink href="#" variant="primary">
                          Forgot password?
                        </TextLink>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
              ERROR & 404 PATTERNS
          ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="error-pattern"
              label="Error & 404 Patterns"
              description="What users see when a page is missing, a session expires, or the server fails - every error needs a recovery path"
            />
            <div className="grid gap-4 sm:grid-cols-3">
              {/* 404 Not Found */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    404 - Page Not Found
                  </p>
                </div>
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-secondary-200 bg-secondary-50">
                    <svg
                      className="h-7 w-7 text-secondary-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <p className="mt-4 font-display text-lg font-bold text-primary-600">
                    Page not found
                  </p>
                  <p className="mt-1.5 text-xs text-secondary-500">
                    The page you are looking for has been moved or no longer exists.
                  </p>
                  <div className="mt-5 flex gap-2">
                    <Button variant="primary" size="sm">
                      Go to Dashboard
                    </Button>
                    <Button variant="outline" size="sm">
                      Go Back
                    </Button>
                  </div>
                </div>
              </div>

              {/* 500 Server Error */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    500 - Server Error
                  </p>
                </div>
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-danger-200 bg-danger-50">
                    <svg
                      className="h-7 w-7 text-danger-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                      />
                    </svg>
                  </div>
                  <p className="mt-4 font-display text-lg font-bold text-primary-600">
                    Something went wrong
                  </p>
                  <p className="mt-1.5 text-xs text-secondary-500">
                    We could not load this page. Our team has been notified.
                  </p>
                  <div className="mt-5 flex gap-2">
                    <Button variant="primary" size="sm">
                      Try Again
                    </Button>
                    <Button variant="ghost" size="sm">
                      Contact Support
                    </Button>
                  </div>
                </div>
              </div>

              {/* Session Expired */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Session Expired
                  </p>
                </div>
                <div className="flex flex-col items-center px-6 py-10 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-warning-200 bg-warning-50">
                    <svg
                      className="h-7 w-7 text-warning-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                  <p className="mt-4 font-display text-lg font-bold text-primary-600">
                    Your session has expired
                  </p>
                  <p className="mt-1.5 text-xs text-secondary-500">
                    For your security, you have been signed out due to inactivity.
                  </p>
                  <div className="mt-5">
                    <Button variant="primary" size="sm">
                      Sign In Again
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Rules */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                {
                  rule: 'Always include a recovery action',
                  note: 'Never leave the user stranded. Every error page needs at least one button that moves them forward.',
                },
                {
                  rule: 'Be specific without being technical',
                  note: 'Say what happened in plain language. No error codes, no stack traces, no "undefined" in production.',
                },
                {
                  rule: 'Match the severity to the icon',
                  note: 'Grey for 404 (neutral - page is just missing), red for 500 (something failed), amber for auth/session issues.',
                },
              ].map((item) => (
                <div
                  key={item.rule}
                  className="rounded-xl border-2 border-secondary-100 bg-secondary-50/50 p-4"
                >
                  <p className="text-xs font-semibold text-secondary-800">{item.rule}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-secondary-500">{item.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
              SEARCH & FILTER PATTERN
          ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="search-pattern"
              label="Search & Filter Pattern"
              description="The complete search UX - input, loading, results with count, no-results with echoed term, and filter chips"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* 1. Search input */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    1 - Input
                  </p>
                </div>
                <div className="p-5">
                  <div className="relative">
                    <svg
                      className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400"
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
                    <input
                      type="search"
                      placeholder="Search cases, clients..."
                      className="w-full rounded-xl border-2 border-secondary-200 bg-ivory py-2 pl-9 pr-3 text-sm text-secondary-800 outline-none placeholder:text-secondary-400 focus:border-primary-600"
                      readOnly
                    />
                  </div>
                  <p className="mt-3 text-[10px] text-secondary-400">
                    Icon prefix · placeholder guides the user · border-2 focus ring
                  </p>
                </div>
              </div>

              {/* 2. Searching state */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    2 - Searching
                  </p>
                </div>
                <div className="p-5">
                  <div className="relative mb-3">
                    <svg
                      className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary-400"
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
                    <input
                      type="search"
                      defaultValue="santos"
                      className="w-full rounded-xl border-2 border-primary-600 bg-ivory py-2 pl-9 pr-3 text-sm text-secondary-800 outline-none"
                      readOnly
                    />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                    <Skeleton className="h-3 w-3/5" />
                  </div>
                  <p className="mt-3 text-[10px] text-secondary-400">
                    Active focus ring · skeleton rows while fetching
                  </p>
                </div>
              </div>

              {/* 3. Results */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    3 - Results
                  </p>
                </div>
                <div className="p-5">
                  <p className="mb-2 text-[10px] text-secondary-400">
                    3 results for{' '}
                    <span className="font-semibold text-secondary-700">&ldquo;santos&rdquo;</span>
                  </p>
                  <div className="divide-y divide-secondary-100 rounded-xl border-2 border-secondary-100">
                    {[
                      { name: 'Maria Santos', id: 'EAP-2024-0391', status: 'Active' },
                      { name: 'Tomas Santos', id: 'EAP-2024-0204', status: 'Closed' },
                      { name: 'Ana Marie Santos', id: 'EAP-2024-0187', status: 'Active' },
                    ].map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between px-3 py-2 hover:bg-primary-50"
                      >
                        <div>
                          <p className="text-xs font-medium text-secondary-800">{r.name}</p>
                          <p className="text-[10px] text-secondary-400">{r.id}</p>
                        </div>
                        <Badge variant={r.status === 'Active' ? 'success' : 'secondary'} size="sm">
                          {r.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 4. No results */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    4 - No Results
                  </p>
                </div>
                <div className="p-5">
                  <div className="flex flex-col items-center py-4 text-center">
                    <svg
                      className="h-8 w-8 text-secondary-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                    <p className="mt-2 text-xs font-semibold text-secondary-700">
                      No results for &ldquo;xyz corp&rdquo;
                    </p>
                    <p className="mt-1 text-[10px] text-secondary-400">
                      Try a different name, case ID, or email address.
                    </p>
                  </div>
                  <p className="text-[10px] text-secondary-400">
                    Echo the search term · suggest an alternative · never just &ldquo;No data&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {/* Filter chips */}
            <div className="mt-4 overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
              <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Filter Chips - Active Filters
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 p-5">
                <span className="text-xs text-secondary-500">Filters:</span>
                {[
                  { label: 'Status: Active', removable: true },
                  { label: 'Type: Counseling', removable: true },
                  { label: 'Assigned: Dr. Reyes', removable: true },
                ].map((chip) => (
                  <span
                    key={chip.label}
                    className="flex items-center gap-1.5 rounded-xl border-2 border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700"
                  >
                    {chip.label}
                    <svg
                      className="h-3 w-3 cursor-pointer text-primary-400 hover:text-primary-700"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </span>
                ))}
                <button className="text-xs text-secondary-400 underline underline-offset-2 hover:text-secondary-700">
                  Clear all
                </button>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 FORM PATTERN
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="form-pattern"
              label="Form Pattern"
              description="A complete form with labels, inputs, validation messages, and a submit button"
            />
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Invite User */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 px-6 py-5">
                  <h3 className="font-display text-base font-normal text-primary-600">
                    Invite User
                  </h3>
                  <p className="mt-1 text-sm text-secondary-500">
                    Send an invitation to a new platform user.
                  </p>
                </div>
                <div className="space-y-5 p-6">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="First Name" placeholder="Ana" inputSize="sm" required />
                    <Input label="Last Name" placeholder="Santos" inputSize="sm" required />
                  </div>
                  <Input
                    label="Email Address"
                    placeholder="e.g. ana@powervision.ph"
                    inputSize="sm"
                    type="email"
                    required
                    hint="An invitation link will be sent to this address."
                  />
                  <SelectField label="Role" required>
                    <Select defaultValue="staff">
                      <SelectTrigger size="sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="viewer">Viewer (read-only)</SelectItem>
                      </SelectContent>
                    </Select>
                  </SelectField>
                  <Textarea
                    label="Welcome Message (optional)"
                    placeholder="Add a personal message…"
                    textareaSize="sm"
                    hint="Included in the invitation email."
                  />
                  <Checkbox label="Send welcome email immediately" defaultChecked />
                  <div className="flex items-center justify-end gap-3 border-t-2 border-secondary-100 pt-5">
                    <Button variant="outline" size="sm">
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm">
                      Send Invitation
                    </Button>
                  </div>
                </div>
              </div>

              {/* Change Password */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 px-6 py-5">
                  <h3 className="font-display text-base font-normal text-primary-600">
                    Change Password
                  </h3>
                  <p className="mt-1 text-sm text-secondary-500">
                    Update your account security credentials.
                  </p>
                </div>
                <div className="space-y-5 p-6">
                  <Input
                    label="Current Password"
                    placeholder="••••••••"
                    inputSize="sm"
                    type="password"
                    required
                  />
                  <Input
                    label="New Password"
                    placeholder="Min 8 characters"
                    inputSize="sm"
                    type="password"
                    required
                    hint="Uppercase + number + special character required."
                  />
                  <Input
                    label="Confirm New Password"
                    value="••••••••"
                    inputSize="sm"
                    type="password"
                    variant="success"
                    required
                    readOnly
                  />
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/50 p-4">
                    <p className="mb-2 text-xs font-semibold text-secondary-700">
                      Password strength
                    </p>
                    <div className="flex gap-1">
                      {[true, true, true, false].map((filled, i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full ${filled ? 'bg-primary-500' : 'bg-secondary-200'}`}
                        />
                      ))}
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-primary-600">Strong</p>
                  </div>
                  <div className="flex items-center justify-end gap-3 border-t-2 border-secondary-100 pt-5">
                    <Button variant="outline" size="sm">
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm">
                      Update Password
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 CONFIRMATION DIALOG PATTERN
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="confirmation-dialog"
              label="Confirmation Dialog Pattern"
              description="The pattern to follow when asking a user to confirm a destructive action like delete or archive"
            />
            <div className="mb-5 flex items-start gap-3 rounded-2xl border-2 border-warning-200 bg-warning-50 p-4">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-warning-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <div className="text-warning-800 text-xs">
                <strong className="font-semibold">The rules for destructive confirmations:</strong>
                <ol className="mt-1.5 list-inside list-decimal space-y-1">
                  <li>
                    Title = verb + subject: <strong>&quot;Delete Case EAP-001?&quot;</strong> - not
                    just &quot;Are you sure?&quot;
                  </li>
                  <li>
                    Body = the consequence in plain language: what will be lost, and that it cannot
                    be undone
                  </li>
                  <li>
                    Cancel = Outline (left) · Confirm = Danger variant (right) - never swap order
                  </li>
                  <li>
                    Confirm label = repeats the verb: <strong>&quot;Delete Case&quot;</strong> - not
                    &quot;Yes&quot; or &quot;Confirm&quot;
                  </li>
                  <li>Never auto-close a destructive dialog - require explicit user action</li>
                </ol>
              </div>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Live demo */}
              <div className="flex flex-col gap-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Live Demo
                </p>
                <div className="flex gap-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="danger" size="sm">
                        Delete Case EAP-001
                      </Button>
                    </DialogTrigger>
                    <DialogContent size="sm">
                      <DialogHeader>
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-danger-50">
                          <svg
                            className="h-6 w-6 text-danger-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </div>
                        <DialogTitle>Delete Case EAP-001?</DialogTitle>
                        <DialogDescription>
                          This will permanently delete the case record, all session notes, and
                          uploaded documents. <strong>This action cannot be undone.</strong>
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" size="sm">
                          Cancel
                        </Button>
                        <Button variant="danger" size="sm">
                          Delete Case
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        Revoke Session
                      </Button>
                    </DialogTrigger>
                    <DialogContent size="sm">
                      <DialogHeader>
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-warning-50">
                          <svg
                            className="h-6 w-6 text-warning-600"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                            />
                          </svg>
                        </div>
                        <DialogTitle>Revoke active session?</DialogTitle>
                        <DialogDescription>
                          The user will be immediately signed out of this device. They can sign in
                          again at any time.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" size="sm">
                          Cancel
                        </Button>
                        <Button variant="warning" size="sm">
                          Revoke Session
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {/* Anatomy */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Anatomy
                </p>
                <div className="space-y-2 rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                  {[
                    {
                      n: '1',
                      label: 'Icon',
                      desc: 'Danger icon on danger-50 bg · Warning icon on warning-50 bg · Always 48×48px rounded-2xl',
                    },
                    {
                      n: '2',
                      label: 'DialogTitle',
                      desc: 'Verb + Subject: "Delete [Item]?" or "Revoke [Action]?" - never just "Are you sure?"',
                    },
                    {
                      n: '3',
                      label: 'DialogDescription',
                      desc: 'Plain-language consequence. Mention what will be lost. Emphasise irreversibility in bold.',
                    },
                    {
                      n: '4',
                      label: 'Cancel (left)',
                      desc: 'variant="outline" - always on the left. Allows keyboard Escape to dismiss.',
                    },
                    {
                      n: '5',
                      label: 'Confirm (right)',
                      desc: 'variant="danger" or "warning" - always on the right. Label = the verb: "Delete Case" not "Yes".',
                    },
                  ].map((a) => (
                    <div key={a.n} className="flex gap-3 text-xs">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary-100 font-mono text-[10px] font-bold text-secondary-600">
                        {a.n}
                      </span>
                      <div>
                        <span className="font-semibold text-secondary-800">{a.label} - </span>
                        <span className="text-secondary-600">{a.desc}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 INLINE ALERTS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="inline-alerts"
              label="Inline Alert / Banner Pattern"
              description="In-page alerts for errors, warnings, and status messages that the user must read"
            />
            <div className="mb-5 flex items-start gap-3 rounded-2xl border-2 border-info-200 bg-info-50 p-4">
              <svg
                className="mt-0.5 h-4 w-4 shrink-0 text-info-600"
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
              <p className="text-info-800 text-xs">
                <strong>Toast vs Inline Alert:</strong> Toast = transient, auto-dismissing,
                bottom-right corner, for confirmations (&quot;Saved!&quot;). Inline Alert =
                persistent, inside the page layout, for things the user must read before proceeding.
              </p>
            </div>
            <div className="space-y-3">
              {[
                {
                  type: 'Info',
                  variant: 'info',
                  icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
                  border: 'border-info-200',
                  bg: 'bg-info-50',
                  iconColor: 'text-info-600',
                  titleColor: 'text-info-800',
                  textColor: 'text-info-700',
                  dotColor: 'bg-info-500',
                  title: 'Maintenance window scheduled',
                  msg: 'The system will be unavailable on Saturday, March 1 from 2:00–4:00 AM. Please save your work before then.',
                  dismissible: false,
                },
                {
                  type: 'Success',
                  variant: 'success',
                  icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
                  border: 'border-success-200',
                  bg: 'bg-success-50',
                  iconColor: 'text-success-600',
                  titleColor: 'text-success-800',
                  textColor: 'text-success-700',
                  dotColor: 'bg-success-500',
                  title: 'Profile updated successfully',
                  msg: 'Your account information has been saved. Changes will be reflected across all sessions.',
                  dismissible: true,
                },
                {
                  type: 'Warning',
                  variant: 'warning',
                  icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
                  border: 'border-warning-200',
                  bg: 'bg-warning-50',
                  iconColor: 'text-warning-600',
                  titleColor: 'text-warning-800',
                  textColor: 'text-warning-700',
                  dotColor: 'bg-warning-500',
                  title: 'Session expiring soon',
                  msg: 'Your session will expire in 5 minutes due to inactivity. Any unsaved work will be lost.',
                  dismissible: true,
                },
                {
                  type: 'Error',
                  variant: 'danger',
                  icon: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
                  border: 'border-danger-200',
                  bg: 'bg-danger-50',
                  iconColor: 'text-danger-600',
                  titleColor: 'text-danger-800',
                  textColor: 'text-danger-700',
                  dotColor: 'bg-danger-500',
                  title: 'Could not save your changes',
                  msg: 'We encountered an error while saving. Please check your connection and try again. If the problem persists, contact support.',
                  dismissible: false,
                },
              ].map((alert) => (
                <div
                  key={alert.type}
                  className={`flex items-start gap-4 rounded-2xl border-2 ${alert.border} ${alert.bg} px-5 py-4`}
                >
                  <svg
                    className={`mt-0.5 h-5 w-5 shrink-0 ${alert.iconColor}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={alert.icon}
                    />
                  </svg>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-semibold ${alert.titleColor}`}>{alert.title}</p>
                    <p className={`mt-1 text-xs ${alert.textColor}`}>{alert.msg}</p>
                  </div>
                  {alert.dismissible && (
                    <button
                      className={`shrink-0 ${alert.iconColor} opacity-60 transition-opacity hover:opacity-100`}
                      aria-label="Dismiss"
                    >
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
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
            {/* Form-level error */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-bronze">
                Form-Level Error (above submit)
              </p>
              <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 px-5 py-4">
                <div className="flex items-center gap-3">
                  <svg
                    className="h-4 w-4 shrink-0 text-danger-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-danger-800 text-sm font-semibold">
                    Please fix the errors below before submitting
                  </p>
                </div>
                <ul className="ml-7 mt-2 space-y-1">
                  <li className="text-xs text-danger-700">• Email address is required</li>
                  <li className="text-xs text-danger-700">• Role must be selected</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 EMPTY STATE PATTERN
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="empty-state-pattern"
              label="Empty State Pattern"
              description="Showing EmptyState component when lists, tables, or search results are empty"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* 1. No Cases Yet */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    1 - First-Time Empty
                  </p>
                </div>
                <div className="p-5">
                  <EmptyState
                    title="No cases yet"
                    description="Create your first case to start managing client sessions."
                    icon={
                      <svg
                        className="h-7 w-7"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    }
                    action={<Button size="xs">New Case</Button>}
                  />
                  <p className="mt-3 text-[10px] text-secondary-400">
                    Positive tone · explains what the feature does · clear CTA
                  </p>
                </div>
              </div>

              {/* 2. No Search Results */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    2 - Search Returns Nothing
                  </p>
                </div>
                <div className="p-5">
                  <EmptyState
                    title="No results found"
                    description='No employees match "martinez". Try different keywords.'
                    icon={
                      <svg
                        className="h-7 w-7"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    }
                  />
                  <p className="mt-3 text-[10px] text-secondary-400">
                    Echo search term · suggests next action · no CTA (clear search instead)
                  </p>
                </div>
              </div>

              {/* 3. Inbox Zero */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    3 - Positive Empty State
                  </p>
                </div>
                <div className="p-5">
                  <EmptyState
                    title="All caught up"
                    description="No pending notifications. You're all set."
                    icon={
                      <svg
                        className="h-7 w-7"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    }
                  />
                  <p className="mt-3 text-[10px] text-secondary-400">
                    Celebrate zero state · reassuring tone · no CTA needed
                  </p>
                </div>
              </div>

              {/* 4. Access Restricted */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    4 - Permission Gated
                  </p>
                </div>
                <div className="p-5">
                  <EmptyState
                    title="Access restricted"
                    description="This content is only visible to counselors and admins."
                    icon={
                      <svg
                        className="h-7 w-7"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    }
                  />
                  <p className="mt-3 text-[10px] text-secondary-400">
                    Explains permission issue · neutral tone · no CTA (user cannot act)
                  </p>
                </div>
              </div>
            </div>

            {/* Design Rules */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                {
                  rule: 'Icon vs Illustration',
                  note: 'Use simple SVG icons for standard empty states. Use full illustrations (stored in Blob Storage) only for branded landing pages or major milestones like onboarding completion.',
                },
                {
                  rule: 'Copy Tone',
                  note: 'First-time empty: encouraging ("Create your first..."). Search/filter empty: echo the query ("No results for X"). Permission/error: neutral and clear. Inbox zero: celebrate.',
                },
                {
                  rule: 'When to Show CTA',
                  note: 'Show action button if user can fix the empty state (create item, clear filter). Hide CTA if empty state is positive (inbox zero) or user cannot act (permission denied).',
                },
              ].map((item) => (
                <div
                  key={item.rule}
                  className="rounded-xl border-2 border-secondary-100 bg-secondary-50/50 p-4"
                >
                  <p className="text-xs font-semibold text-secondary-800">{item.rule}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-secondary-500">{item.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 MOBILE UX PATTERNS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="mobile-patterns"
              label="Mobile UX Patterns"
              description="How the design adapts for mobile screens and touch interactions"
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Touch target sizes */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Touch Target Sizes (WCAG 2.2)
                </p>
                <div className="space-y-3">
                  {[
                    {
                      size: '44×44px',
                      px: 44,
                      label: 'Minimum',
                      cls: 'bg-success-100 border-success-300',
                      pass: true,
                      note: 'Required for all tappable elements',
                    },
                    {
                      size: '48×48px',
                      px: 48,
                      label: 'Recommended',
                      cls: 'bg-primary-100 border-primary-300',
                      pass: true,
                      note: 'Nav items, primary buttons, form controls',
                    },
                    {
                      size: '32×32px',
                      px: 32,
                      label: 'Too small',
                      cls: 'bg-danger-100 border-danger-300',
                      pass: false,
                      note: 'Fails WCAG — add padding or increase size',
                    },
                  ].map((t) => (
                    <div
                      key={t.size}
                      className={`flex items-center gap-3 rounded-xl border-2 p-3 ${t.cls}`}
                    >
                      <div
                        className={`flex shrink-0 items-center justify-center rounded-xl text-[10px] font-bold ${t.pass ? 'bg-primary-600 text-ivory' : 'bg-danger-600 text-ivory'}`}
                        style={{ width: t.px, height: t.px }}
                      >
                        {t.pass ? '✓' : '✗'}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-secondary-800">
                          {t.size} - {t.label}
                        </p>
                        <p className="text-[11px] text-secondary-500">{t.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sticky CTA footer */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Sticky CTA Footer (Mobile Forms)
                </p>
                <div
                  className="relative overflow-hidden rounded-2xl border-2 border-secondary-100"
                  style={{ height: 200 }}
                >
                  {/* Simulated form content */}
                  <div className="space-y-3 overflow-hidden p-4" style={{ height: 152 }}>
                    <div className="h-8 rounded-xl border-2 border-secondary-200 bg-secondary-50" />
                    <div className="h-8 rounded-xl border-2 border-secondary-200 bg-secondary-50" />
                    <div className="h-8 rounded-xl border-2 border-secondary-200 bg-secondary-50" />
                    <div className="h-8 rounded-xl border-2 border-secondary-200 bg-secondary-50" />
                  </div>
                  {/* Sticky footer simulation */}
                  <div className="absolute bottom-0 left-0 right-0 flex gap-2 border-t-2 border-secondary-200 bg-ivory/95 px-4 py-3 backdrop-blur-sm">
                    <Button variant="outline" size="sm" className="flex-1">
                      Cancel
                    </Button>
                    <Button variant="primary" size="sm" className="flex-1">
                      Save Changes
                    </Button>
                  </div>
                </div>
                <p className="mt-2 text-[11px] text-secondary-400">
                  position: sticky · bottom: 0 · bg-ivory/95 · backdrop-blur · border-t
                </p>
              </div>

              {/* Mobile input rules */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Mobile Input Rules
                </p>
                <div className="space-y-2 text-xs">
                  {[
                    {
                      rule: 'Min font-size: 16px on inputs',
                      reason: 'Prevents iOS auto-zoom on focus',
                      cls: 'text-success-700',
                    },
                    {
                      rule: 'Single-column form layout',
                      reason: '2-col forms require too much horizontal scrolling',
                      cls: 'text-success-700',
                    },
                    {
                      rule: 'inputSize="lg" on mobile',
                      reason: '48px height = comfortable touch target for inputs',
                      cls: 'text-success-700',
                    },
                    {
                      rule: 'Bottom sheet for long selects',
                      reason: 'Native bottom sheet > popover on small viewports',
                      cls: 'text-success-700',
                    },
                    {
                      rule: 'No hover-only interactions',
                      reason: 'Touch devices have no hover state',
                      cls: 'text-danger-700',
                    },
                    {
                      rule: '8px min gap between tap targets',
                      reason: 'WCAG 2.2 success criterion 2.5.8',
                      cls: 'text-danger-700',
                    },
                  ].map((r, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span
                        className={`mt-0.5 text-[10px] font-bold ${i < 4 ? 'text-success-600' : 'text-danger-600'}`}
                      >
                        {i < 4 ? '✓' : '✗'}
                      </span>
                      <div>
                        <p className={`font-semibold ${r.cls}`}>{r.rule}</p>
                        <p className="text-[11px] text-secondary-400">{r.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gesture support */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                  Gesture Support
                </p>
                <div className="space-y-2.5">
                  {[
                    {
                      icon: '👆',
                      gesture: 'Tap',
                      action: 'Primary action (open case, submit form)',
                    },
                    {
                      icon: '⏱',
                      gesture: 'Long press',
                      action: 'Context menu for secondary actions (archive, reassign)',
                    },
                    {
                      icon: '👈👉',
                      gesture: 'Swipe left / right',
                      action: 'Quick actions on list items (archive case, delete draft)',
                    },
                    {
                      icon: '↻',
                      gesture: 'Pull down',
                      action: 'Refresh content (reload case list, sync sessions)',
                    },
                    {
                      icon: '↓',
                      gesture: 'Swipe down on sheet',
                      action: 'Dismiss bottom sheet (close filters, close detail panel)',
                    },
                  ].map((g) => (
                    <div
                      key={g.gesture}
                      className="flex items-start gap-3 rounded-xl bg-secondary-50/50 px-3 py-2"
                    >
                      <span className="mt-0.5 text-sm">{g.icon}</span>
                      <div>
                        <p className="text-xs font-semibold text-secondary-800">{g.gesture}</p>
                        <p className="text-[11px] text-secondary-400">{g.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 DARK BACKGROUND PATTERNS
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="dark-bg-pattern"
              label="Dark Background Patterns"
              description="How to use text and buttons on dark backgrounds"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Ranger - darkest brand bg */}
              <div className="overflow-hidden rounded-2xl bg-ranger p-6">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-ivory/40">
                  Ranger - Darkest Green
                </p>
                <h2 className="font-display text-xl font-bold text-forest">Page Headline</h2>
                <h5 className="mt-1 text-sm font-semibold text-bronze">Section Subheading</h5>
                <p className="mt-3 text-sm text-ivory">
                  Body copy in Ivory on dark backgrounds - warmth and strong WCAG AA+ contrast.
                </p>
                <p className="mt-2 text-xs text-ivory/60">Footnote in Ivory at 60% opacity</p>
                <div className="mt-4 flex gap-2">
                  <Button variant="primary" size="sm">
                    Primary CTA
                  </Button>
                  <Button variant="ghost" size="sm" className="text-ivory hover:bg-ivory/10">
                    Ghost
                  </Button>
                </div>
              </div>

              {/* Primary-600 - brand green */}
              <div className="overflow-hidden rounded-2xl bg-primary-600 p-6">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-ivory/50">
                  Brand Green
                </p>
                <h2 className="font-display text-xl font-bold text-ivory">Page Headline</h2>
                <h5 className="mt-1 text-sm font-semibold text-ivory/75">Section Subheading</h5>
                <p className="mt-3 text-sm text-ivory">
                  Used for hero banners, auth headers, and call-to-action panels.
                </p>
                <p className="mt-2 text-xs text-ivory/60">Footnote in Ivory at 60% opacity</p>
                <div className="mt-4">
                  <Button size="sm" className="bg-ivory text-primary-700 hover:bg-ivory/90">
                    Sign In
                  </Button>
                </div>
              </div>

              {/* Lapis - data/report bg */}
              <div className="overflow-hidden rounded-2xl bg-lapis p-6">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-ivory/40">
                  Lapis Blue
                </p>
                <h2 className="font-display text-xl font-bold text-ivory">Page Headline</h2>
                <h5 className="mt-1 text-sm font-semibold text-bronze">Section Subheading</h5>
                <p className="mt-3 text-sm text-ivory">
                  Used for data-heavy sidebars and secondary panels in reports.
                </p>
                <p className="mt-2 text-xs text-ivory/60">Footnote in Ivory at 60% opacity</p>
                <div className="mt-4 flex gap-2">
                  <Badge variant="default" size="sm">
                    Active
                  </Badge>
                  <Badge size="sm" className="border-2 border-ivory/30 bg-transparent text-ivory">
                    In Review
                  </Badge>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
              DARK MODE TOKENS
          ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="dark-mode-tokens"
              label="Dark Mode Tokens"
              description="Token mapping for reference - documents the planned CSS variable swaps for a dark theme, not currently active in the platform"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-warning-100">
                    <svg
                      className="h-3 w-3 text-warning-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z"
                      />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-secondary-700">
                    Dark mode is not currently active - this table documents the planned token swaps
                    for reference
                  </p>
                </div>
              </div>
              <table className="w-full text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/30">
                  <tr>
                    {['Token', 'Light Mode', 'Dark Mode Equivalent', 'Reason'].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      token: 'Page background',
                      light: 'ivory #FFFFF0',
                      dark: 'ranger #13290B',
                      reason: 'Invert base surface to darkest brand green',
                    },
                    {
                      token: 'Card background',
                      light: 'secondary-50',
                      dark: 'secondary-900',
                      reason: 'Elevated surface on dark page background',
                    },
                    {
                      token: 'Body text',
                      light: 'ranger #13290B',
                      dark: 'ivory #FFFFF0',
                      reason: 'Invert text/background relationship',
                    },
                    {
                      token: 'Primary action',
                      light: 'primary-600 #12722E',
                      dark: 'primary-400 #34D399',
                      reason: 'Lighter green for AA contrast on dark bg',
                    },
                    {
                      token: 'Accent / subhead',
                      light: 'bronze #D3863A',
                      dark: 'accent-400 #DCA050',
                      reason: 'Slightly lighter bronze for dark surfaces',
                    },
                    {
                      token: 'Border',
                      light: 'secondary-100',
                      dark: 'secondary-800',
                      reason: 'Subtle border visible on dark background',
                    },
                    {
                      token: 'Muted text',
                      light: 'secondary-500',
                      dark: 'secondary-400',
                      reason: 'Maintain readable muted text on dark bg',
                    },
                  ].map((row) => (
                    <tr key={row.token} className="hover:bg-secondary-50/50">
                      <td className="px-4 py-3 text-xs font-semibold text-secondary-800">
                        {row.token}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg border-2 border-secondary-100 bg-ivory px-2 py-1 font-mono text-[10px] text-secondary-700">
                          {row.light}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-ranger px-2 py-1 font-mono text-[10px] text-ivory/80">
                          {row.dark}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-secondary-500">{row.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 DATA VIZ COLOR USAGE
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="data-viz-colors"
              label="Data Visualization Colors"
              description="Colors used in charts, graphs, and data visualizations"
            />

            {/* Series order palette */}
            <div className="mb-6 overflow-hidden rounded-2xl border-2 border-secondary-100">
              <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  Recommended Chart Series Order
                </p>
              </div>
              <div className="flex">
                {[
                  { label: '1 · Green', cls: 'bg-primary-600', hex: '#12722E' },
                  { label: '2 · Forest', cls: 'bg-forest', hex: '#229944' },
                  { label: '3 · Moonstone', cls: 'bg-moonstone', hex: '#5C9EAD' },
                  { label: '4 · Lapis', cls: 'bg-lapis', hex: '#033F63' },
                  { label: '5 · Auburn', cls: 'bg-auburn', hex: '#AB2133' },
                  { label: '6 · Plum', cls: 'bg-plum', hex: '#8D3B72' },
                  { label: '7 · Bronze', cls: 'bg-bronze', hex: '#D3863A' },
                  { label: '8 · Eggplant', cls: 'bg-eggplant', hex: '#420217' },
                ].map((c) => (
                  <div key={c.label} className="flex-1">
                    <div className={`h-16 ${c.cls}`} />
                    <div className="p-1.5">
                      <p className="text-[8px] font-semibold leading-tight text-secondary-700">
                        {c.label}
                      </p>
                      <code className="font-mono text-[7px] text-secondary-400">{c.hex}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stat cards with data viz colors */}
            <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: 'Total Sessions',
                  value: '1,284',
                  change: '+8.2%',
                  changeType: 'positive' as const,
                  iconColor: 'text-primary-600',
                },
                {
                  label: 'Active Cases',
                  value: '142',
                  change: '+12%',
                  changeType: 'positive' as const,
                  iconColor: 'text-moonstone',
                },
                {
                  label: 'Pending Reviews',
                  value: '23',
                  change: '-3%',
                  changeType: 'negative' as const,
                  iconColor: 'text-bronze',
                },
                {
                  label: 'Critical Cases',
                  value: '7',
                  change: '+2',
                  changeType: 'negative' as const,
                  iconColor: 'text-auburn',
                },
              ].map((s) => (
                <StatCard
                  key={s.label}
                  label={s.label}
                  value={s.value}
                  change={s.change}
                  changeType={s.changeType}
                  icon={
                    <svg
                      className={`h-5 w-5 ${s.iconColor}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                      />
                    </svg>
                  }
                />
              ))}
            </div>

            {/* Category badges */}
            <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                Category Badges - using secondary brand colors
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  {
                    label: 'Counseling',
                    dot: 'bg-primary-500',
                    text: 'text-primary-700',
                    bg: 'bg-primary-50',
                    border: 'border-primary-200',
                  },
                  {
                    label: 'Assessment',
                    dot: 'bg-moonstone',
                    text: 'text-moonstone',
                    bg: 'bg-info-50',
                    border: 'border-info-200',
                  },
                  {
                    label: 'Financial',
                    dot: 'bg-lapis',
                    text: 'text-lapis',
                    bg: 'bg-lapis/10',
                    border: 'border-lapis/20',
                  },
                  {
                    label: 'Legal',
                    dot: 'bg-plum',
                    text: 'text-plum',
                    bg: 'bg-plum/10',
                    border: 'border-plum/20',
                  },
                  {
                    label: 'Crisis',
                    dot: 'bg-auburn',
                    text: 'text-auburn',
                    bg: 'bg-auburn/10',
                    border: 'border-auburn/20',
                  },
                  {
                    label: 'Coaching',
                    dot: 'bg-bronze',
                    text: 'text-bronze',
                    bg: 'bg-bronze/10',
                    border: 'border-bronze/20',
                  },
                  {
                    label: 'Critical',
                    dot: 'bg-eggplant',
                    text: 'text-eggplant',
                    bg: 'bg-eggplant/10',
                    border: 'border-eggplant/20',
                  },
                ].map((cat) => (
                  <span
                    key={cat.label}
                    className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-medium ${cat.bg} ${cat.text} ${cat.border}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${cat.dot}`} />
                    {cat.label}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 CONTENT GUIDELINES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="content-guidelines"
              label="Content Guidelines"
              description="Writing guidelines so all copy sounds human, clear, and on-brand"
            />
            <div className="space-y-4">
              {[
                {
                  category: 'Button Labels',
                  rules: [
                    {
                      do: 'Save Changes',
                      dont: 'Click here to save',
                      why: 'Verb-first, max 3 words, title case. Describes the action, not the mechanic.',
                    },
                    {
                      do: 'Delete Case',
                      dont: 'Yes, Confirm, OK',
                      why: "Label = the action. User should know what they're confirming without reading context again.",
                    },
                    {
                      do: 'Send Invitation',
                      dont: 'Submit',
                      why: 'Specific and purposeful. "Submit" tells you nothing about what happens next.',
                    },
                    {
                      do: 'Export Report',
                      dont: 'Export (PDF) (Excel) (CSV)',
                      why: 'Put format choice in a DropdownMenu sub-item, not in the button label.',
                    },
                  ],
                },
                {
                  category: 'Error Messages',
                  rules: [
                    {
                      do: 'Email address is required.',
                      dont: 'Error: field is empty.',
                      why: 'Specific field reference. Use the label name. No technical jargon.',
                    },
                    {
                      do: "We couldn't save your changes. Please try again.",
                      dont: 'Error 500: Internal Server Error.',
                      why: 'Empathetic. First-person "we". Tells the user what to do next.',
                    },
                    {
                      do: 'Password must be at least 8 characters.',
                      dont: 'Invalid input.',
                      why: "Actionable. Tells the user exactly how to fix it, not just that it's wrong.",
                    },
                    {
                      do: 'This email is already registered. Sign in instead?',
                      dont: 'Duplicate entry.',
                      why: 'Suggests a helpful path forward. Never leave the user stranded at an error.',
                    },
                  ],
                },
                {
                  category: 'Empty States',
                  rules: [
                    {
                      do: "No sessions scheduled yet. Let's get started.",
                      dont: 'No data found.',
                      why: 'Empathetic opening. Acknowledges the state, then invites action.',
                    },
                    {
                      do: 'No results for "santos". Try a different search term.',
                      dont: 'No records match your search.',
                      why: 'Echo the search term. Make the user feel heard, then guide them.',
                    },
                    {
                      do: "You haven't invited any users yet.",
                      dont: 'User list is empty.',
                      why: 'Personal "you" pronoun. Feels conversational, not system-generated.',
                    },
                  ],
                },
                {
                  category: 'Loading & Status',
                  rules: [
                    {
                      do: 'Loading your dashboard…',
                      dont: 'Please wait. Loading...',
                      why: 'Specific to what\'s loading. "Your" makes it personal.',
                    },
                    {
                      do: 'Session notes saved successfully.',
                      dont: 'Operation completed.',
                      why: 'State what was saved. Avoids vague system-speak.',
                    },
                    {
                      do: 'Sending invitation to ana@powervision.ph…',
                      dont: 'Processing...',
                      why: 'Active voice, specific subject. User sees what the system is doing.',
                    },
                  ],
                },
                {
                  category: 'Confirmations',
                  rules: [
                    {
                      do: "Are you sure you'd like to archive this case?",
                      dont: 'Delete?',
                      why: 'State what will happen in plain language. The user should not need to re-read context to understand the consequence.',
                    },
                    {
                      do: 'Archive Case EAP-2024-0391',
                      dont: 'Confirm Action',
                      why: 'Include the specific item being acted on. Ambiguous confirmations lead to accidental destructive actions.',
                    },
                    {
                      do: 'This cannot be undone.',
                      dont: 'Are you sure?',
                      why: 'Tell the user the consequence directly. "Are you sure?" adds friction without information.',
                    },
                  ],
                },
                {
                  category: 'Form Labels & Placeholders',
                  rules: [
                    {
                      do: 'Full Name',
                      dont: 'Enter your full name here',
                      why: 'Labels are nouns, not instructions. No colon. No "Enter your". Title case.',
                    },
                    {
                      do: 'e.g. ana@powervision.ph',
                      dont: 'Enter email',
                      why: 'Placeholders show the format, not the instruction (that\'s the label\'s job). Use "e.g." for examples.',
                    },
                    {
                      do: 'Required *',
                      dont: 'This field cannot be blank',
                      why: 'Mark required fields with * at label level, not with an error message as a substitute.',
                    },
                  ],
                },
              ].map((section) => (
                <div
                  key={section.category}
                  className="overflow-hidden rounded-2xl border-2 border-secondary-100"
                >
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                      {section.category}
                    </p>
                  </div>
                  <div className="divide-y divide-secondary-100">
                    {section.rules.map((rule, i) => (
                      <div key={i} className="grid gap-0 sm:grid-cols-[1fr_1fr_2fr]">
                        <div className="flex items-center gap-2 border-b border-secondary-100 px-4 py-3 sm:border-b-0 sm:border-r sm:border-secondary-100">
                          <svg
                            className="h-3.5 w-3.5 shrink-0 text-success-500"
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
                          <span className="text-xs font-medium text-success-700">
                            &ldquo;{rule.do}&rdquo;
                          </span>
                        </div>
                        <div className="flex items-center gap-2 border-b border-secondary-100 px-4 py-3 sm:border-b-0 sm:border-r sm:border-secondary-100">
                          <svg
                            className="h-3.5 w-3.5 shrink-0 text-danger-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                          <span className="text-xs text-danger-600 line-through">
                            &ldquo;{rule.dont}&rdquo;
                          </span>
                        </div>
                        <div className="px-4 py-3">
                          <p className="text-xs text-secondary-500">{rule.why}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════════════════════════
 ACCESSIBILITY REFERENCE
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="accessibility"
              label="Accessibility Reference"
              description="Accessibility checklist covering keyboard navigation, screen readers, and color contrast"
            />

            {/* Checklist */}
            <div className="mb-6 overflow-hidden rounded-2xl border-2 border-secondary-100">
              <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                  WCAG 2.1 AA Implementation Checklist
                </p>
              </div>
              <div className="divide-y divide-secondary-100">
                {[
                  {
                    check: 'Focus ring on all interactive elements',
                    impl: 'ring-4 ring-primary-600/20 ring-offset-2 on :focus-visible · enforced globally in globals.css',
                    status: 'done',
                  },
                  {
                    check: 'Keyboard navigation - full tab order',
                    impl: 'Tab = forward · Shift+Tab = backward · Arrow keys in menus/selects · Escape = close overlays · Enter = activate',
                    status: 'done',
                  },
                  {
                    check: 'Touch targets ≥ 44×44px',
                    impl: 'Button min-h = h-8 (32px xs) - note: xs is icon-only. All primary form buttons h-9+. Mobile targets use h-11+ (44px). Compact variants pending review.',
                    status: 'partial',
                  },
                  {
                    check: 'Form labels - visible + programmatic',
                    impl: 'Every Input/Textarea/Select has htmlFor ↔ id linkage via the label prop. Error and hint text is aria-describedby.',
                    status: 'done',
                  },
                  {
                    check: 'Error identification - not color alone',
                    impl: 'Error state = red border + error icon + error text. Never only a red border.',
                    status: 'done',
                  },
                  {
                    check: 'Color contrast - normal text ≥ 4.5:1',
                    impl: 'Ranger on Ivory = 16.8:1 · Green on Ivory = 6.2:1 (AA) · Bronze = large text only (3.2:1)',
                    status: 'done',
                  },
                  {
                    check: 'Alt text on all non-decorative images',
                    impl: 'Avatars use name prop as aria-label. Icons paired with text have aria-hidden="true".',
                    status: 'done',
                  },
                  {
                    check: 'Screen reader support - live regions',
                    impl: 'Toasts use aria-live="polite" (success/info/warning) and aria-live="assertive" (error only). Error messages use role="alert" aria-live="assertive".',
                    status: 'done',
                  },
                  {
                    check: 'No color-only meaning',
                    impl: 'StatusBadge = color + dot + text label. Checkbox error = border + icon + text. Never color alone.',
                    status: 'done',
                  },
                  {
                    check: 'prefers-reduced-motion support',
                    impl: 'Implemented in globals.css - @media (prefers-reduced-motion: reduce) disables animation-duration, animation-iteration-count, transition-duration, and scroll-behavior for all elements including ::before and ::after.',
                    status: 'done',
                  },
                  {
                    check: 'Text resizable to 200% without loss',
                    impl: 'All sizes in rem. No fixed heights on text containers. Layout reflows - never overflow: hidden on text blocks.',
                    status: 'done',
                  },
                  {
                    check: 'Language attribute on <html>',
                    impl: '<html lang="en"> set in src/app/layout.tsx root layout.',
                    status: 'done',
                  },
                ].map((item) => (
                  <div key={item.check} className="grid gap-0 sm:grid-cols-[auto_1fr_2fr]">
                    <div className="flex items-center px-4 py-3">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${item.status === 'done' ? 'bg-success-100 text-success-700' : item.status === 'partial' ? 'bg-warning-100 text-warning-700' : 'bg-secondary-100 text-secondary-500'}`}
                      >
                        {item.status === 'done' ? '✓' : item.status === 'partial' ? '~' : '○'}
                      </span>
                    </div>
                    <div className="border-b border-secondary-100 px-4 py-3 sm:border-b-0 sm:border-r">
                      <p className="text-xs font-semibold text-secondary-800">{item.check}</p>
                    </div>
                    <div className="border-b border-secondary-100 px-4 py-3 sm:border-b-0">
                      <p className="text-xs text-secondary-500">{item.impl}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Keyboard navigation map */}
            <div className="mb-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                Keyboard Navigation Map
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    component: 'Button',
                    keys: [
                      ['Tab', 'Focus button'],
                      ['Enter / Space', 'Activate'],
                      ['Escape', 'Blur (if in overlay)'],
                    ],
                  },
                  {
                    component: 'Input / Textarea',
                    keys: [
                      ['Tab', 'Move to next field'],
                      ['Shift+Tab', 'Move to previous'],
                      ['Escape', 'Blur field'],
                    ],
                  },
                  {
                    component: 'Select',
                    keys: [
                      ['Enter / Space', 'Open options'],
                      ['↑ ↓ Arrow', 'Navigate options'],
                      ['Enter', 'Select option'],
                      ['Escape', 'Close without selecting'],
                    ],
                  },
                  {
                    component: 'Dialog / Modal',
                    keys: [
                      ['Escape', 'Close dialog'],
                      ['Tab', 'Cycle through focusable elements inside'],
                      ['Focus Trap', 'Focus stays inside until closed'],
                    ],
                  },
                  {
                    component: 'DropdownMenu',
                    keys: [
                      ['Enter / Space', 'Open menu'],
                      ['↑ ↓ Arrow', 'Navigate items'],
                      ['Enter', 'Select item'],
                      ['Escape', 'Close menu'],
                    ],
                  },
                  {
                    component: 'Tabs',
                    keys: [
                      ['Tab', 'Move to TabsList'],
                      ['← → Arrow', 'Switch between tabs'],
                      ['Enter / Space', 'Activate tab'],
                    ],
                  },
                ].map((nav) => (
                  <div
                    key={nav.component}
                    className="rounded-2xl border-2 border-secondary-100 bg-ivory p-4"
                  >
                    <p className="mb-3 text-xs font-semibold text-secondary-800">{nav.component}</p>
                    <div className="space-y-1.5">
                      {nav.keys.map(([key, action]) => (
                        <div key={key} className="flex items-center gap-2">
                          <kbd className="shrink-0 rounded-lg border-2 border-secondary-300 bg-secondary-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-secondary-700">
                            {key}
                          </kbd>
                          <span className="text-[11px] text-secondary-500">{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* prefers-reduced-motion - DONE ✓ */}
            <div className="rounded-2xl border-2 border-success-200 bg-success-50 p-5">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-success-700">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Implemented - prefers-reduced-motion (DONE)
              </p>
              <p className="text-success-800 mb-3 text-xs">
                The{' '}
                <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                  @media (prefers-reduced-motion: reduce)
                </code>{' '}
                block is active in{' '}
                <code className="rounded bg-success-100 px-1 font-mono text-[11px]">
                  globals.css
                </code>{' '}
                (lines 5–18). All animations, transitions, and scroll-behavior are disabled for
                users with vestibular disorders. WCAG 2.1 (Animation from Interactions - Level AAA)
                compliant.
              </p>
              <pre className="overflow-x-auto rounded-xl bg-ranger/90 p-4 font-mono text-[11px] leading-relaxed text-ivory">{`/* ─── globals.css (lines 5–18) ─── ACTIVE ✓ ─── */
@media (prefers-reduced-motion: reduce) {
 *,
 ::before,
 ::after {
 animation-duration: 0.01ms !important;
 animation-iteration-count: 1 !important;
 transition-duration: 0.01ms !important;
 scroll-behavior: auto !important;
 }
}`}</pre>
            </div>

            {/* ARIA Patterns - Code Examples */}
            <div className="mt-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-bronze">
                ARIA Patterns - Copy-Paste Code Examples
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-secondary-800">
                      Form Field + aria-describedby
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`<label htmlFor="case-notes">
  Session Notes
</label>
<textarea
  id="case-notes"
  aria-describedby="case-notes-hint"
/>
<p id="case-notes-hint">
  Include counselor observations
</p>`}</pre>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-secondary-800">
                      Icon Button + aria-label
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`import { Archive } from 'lucide-react'

<Button
  variant="ghost"
  size="icon"
  aria-label="Archive case #1042"
>
  <Archive aria-hidden="true" />
</Button>`}</pre>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-secondary-800">
                      Error Message + role=&quot;alert&quot;
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`<div role="alert">
  <p className="text-danger-600">
    Failed to save session notes.
    Please try again.
  </p>
</div>`}</pre>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-secondary-800">
                      Live Region + aria-live
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`<div aria-live="polite">
  {isLoading
    ? 'Loading cases...'
    : \`\${cases.length} cases found\`}
</div>`}</pre>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-secondary-800">
                      Decorative Icon + aria-hidden
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`import { Shield } from 'lucide-react'

<span className="flex items-center gap-2">
  <Shield aria-hidden="true" />
  Critical Risk Flagged
</span>`}</pre>
                </div>

                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                    <p className="text-[11px] font-semibold text-secondary-800">
                      Dialog + aria-modal (Radix)
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`// Radix DialogContent sets aria-modal="true"
// and manages focus trap automatically.
// Verify in DevTools:
//   <div role="dialog"
//        aria-modal="true"
//        aria-labelledby="dlg-title"
//        aria-describedby="dlg-desc">

<DialogContent
  aria-labelledby="dlg-title"
  aria-describedby="dlg-desc"
>
  <DialogTitle id="dlg-title">
    Archive Case
  </DialogTitle>
  <DialogDescription id="dlg-desc">
    This action cannot be undone.
  </DialogDescription>
</DialogContent>`}</pre>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════════════════════════════
 FOR DEVELOPERS
 ─────────────────────────────────────────────────────────────────
 Everything below is for the engineering team.
 Clients reviewing this document can stop here.
 ═══════════════════════════════════════════════════════════════════ */}
          <section className="-mx-4 mb-14 bg-secondary-950 px-6 py-12 sm:-mx-6 sm:mb-20 sm:px-12 lg:-mx-8 lg:px-20 xl:-mr-8">
            <div className="mx-auto max-w-5xl">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-800 ring-2 ring-secondary-700">
                    <svg
                      className="h-6 w-6 text-secondary-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-widest text-secondary-500">
                      Developer Reference
                    </p>
                    <h2 className="mt-0.5 font-display text-xl font-bold text-ivory sm:text-2xl">
                      For the Engineering Team
                    </h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-lg border-2 border-secondary-700 bg-secondary-800 px-3 py-1 font-mono text-xs text-secondary-400">
                    Next.js 14
                  </span>
                  <span className="rounded-lg border-2 border-secondary-700 bg-secondary-800 px-3 py-1 font-mono text-xs text-secondary-400">
                    Tailwind CSS
                  </span>
                  <span className="rounded-lg border-2 border-secondary-700 bg-secondary-800 px-3 py-1 font-mono text-xs text-secondary-400">
                    Radix UI
                  </span>
                  <span className="rounded-lg border-2 border-secondary-700 bg-secondary-800 px-3 py-1 font-mono text-xs text-secondary-400">
                    TypeScript
                  </span>
                </div>
              </div>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-secondary-400">
                Component import patterns, React hooks, CSS custom properties, and implementation
                notes. Design guidelines above - code reference below.
              </p>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 GETTING STARTED
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="getting-started"
              label="Getting Started"
              description="What you need to know to start building features in this codebase"
            />

            {/* Step checklist */}
            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
              {[
                {
                  step: '01',
                  title: 'Import from the barrel',
                  code: "import { Button, Input } from '@/components/ui'",
                  desc: 'All UI primitives export from one barrel. Never import from individual component files.',
                },
                {
                  step: '02',
                  title: 'Use Tailwind design tokens',
                  code: 'text-primary-600, bg-ivory, border-secondary-100',
                  desc: "Never use raw hex values. Always use the Tailwind token. If the token doesn't exist - add it to tailwind.config.ts.",
                },
                {
                  step: '03',
                  title: 'Follow the 4px grid',
                  code: 'p-4, gap-6, mb-14, px-5 py-3',
                  desc: 'All spacing is multiples of 4px. No magic numbers. No arbitrary values unless critically necessary.',
                },
                {
                  step: '04',
                  title: 'Use PageHeader + PageSection',
                  code: '<PageHeader title="…" />\n<PageSection title="…">',
                  desc: 'Every dashboard page uses PageHeader for the h1 and PageSection for h2-level sections. Never raw h1/h2 tags in pages.',
                },
                {
                  step: '05',
                  title: 'Validate forms with Zod',
                  code: "import { caseSchema } from '@/lib/validators'\nconst data = caseSchema.parse(formValues)",
                  desc: 'Every form submission must be validated with a Zod schema before calling the API. Infer TypeScript types with z.infer<>.',
                },
                {
                  step: '06',
                  title: 'Use the API client',
                  code: "import { api } from '@/lib/api'\nconst res = await api.get('/cases')",
                  desc: 'All backend calls go through the Axios client in api.ts. It handles auth tokens, refresh, and error interceptors automatically.',
                },
                {
                  step: '07',
                  title: 'Guard routes with RBAC',
                  code: "import { useAuth } from '@/hooks/use-auth'\nconst { hasPermission } = useAuth()",
                  desc: 'Check user role and permissions before rendering protected pages or action buttons. middleware.ts handles route-level gating.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border-2 border-secondary-100 bg-ivory p-5"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-primary-600 font-mono text-xs font-bold text-ivory">
                      {s.step}
                    </span>
                    <p className="text-sm font-semibold text-secondary-900">{s.title}</p>
                  </div>
                  <pre className="mb-2 overflow-x-auto rounded-xl bg-ranger/90 px-3 py-2 font-mono text-[10px] leading-relaxed text-ivory">
                    {s.code}
                  </pre>
                  <p className="text-xs text-secondary-500">{s.desc}</p>
                </div>
              ))}
            </div>

            {/* Project architecture */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Project File Structure
                  </p>
                </div>
                <pre className="overflow-x-auto bg-ranger/90 p-5 font-mono text-[11px] leading-relaxed text-ivory">{`src/
├── app/
│ ├── globals.css ← Tailwind base + global rules
│ ├── layout.tsx ← Font loading (Philosopher + Roboto)
│ └── ui-kit/page.tsx ← This file (design system showcase)
├── components/
│ └── ui/ ← All design system primitives
│ ├── avatar.tsx Avatar, AvatarGroup
│ ├── badge.tsx Badge, StatusBadge, PriorityBadge
│ ├── button.tsx Button (8 variants, CVA)
│ ├── card.tsx Card, CardHeader, CardTitle…
│ ├── checkbox.tsx Checkbox, CheckboxGroup
│ ├── container.tsx Container, Section, Grid, Flex…
│ ├── dialog.tsx Dialog + sub-components (Radix)
│ ├── dropdown-menu.tsx DropdownMenu + sub-components
│ ├── input.tsx Input, Label, InputField
│ ├── link.tsx TextLink, CardLink
│ ├── loading.tsx Spinner, Skeleton, SkeletonCard…
│ ├── nav-link.tsx NavLink, NavGroup, Breadcrumbs
│ ├── page-header.tsx PageHeader, PageSection, StatCard
│ ├── select.tsx Select + sub-components (Radix)
│ ├── switch.tsx Switch
│ ├── table.tsx Table + sub-components
│ ├── tabs.tsx Tabs (3 variants, Radix)
│ ├── textarea.tsx Textarea
│ ├── toast.tsx Toast, ToastContainer
│ ├── tooltip.tsx Tooltip, SimpleTooltip
│ └── index.ts ← Barrel export (always import from here)
├── hooks/ ← Custom React hooks
├── lib/
│ ├── api.ts ← Axios client (auth, refresh, interceptors)
│ ├── auth.ts ← Session management, RBAC checks
│ ├── cn.ts ← clsx + tailwind-merge
│ ├── validators.ts ← Zod schemas for all entities
└── stores/
 └── ui-store.ts ← Zustand (toast, auth, UI state)`}</pre>
              </div>

              <div className="space-y-4">
                {/* Font setup */}
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                      Font Loading - next/font/google · layout.tsx
                    </p>
                  </div>
                  <pre className="overflow-x-auto bg-ranger/90 p-4 font-mono text-[10px] leading-relaxed text-ivory">{`import { Philosopher, Roboto, Roboto_Mono }
 from 'next/font/google'

const philosopher = Philosopher({
 subsets: ['latin'],
 weight: ['400', '700'],
 variable: '--font-philosopher',
 display: 'swap',
})
const robotoMono = Roboto_Mono({
 subsets: ['latin'],
 variable: '--font-roboto-mono',
 display: 'swap',
})
// Pass .variable to <html className=…>`}</pre>
                </div>

                {/* Quick rules */}
                <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                  <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                      Quick Rules
                    </p>
                  </div>
                  <div className="divide-y divide-secondary-100">
                    {[
                      { rule: 'font-display', what: 'Philosopher (H1–H3 only)' },
                      { rule: 'font-sans', what: 'Roboto (body, labels, buttons)' },
                      { rule: 'font-mono', what: 'Roboto Mono (code, tokens, ids)' },
                      {
                        rule: "import from '@/components/ui'",
                        what: 'Barrel export - always import from index, never direct files',
                      },
                      { rule: 'bg-ivory', what: 'Brand "white" - never bg-white on pages' },
                      { rule: 'text-ranger', what: 'Brand "black" - never text-black on body' },
                      { rule: 'rounded-xl', what: 'Buttons, inputs (16px radius)' },
                      { rule: 'rounded-2xl', what: 'Cards, modals, panels (24px radius)' },
                    ].map((r) => (
                      <div key={r.rule} className="flex items-center gap-3 px-4 py-2.5">
                        <code className="shrink-0 rounded-lg bg-secondary-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-secondary-800">
                          {r.rule}
                        </code>
                        <span className="text-xs text-secondary-500">{r.what}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 CSS CUSTOM PROPERTIES
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="css-custom-props"
              label="CSS Custom Properties"
              description="CSS variables available for custom styles that go beyond Tailwind"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="font-mono text-xs text-secondary-500">
                  src/app/globals.css → :root &#123; &#125;
                </p>
              </div>
              <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { var: '--color-green', value: '#12722E', usage: 'Brand primary - CTAs, links' },
                  {
                    var: '--color-ivory',
                    value: '#FFFFF0',
                    usage: 'Brand "white" - page + card bg',
                  },
                  { var: '--color-bronze', value: '#D3863A', usage: 'Accent - subheads, labels' },
                  { var: '--color-ranger', value: '#13290B', usage: 'Brand "black" - body text' },
                  {
                    var: '--color-forest',
                    value: '#229944',
                    usage: 'Mid-green - success, footnotes',
                  },
                  { var: '--color-moonstone', value: '#5C9EAD', usage: 'Cool blue - info, charts' },
                  { var: '--color-lapis', value: '#033F63', usage: 'Deep blue - dark panels' },
                  {
                    var: '--color-eggplant',
                    value: '#420217',
                    usage: 'Deep maroon - critical severity',
                  },
                  { var: '--color-plum', value: '#8D3B72', usage: 'Purple - category badges' },
                  { var: '--color-auburn', value: '#AB2133', usage: 'Red - danger, destructive' },
                  {
                    var: '--surface-page',
                    value: 'var(--color-ivory)',
                    usage: 'Page background token',
                  },
                  {
                    var: '--ring-focus',
                    value: '0 0 0 4px rgba(18,114,46,0.2)',
                    usage: 'Global focus ring style',
                  },
                  {
                    var: '--font-display',
                    value: 'var(--font-philosopher)',
                    usage: 'Philosopher — H1 through H3 headings only',
                  },
                  {
                    var: '--font-body',
                    value: 'var(--font-roboto)',
                    usage: 'Roboto — body text, labels, UI elements',
                  },
                  {
                    var: '--font-mono',
                    value: 'var(--font-roboto-mono)',
                    usage: 'Roboto Mono — code blocks, tokens, IDs',
                  },
                  {
                    var: '--surface-card',
                    value: 'bg-ivory (#FEFDF8)',
                    usage:
                      'Elevated card surface — use bg-ivory in code; #FFFFFF only in dark-mode CSS inversion maps',
                  },
                  {
                    var: '--surface-overlay',
                    value: 'rgba(19,41,11,0.5)',
                    usage: 'Modal overlay backdrop — ranger at 50% opacity',
                  },
                ].map((p) => (
                  <div
                    key={p.var}
                    className="flex items-center gap-3 border-b-2 border-r-2 border-secondary-100 px-4 py-3"
                  >
                    <code className="min-w-0 flex-1 break-all font-mono text-[10px] font-semibold text-primary-700">
                      {p.var}
                    </code>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded border-2 border-secondary-200 bg-secondary-100 px-1.5 py-0.5 font-mono text-[9px] text-secondary-600">
                        {p.value}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                <p className="font-mono text-[11px] text-secondary-500">
                  Usage:{' '}
                  <code className="rounded bg-secondary-200 px-1">color: var(--color-green)</code> ·
                  or via Tailwind:{' '}
                  <code className="rounded bg-secondary-200 px-1">text-primary-600</code>
                </p>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
              COMPONENT API REFERENCE
          ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="component-api"
              label="Component API Reference"
              description="CVA variant functions and key component props - import these to extend or compose new components without breaking the design system"
            />
            {/* CVA variant exports */}
            <div className="mb-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                CVA Variant Exports
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <table className="w-full text-sm">
                  <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                    <tr>
                      {['Export', 'Import from', 'Use when'].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-secondary-500"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-secondary-100">
                    {[
                      {
                        name: 'buttonVariants',
                        from: '@/components/ui',
                        use: 'Building a custom element that needs button sizing/styling without the <Button> wrapper (e.g. <Link> styled as a button)',
                      },
                      {
                        name: 'badgeVariants',
                        from: '@/components/ui',
                        use: 'Applying badge colour variants to non-<Badge> elements such as table cells or custom chips',
                      },
                      {
                        name: 'inputVariants',
                        from: '@/components/ui',
                        use: 'Styling a third-party input component to match the platform input spec',
                      },
                      {
                        name: 'labelVariants',
                        from: '@/components/ui',
                        use: 'Styling a custom label element to match the platform label spec (font-size, weight, color) without the Label component',
                      },
                      {
                        name: 'navLinkVariants',
                        from: '@/components/ui',
                        use: 'Creating a custom navigation item that follows the same visual rules as NavLink without its routing logic',
                      },
                      {
                        name: 'cardLinkVariants',
                        from: '@/components/ui',
                        use: 'Turning a card into a full-surface clickable element with the correct hover state',
                      },
                      {
                        name: 'textLinkVariants',
                        from: '@/components/ui',
                        use: 'Inline prose links that need the green underline treatment without the TextLink component',
                      },
                      {
                        name: 'pageHeaderVariants',
                        from: '@/components/ui',
                        use: 'Custom page-level header layouts that deviate from the standard PageHeader structure',
                      },
                      {
                        name: 'toastVariants',
                        from: '@/components/ui',
                        use: 'Rendering toast-style UI outside the toast system (e.g. inline banners that share toast colour semantics)',
                      },
                      {
                        name: 'containerVariants',
                        from: '@/components/ui',
                        use: 'Custom wrapper needing standard max-width and horizontal padding without the Container component',
                      },
                      {
                        name: 'sectionVariants',
                        from: '@/components/ui',
                        use: 'Custom section needing standard vertical spacing rhythm outside of PageSection',
                      },
                      {
                        name: 'gridVariants',
                        from: '@/components/ui',
                        use: 'Custom grid needing responsive column counts and gap tokens from the design system',
                      },
                      {
                        name: 'stackVariants',
                        from: '@/components/ui',
                        use: 'Custom vertical stack needing standardised gap spacing without the Stack component',
                      },
                      {
                        name: 'flexVariants',
                        from: '@/components/ui',
                        use: 'Custom flex row needing standard alignment and gap combinations from the token set',
                      },
                    ].map((row) => (
                      <tr key={row.name} className="hover:bg-secondary-50/50">
                        <td className="px-4 py-3">
                          <code className="rounded-lg bg-secondary-100 px-2 py-1 font-mono text-[11px] text-secondary-800">
                            {row.name}
                          </code>
                        </td>
                        <td className="px-4 py-3">
                          <code className="font-mono text-[11px] text-primary-600">{row.from}</code>
                        </td>
                        <td className="px-4 py-3 text-xs text-secondary-500">{row.use}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MobileNav */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-bronze">
                MobileNav Component
              </p>
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-5 py-3">
                  <p className="text-xs text-secondary-600">
                    <code className="rounded bg-secondary-200 px-1 font-mono">MobileNav</code>{' '}
                    renders a{' '}
                    <code className="rounded bg-secondary-200 px-1 font-mono">position: fixed</code>{' '}
                    bottom bar — it cannot be previewed inside a card. Mount it once in the mobile
                    layout shell, conditionally via{' '}
                    <code className="rounded bg-secondary-200 px-1 font-mono">useMediaQuery</code>.
                  </p>
                </div>
                <div className="grid divide-y divide-secondary-100 sm:grid-cols-1">
                  {[
                    { label: 'Import', value: "import { MobileNav } from '@/components/ui'" },
                    {
                      label: 'Position',
                      value: 'Fixed to viewport bottom — sits above all content (z-index: z-40)',
                    },
                    {
                      label: 'Mount',
                      value:
                        'Place once in the app shell layout, hidden on md: and above (md:hidden)',
                    },
                    {
                      label: 'Children',
                      value:
                        'Pass NavLink variant="mobile" items as children - max 5 items recommended',
                    },
                    {
                      label: 'Safe area',
                      value:
                        'Adds padding-bottom: env(safe-area-inset-bottom) for notched iOS devices automatically',
                    },
                  ].map((row) => (
                    <div key={row.label} className="flex gap-4 px-5 py-3">
                      <p className="w-24 shrink-0 text-xs font-semibold text-secondary-500">
                        {row.label}
                      </p>
                      <p className="text-xs text-secondary-700">{row.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 HOOKS REFERENCE
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="hooks-reference"
              label="Hooks Reference"
              description="Reusable hooks for auth, pagination, debounce, media queries, and real-time data"
            />
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-100">
              <table className="w-full text-left text-sm">
                <thead className="border-b-2 border-secondary-100 bg-secondary-50/50">
                  <tr>
                    <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500">
                      Hook
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 md:table-cell">
                      Import from
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 sm:table-cell">
                      Returns
                    </th>
                    <th className="hidden px-4 py-3 text-xs font-semibold uppercase tracking-wider text-secondary-500 lg:table-cell">
                      Usage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-secondary-100">
                  {[
                    {
                      hook: 'usePagination({ totalItems, initialPage?, initialPageSize? })',
                      from: '@/hooks/use-pagination',
                      returns:
                        '{ page, pageSize, totalPages, startIndex, endIndex, hasNextPage, hasPrevPage, setPage, setPageSize, nextPage, prevPage, firstPage, lastPage }',
                      usage:
                        'Client-side pagination state. Pass totalItems; hook computes all derived values.',
                    },
                    {
                      hook: 'useDebounce<T>(value: T, delay: number)',
                      from: '@/hooks/use-debounce',
                      returns: 'T (debounced value)',
                      usage:
                        'Debounce any rapidly-changing value - search inputs, filter state. Typical delay: 300ms.',
                    },
                    {
                      hook: 'useLocalStorage<T>(key: string, initialValue: T)',
                      from: '@/hooks/use-local-storage',
                      returns: '[value, setValue]',
                      usage:
                        'useState-compatible local storage persistence. Handles SSR safely (returns initialValue on server).',
                    },
                    {
                      hook: 'useMediaQuery(query: string)',
                      from: '@/hooks/use-media-query',
                      returns: 'boolean',
                      usage:
                        'Reactive CSS media query. E.g. useMediaQuery("(min-width: 1024px)") to detect lg breakpoint.',
                    },
                    {
                      hook: 'useAuth()',
                      from: '@/hooks/use-auth',
                      returns: '{ user, isLoading, isAuthenticated, logout, hasRole(role) }',
                      usage:
                        'Access the authenticated user, check roles, and trigger logout. Reads from the auth Zustand store.',
                    },
                    {
                      hook: 'useToast()',
                      from: '@/stores/ui-store',
                      returns: '{ success, error, warning, info, dismiss }',
                      usage:
                        'Import from @/stores/ui-store. Trigger toasts from any client component. See Feedback section.',
                    },
                  ].map((row) => (
                    <tr key={row.hook} className="transition-colors hover:bg-secondary-50/50">
                      <td className="px-4 py-3">
                        <code className="break-all font-mono text-xs font-semibold text-secondary-800">
                          {row.hook}
                        </code>
                      </td>
                      <td className="hidden px-4 py-3 md:table-cell">
                        <code className="font-mono text-[11px] text-primary-600">{row.from}</code>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <code className="break-all font-mono text-xs text-secondary-500">
                          {row.returns}
                        </code>
                      </td>
                      <td className="hidden px-4 py-3 text-xs text-secondary-600 lg:table-cell">
                        {row.usage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Code snippet */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border-2 border-secondary-100 bg-secondary-50/50 p-4">
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  usePagination example
                </p>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-secondary-700">{`const { page, totalPages, nextPage,
 prevPage, setPage, hasNextPage,
 hasPrevPage } = usePagination({
 totalItems: cases.length,
 initialPageSize: 20,
});`}</pre>
              </div>
              <div className="rounded-2xl border-2 border-secondary-100 bg-secondary-50/50 p-4">
                <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-bronze">
                  useDebounce example
                </p>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-secondary-700">{`const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(
 search, 300
);
// Use debouncedSearch for API calls`}</pre>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 CHANGELOG
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="changelog"
              label="Changelog"
              description="Version history and updates to the design system"
            />
            <div className="space-y-6">
              {/* v0.3.0 - Current Release */}
              <div className="rounded-2xl border-2 border-primary-100 bg-primary-50/30 p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Badge variant="secondary" size="sm">
                    v0.3.0
                  </Badge>
                  <span className="text-sm text-secondary-500">February 25, 2026</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-secondary-900">Added</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>
                      Empty State Pattern section with 4 scenarios: first-time empty, no search
                      results, inbox zero, and permission gated
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>
                      Gesture Support section for mobile touch interactions (swipe, long-press, pull
                      to refresh)
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>
                      ARIA patterns for screen reader support (live regions, labels, roles)
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>Avatar pixel size labels in Component API table</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>Input Focus Ring card showing primary-600 focus states</span>
                  </li>
                </ul>
                <p className="mb-3 mt-5 text-sm font-semibold text-secondary-900">Changed</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>Avatar size demos now include pixel dimensions (24px through 64px)</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>
                      NavLink section updated to document 5 active variants (sidebar, topnav, tab,
                      pill, mobile)
                    </span>
                  </li>
                </ul>
                <p className="mb-3 mt-5 text-sm font-semibold text-secondary-900">Fixed</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>
                      12-column grid table now shows correct active column counts per breakpoint
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-primary-600">•</span>
                    <span>
                      Dark background patterns use text-ivory for headlines (was text-forest, failed
                      WCAG)
                    </span>
                  </li>
                </ul>
              </div>

              {/* v0.2.9 - Previous Release */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Badge variant="outline" size="sm">
                    v0.2.9
                  </Badge>
                  <span className="text-sm text-secondary-500">January 18, 2026</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-secondary-900">Added</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>
                      Search & Filter Pattern section with 4 steps: input, searching, results, and
                      no results
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Error & 404 Pattern section with semantic color guidance</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Type Scale table with font sizes, line heights, and use cases</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Font Weight reference (300 Light → 700 Bold)</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Animation Patterns section with replay buttons for all transitions</span>
                  </li>
                </ul>
              </div>

              {/* v0.2.0 - Earlier Release */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Badge variant="outline" size="sm">
                    v0.2.0
                  </Badge>
                  <span className="text-sm text-secondary-500">December 10, 2025</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-secondary-900">Added</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>
                      Dark Background Patterns section (hero sections, CTA cards, branded footers)
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Data Visualization Colors section with 8 semantic colors for charts</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Mobile UX Patterns section (bottom sheets, gesture patterns)</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Component API table with all 22 component props</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>CSS Custom Properties section for runtime theming</span>
                  </li>
                </ul>
                <p className="mb-3 mt-5 text-sm font-semibold text-secondary-900">Fixed</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>
                      Bare border violations corrected to border-2 on reference chips and
                      interactive elements
                    </span>
                  </li>
                </ul>
              </div>

              {/* v0.1.0 - Initial Release */}
              <div className="rounded-2xl border-2 border-secondary-100 bg-ivory p-6">
                <div className="mb-4 flex items-center gap-3">
                  <Badge variant="outline" size="sm">
                    v0.1.0
                  </Badge>
                  <span className="text-sm text-secondary-500">November 1, 2025</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-secondary-900">Initial Release</p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>Full component library: 22 components across 8 categories</span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>
                      Brand foundation: color scales, typography (Philosopher + Roboto), iconography
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>
                      Design tokens: spacing (0.5rem → 6rem), shadows, border radius, z-index scale
                    </span>
                  </li>
                  <li className="flex items-start gap-2 text-sm text-secondary-700">
                    <span className="text-secondary-400">•</span>
                    <span>
                      Getting Started guide for developers (installation, imports, usage examples)
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* ═══════════════════════════════════════
 CONTRIBUTING GUIDE
 ═══════════════════════════════════════ */}
          <section className="mb-14 sm:mb-20">
            <SectionHeading
              id="contributing"
              label="Contributing Guide"
              description="How to add new components, tokens, or patterns to the design system"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Step 1: File Location */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Step 1 - File Location
                  </p>
                </div>
                <div className="space-y-3 p-5">
                  <p className="text-sm font-semibold text-secondary-900">Where to Create</p>
                  <div className="rounded-xl border-2 border-secondary-100 bg-secondary-50/50 p-3">
                    <p className="font-mono text-[10px] text-secondary-700">
                      src/components/ui/
                      <br />
                      my-component.tsx
                    </p>
                  </div>
                  <p className="text-[10px] leading-relaxed text-secondary-500">
                    Create your component file in{' '}
                    <code className="text-secondary-700">src/components/ui/</code>. Use kebab-case
                    for file names. Export from <code className="text-secondary-700">index.ts</code>
                    .
                  </p>
                </div>
              </div>

              {/* Step 2: Component Structure */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Step 2 - Structure
                  </p>
                </div>
                <div className="space-y-3 p-5">
                  <p className="text-sm font-semibold text-secondary-900">Required Patterns</p>
                  <ul className="space-y-2 text-[10px] leading-relaxed text-secondary-700">
                    <li className="flex items-start gap-1.5">
                      <span className="text-primary-600">•</span>
                      <span>
                        Use <code>cva()</code> for variants (button, input, badge)
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-primary-600">•</span>
                      <span>
                        Use <code>forwardRef</code> for form controls
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-primary-600">•</span>
                      <span>
                        Use <code>cn()</code> utility for className merging
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-primary-600">•</span>
                      <span>Define prop types interface above component</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Step 3: Naming Conventions */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Step 3 - Naming
                  </p>
                </div>
                <div className="space-y-3 p-5">
                  <p className="text-sm font-semibold text-secondary-900">Conventions</p>
                  <div className="space-y-2 text-[10px] leading-relaxed text-secondary-700">
                    <div className="rounded-lg border-2 border-secondary-100 bg-ivory p-2">
                      <p className="font-mono text-primary-600">MyComponent</p>
                      <p className="text-secondary-500">PascalCase for component names</p>
                    </div>
                    <div className="rounded-lg border-2 border-secondary-100 bg-ivory p-2">
                      <p className="font-mono text-primary-600">myProp</p>
                      <p className="text-secondary-500">camelCase for prop names</p>
                    </div>
                    <div className="rounded-lg border-2 border-secondary-100 bg-ivory p-2">
                      <p className="font-mono text-primary-600">my-component.tsx</p>
                      <p className="text-secondary-500">kebab-case for file names</p>
                    </div>
                    <div className="rounded-lg border-2 border-secondary-100 bg-ivory p-2">
                      <p className="font-mono text-primary-600">&quot;primary&quot;</p>
                      <p className="text-secondary-500">String literals for variant values</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 4: Checklist */}
              <div className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory">
                <div className="border-b-2 border-secondary-100 bg-secondary-50/50 px-4 py-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-bronze">
                    Step 4 - Checklist
                  </p>
                </div>
                <div className="space-y-3 p-5">
                  <p className="text-sm font-semibold text-secondary-900">Before Submitting</p>
                  <ul className="space-y-2 text-[10px] leading-relaxed text-secondary-700">
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>
                        All borders use <code>border-2</code> (not border or border-1)
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>
                        All inputs/buttons use <code>rounded-xl</code>
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>
                        Headings use <code>text-primary-600</code> on light bg
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>Copy uses EAP domain terms (cases, counselors, sessions)</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>0 ESLint warnings, 0 TypeScript errors</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>
                        Run <code>npm run build</code> and <code>npm run lint</code> with zero
                        errors
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>Tested in all 3 breakpoints (mobile, tablet, desktop)</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-success-600">✓</span>
                      <span>
                        Added export to <code>src/components/ui/index.ts</code>
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Code Snippet Template */}
            <div className="mt-6 rounded-2xl border-2 border-secondary-100 bg-secondary-50/50 p-6">
              <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-bronze">
                Minimal Component Template
              </p>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-secondary-700">
                {`import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const myComponentVariants = cva(
  'rounded-xl border-2 border-secondary-200 bg-ivory transition-all',
  {
    variants: {
      variant: {
        default: 'border-secondary-200 text-secondary-900',
        primary: 'border-primary-600 text-primary-600',
      },
      size: {
        sm: 'px-3 py-2 text-sm',
        md: 'px-4 py-2.5 text-base',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface MyComponentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof myComponentVariants> {
  children: React.ReactNode;
}

export function MyComponent({
  className,
  variant,
  size,
  children,
  ...props
}: MyComponentProps) {
  return (
    <div className={cn(myComponentVariants({ variant, size }), className)} {...props}>
      {children}
    </div>
  );
}`}
              </pre>
            </div>
          </section>
        </main>
      </div>

      {/* ═══════════════════════════════════════════
 FOOTER
 ═══════════════════════════════════════════ */}
      <footer className="border-t-2 border-secondary-100 bg-gradient-to-br from-ranger to-secondary-950">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            {/* Brand */}
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 shadow-lg shadow-primary-900/40">
                  <svg
                    className="h-5 w-5 text-ivory"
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
                <div>
                  {/* Brand Kit: dark bg = Philosopher Bold, Forest Green for headline */}
                  <p className="font-display text-base font-bold text-forest">PowerVision EAP</p>
                  <p className="text-xs text-ivory/50">Design and Brand Guidelines</p>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-ivory/50">
                Compassionate. Clear. Consistent. Every component aligns with the PowerVision Brand
                Kit and WCAG 2.1 AA accessibility standards.
              </p>
            </div>

            {/* Token quick reference */}
            <div className="flex flex-col gap-2 sm:shrink-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-bronze">
                Token Quick Ref
              </p>
              {[
                { label: 'Primary', value: '#12722E · primary-600' },
                { label: 'Accent', value: '#D3863A · bronze / accent-500' },
                { label: 'Base', value: '#FFFFF0 · ivory' },
                { label: 'Text', value: '#13290B · ranger' },
                { label: 'Danger', value: '#AB2133 · auburn' },
              ].map((t) => (
                <div key={t.label} className="flex items-center gap-3">
                  <span className="w-16 text-xs text-ivory/40">{t.label}</span>
                  <code className="font-mono text-xs text-ivory/70">{t.value}</code>
                </div>
              ))}
            </div>

            {/* Stack */}
            <div className="flex flex-col gap-2 sm:shrink-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-bronze">
                Tech Stack
              </p>
              {[
                'Next.js 14 (App Router)',
                'Tailwind CSS 3.x',
                'Radix UI Primitives',
                'class-variance-authority',
                'Philosopher + Roboto fonts',
              ].map((t) => (
                <p key={t} className="text-xs text-ivory/50">
                  {t}
                </p>
              ))}
            </div>
          </div>

          {/* Bottom bar */}
          <div className="mt-8 flex flex-col gap-2 border-t-2 border-ivory/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ivory/30">© 2026 PowerVision EAP</p>
            <div className="flex items-center gap-3">
              <span className="rounded-xl border-2 border-ivory/20 px-2.5 py-1 font-mono text-[10px] text-ivory/40">
                WCAG 2.1 AA
              </span>
              <span className="rounded-xl border-2 border-primary-700 bg-primary-950 px-2.5 py-1 font-mono text-[10px] text-primary-400">
                Brand Aligned ✓
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
