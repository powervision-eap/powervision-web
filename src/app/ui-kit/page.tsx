'use client';

import * as React from 'react';
import { useState } from 'react';
import {
  Button,
  Input,
  Textarea,
  Badge,
  StatusBadge,
  PriorityBadge,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Avatar,
  AvatarGroup,
  Checkbox,
  Switch,
  Spinner,
  Skeleton,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectField,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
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
  EmptyState,
  StatCard,
  TextLink,
  CardLink,
  PageHeader,
  Breadcrumbs,
} from '@/components/ui';

// ==========================================
// Preview Card — brand Ivory bg, white card
// ==========================================
function PreviewCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="group overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory transition-all duration-200 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-500/5">
      <div className="flex min-h-[180px] items-center justify-center overflow-hidden p-4 sm:min-h-[200px] sm:p-6">
        {children}
      </div>
      <div className="border-t-2 border-secondary-100 bg-secondary-50/50 px-5 py-3 sm:px-6">
        <p className="text-sm font-semibold text-secondary-900">{title}</p>
      </div>
    </div>
  );
}

// ==========================================
// Main Page
// ==========================================
export default function UIKitPage() {
  const [switchOn, setSwitchOn] = useState(true);
  const [checked, setChecked] = useState(true);
  const [radioValue, setRadioValue] = useState('Standard');

  return (
    <div className="min-h-screen bg-ivory">
      {/* ========== HEADER ========== */}
      <header className="sticky top-0 z-40 border-b-2 border-secondary-100 bg-ivory/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 shadow-lg shadow-primary-600/25 sm:h-10 sm:w-10">
              <svg
                className="h-5 w-5 text-ivory"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
                />
              </svg>
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-primary-600 sm:text-xl">
                PowerVision UI Kit
              </h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Badge variant="default" size="sm">
              35 Components
            </Badge>
            <Badge variant="success" size="sm" dot>
              Brand Aligned
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {/* ========================================= */}
        {/* BRAND COLORS                              */}
        {/* ========================================= */}
        <section className="mb-14 sm:mb-20">
          <h2 className="mb-1 font-display text-xl font-bold sm:text-2xl">Brand Colors</h2>
          <p className="mb-6 text-sm text-secondary-500 sm:mb-8">
            Primary & secondary palette from the PowerVision EAP Brand Kit
          </p>

          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {[
              { name: 'Green', hex: '#12722E', bg: 'bg-brand-green' },
              { name: 'Ivory', hex: '#FFFFF0', bg: 'bg-ivory', ring: true },
              { name: 'Bronze', hex: '#D3863A', bg: 'bg-bronze' },
              { name: 'Ranger', hex: '#13290B', bg: 'bg-ranger' },
              { name: 'Forest', hex: '#229944', bg: 'bg-forest' },
            ].map((c) => (
              <div
                key={c.name}
                className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
              >
                <div
                  className={`h-20 sm:h-24 ${c.bg} ${c.ring ? 'ring-1 ring-inset ring-secondary-200' : ''}`}
                />
                <div className="p-3 sm:p-4">
                  <p className="text-sm font-semibold text-secondary-900">{c.name}</p>
                  <p className="font-mono text-xs text-secondary-500">{c.hex}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {[
              { name: 'Moonstone', hex: '#5C9EAD', bg: 'bg-moonstone' },
              { name: 'Lapis', hex: '#033F63', bg: 'bg-lapis' },
              { name: 'Eggplant', hex: '#420217', bg: 'bg-eggplant' },
              { name: 'Plum', hex: '#8D3B72', bg: 'bg-plum' },
              { name: 'Auburn', hex: '#AB2133', bg: 'bg-auburn' },
            ].map((c) => (
              <div
                key={c.name}
                className="overflow-hidden rounded-2xl border-2 border-secondary-100 bg-ivory"
              >
                <div className={`h-20 sm:h-24 ${c.bg}`} />
                <div className="p-3 sm:p-4">
                  <p className="text-sm font-semibold text-secondary-900">{c.name}</p>
                  <p className="font-mono text-xs text-secondary-500">{c.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ========================================= */}
        {/* SURFACES & BACKGROUNDS                    */}
        {/* ========================================= */}
        <section className="mb-14 sm:mb-20">
          <h2 className="mb-1 font-display text-xl font-bold sm:text-2xl">
            Surfaces &amp; Backgrounds
          </h2>
          <p className="mb-6 text-sm text-secondary-500 sm:mb-8">
            Layered backgrounds for visual depth — Ivory base with secondary tints
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* Ivory — Base */}
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200">
              <div className="h-24 bg-ivory sm:h-28" />
              <div className="border-t border-secondary-200 bg-ivory p-4">
                <p className="text-sm font-semibold text-secondary-900">Ivory — Base Surface</p>
                <p className="font-mono text-xs text-secondary-500">#FFFFF0 · bg-ivory</p>
                <p className="mt-1 text-xs text-secondary-400">Page body, cards, inputs, modals</p>
              </div>
            </div>

            {/* Secondary-50 — Recessed */}
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200">
              <div className="h-24 bg-secondary-50 sm:h-28" />
              <div className="border-t border-secondary-200 bg-ivory p-4">
                <p className="text-sm font-semibold text-secondary-900">Secondary-50 — Recessed</p>
                <p className="font-mono text-xs text-secondary-500">bg-secondary-50</p>
                <p className="mt-1 text-xs text-secondary-400">
                  Alternating sections, table stripes, sidebar areas
                </p>
              </div>
            </div>

            {/* Secondary-100 — Subtle Contrast */}
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200">
              <div className="h-24 bg-secondary-100 sm:h-28" />
              <div className="border-t border-secondary-200 bg-ivory p-4">
                <p className="text-sm font-semibold text-secondary-900">Secondary-100 — Contrast</p>
                <p className="font-mono text-xs text-secondary-500">bg-secondary-100</p>
                <p className="mt-1 text-xs text-secondary-400">
                  Code blocks, disabled fields, hover states
                </p>
              </div>
            </div>

            {/* Primary-50 — Active Highlight */}
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200">
              <div className="h-24 bg-primary-50 sm:h-28" />
              <div className="border-t border-secondary-200 bg-ivory p-4">
                <p className="text-sm font-semibold text-secondary-900">
                  Primary-50 — Active Highlight
                </p>
                <p className="font-mono text-xs text-secondary-500">bg-primary-50</p>
                <p className="mt-1 text-xs text-secondary-400">
                  Active nav item, selected row, success tint
                </p>
              </div>
            </div>

            {/* Danger-50 — Alert Background */}
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200">
              <div className="h-24 bg-danger-50 sm:h-28" />
              <div className="border-t border-secondary-200 bg-ivory p-4">
                <p className="text-sm font-semibold text-secondary-900">
                  Danger-50 — Alert Background
                </p>
                <p className="font-mono text-xs text-secondary-500">bg-danger-50</p>
                <p className="mt-1 text-xs text-secondary-400">
                  Error alerts, destructive action backgrounds
                </p>
              </div>
            </div>

            {/* Gradient — Dashboard */}
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200">
              <div className="h-24 bg-gradient-to-br from-secondary-50 via-ivory to-secondary-100 sm:h-28" />
              <div className="border-t border-secondary-200 bg-ivory p-4">
                <p className="text-sm font-semibold text-secondary-900">
                  Gradient — Dashboard Page
                </p>
                <p className="font-mono text-xs text-secondary-500">
                  from-secondary-50 via-ivory to-secondary-100
                </p>
                <p className="mt-1 text-xs text-secondary-400">Main dashboard background</p>
              </div>
            </div>
          </div>

          {/* Live layering example */}
          <div className="mt-8">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-bronze">
              Live Layering Example
            </p>
            <div className="overflow-hidden rounded-2xl border-2 border-secondary-200 bg-gradient-to-br from-secondary-50 via-ivory to-secondary-100 p-6">
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="flex-1 rounded-xl border-2 border-secondary-200 bg-ivory p-4 shadow-sm">
                  <p className="text-xs font-semibold text-secondary-500">Card on gradient</p>
                  <p className="mt-1 text-sm text-secondary-700">bg-ivory over gradient base</p>
                </div>
                <div className="flex-1 rounded-xl border-2 border-secondary-200 bg-ivory p-4 shadow-sm">
                  <div className="rounded-lg bg-secondary-50 p-3">
                    <p className="text-xs font-semibold text-secondary-500">Nested surface</p>
                    <p className="mt-1 text-sm text-secondary-700">bg-secondary-50 inside card</p>
                  </div>
                </div>
                <div className="flex-1 rounded-xl border-2 border-primary-200 bg-primary-50 p-4 shadow-sm">
                  <p className="text-xs font-semibold text-primary-700">Active / selected</p>
                  <p className="mt-1 text-sm text-primary-600">bg-primary-50 highlight</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================= */}
        {/* COLOR SCALES                              */}
        {/* ========================================= */}
        <section className="mb-14 sm:mb-20">
          <h2 className="mb-1 font-display text-xl font-bold sm:text-2xl">Color Scales</h2>
          <p className="mb-6 text-sm text-secondary-500 sm:mb-8">
            Primary green, accent bronze, and neutral ramps
          </p>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-bronze">
                Primary
              </p>
              <div className="flex overflow-hidden rounded-2xl border-2 border-secondary-100">
                {[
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
                ].map(({ s, bg, light }) => (
                  <div
                    key={s}
                    className={`h-14 flex-1 sm:h-20 ${bg} flex items-end justify-center pb-1 sm:pb-2`}
                  >
                    <span
                      className={`font-mono text-[7px] font-bold sm:text-[10px] ${light ? 'text-primary-900/50' : 'text-ivory/80'}`}
                    >
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-bronze">
                Accent
              </p>
              <div className="flex overflow-hidden rounded-2xl border-2 border-secondary-100">
                {[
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
                ].map(({ s, bg, light }) => (
                  <div
                    key={s}
                    className={`h-14 flex-1 sm:h-20 ${bg} flex items-end justify-center pb-1 sm:pb-2`}
                  >
                    <span
                      className={`font-mono text-[7px] font-bold sm:text-[10px] ${light ? 'text-accent-900/50' : 'text-ivory/80'}`}
                    >
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-bronze">
                Neutral
              </p>
              <div className="flex overflow-hidden rounded-2xl border-2 border-secondary-100">
                {[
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
                ].map(({ s, bg, light }) => (
                  <div
                    key={s}
                    className={`h-14 flex-1 sm:h-20 ${bg} flex items-end justify-center pb-1 sm:pb-2`}
                  >
                    <span
                      className={`font-mono text-[7px] font-bold sm:text-[10px] ${light ? 'text-secondary-900/50' : 'text-ivory/80'}`}
                    >
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ========================================= */}
        {/* TYPOGRAPHY                                */}
        {/* ========================================= */}
        <section className="mb-14 sm:mb-20">
          <h2 className="mb-1 font-display text-xl font-bold sm:text-2xl">Typography</h2>
          <p className="mb-6 text-sm text-secondary-500 sm:mb-8">
            Philosopher for headlines · Roboto for body
          </p>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
            <Card variant="default" padding="lg">
              <p className="mb-5 text-[10px] font-medium uppercase tracking-widest text-bronze">
                Philosopher — Display
              </p>
              <h1 className="mb-1.5">Heading 1</h1>
              <h2 className="mb-1.5">Heading 2</h2>
              <h3>Heading 3</h3>
            </Card>
            <Card variant="default" padding="lg">
              <p className="mb-5 text-[10px] font-medium uppercase tracking-widest text-bronze">
                Roboto — Body
              </p>
              <h4 className="mb-1">Heading 4 — Medium</h4>
              <h5 className="mb-1">Heading 5 — Medium</h5>
              <h6 className="mb-3">Heading 6 — Medium</h6>
              <p className="text-base">Body — Regular 16px</p>
              <p className="text-sm text-secondary-600">Small — Regular 14px</p>
              <p className="text-xs font-light text-secondary-500">Caption — Light 12px</p>
            </Card>
          </div>
        </section>

        {/* ========================================= */}
        {/* COMPONENTS                                */}
        {/* ========================================= */}
        <section className="mb-14 sm:mb-20">
          <h2 className="mb-1 font-display text-xl font-bold sm:text-2xl">Components</h2>
          <p className="mb-6 text-sm text-secondary-500 sm:mb-8">
            Built with Radix UI + CVA + Tailwind CSS
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {/* Button */}
            <PreviewCard title="Button">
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
              </div>
            </PreviewCard>

            {/* Input */}
            <PreviewCard title="Input">
              <div className="w-full max-w-[220px]">
                <Input label="Full Name" placeholder="Enter name" inputSize="sm" />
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
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">EAP-001</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar name="John Doe" size="xs" />
                          <span>John Doe</span>
                        </div>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">EAP-002</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Avatar name="Jane Cruz" size="xs" />
                          <span>Jane Cruz</span>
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
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </PreviewCard>

            {/* Sidebar */}
            <PreviewCard title="Sidebar">
              <div className="w-full max-w-[200px] space-y-1 rounded-xl border-2 border-secondary-100 bg-ivory p-3 text-sm">
                <div className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-primary-100 bg-primary-50 px-3 py-2 text-xs font-semibold text-primary-700">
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
                <div className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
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
                <div className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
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
                <div className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-secondary-600 hover:bg-secondary-50">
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
              </div>
            </PreviewCard>

            {/* Checkbox */}
            <PreviewCard title="Checkbox">
              <div className="flex items-center gap-6">
                <Checkbox
                  label="Checked"
                  checked={checked}
                  onCheckedChange={(v) => setChecked(v === true)}
                />
                <Checkbox label="Unchecked" />
              </div>
            </PreviewCard>

            {/* Select */}
            <PreviewCard title="Select">
              <div className="w-full max-w-[220px]">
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

            {/* Switch */}
            <PreviewCard title="Switch">
              <div className="flex items-center gap-6">
                <Switch label="On" checked={switchOn} onCheckedChange={setSwitchOn} />
                <Switch label="Off" checked={false} />
              </div>
            </PreviewCard>

            {/* Description List */}
            <PreviewCard title="Description List">
              <div className="w-full max-w-[220px] divide-y divide-secondary-100 text-sm">
                {[
                  ['Client', 'John Doe'],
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

            {/* Badge */}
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
              </div>
            </PreviewCard>

            {/* Listbox */}
            <PreviewCard title="Listbox">
              <div className="w-full max-w-[220px]">
                <SelectField label="Provider">
                  <Select defaultValue="santos">
                    <SelectTrigger size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="santos">Dr. Ana Santos</SelectItem>
                      <SelectItem value="cruz">Dr. Ben Cruz</SelectItem>
                      <SelectItem value="lim">Dr. Carla Lim</SelectItem>
                    </SelectContent>
                  </Select>
                </SelectField>
              </div>
            </PreviewCard>

            {/* Pagination */}
            <PreviewCard title="Pagination">
              <div className="flex items-center gap-1">
                <button className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700">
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
                <button className="h-9 w-9 cursor-pointer rounded-xl bg-primary-600 text-sm font-medium text-ivory">
                  1
                </button>
                <button className="h-9 w-9 cursor-pointer rounded-xl text-sm text-secondary-600 hover:bg-secondary-100">
                  2
                </button>
                <button className="h-9 w-9 cursor-pointer rounded-xl text-sm text-secondary-600 hover:bg-secondary-100">
                  3
                </button>
                <button className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-secondary-500 transition-colors hover:bg-secondary-100 hover:text-secondary-700">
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
            </PreviewCard>

            {/* Dropdown */}
            <PreviewCard title="Dropdown Menu">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Options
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

            {/* Dialog */}
            <PreviewCard title="Dialog">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    Open Dialog
                  </Button>
                </DialogTrigger>
                <DialogContent size="sm">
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
            </PreviewCard>

            {/* Navbar */}
            <PreviewCard title="Navbar">
              <div className="w-full space-y-2 rounded-xl border-2 border-secondary-100 bg-ivory px-3 py-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-md bg-primary-600">
                    <svg
                      className="h-3 w-3 text-ivory"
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
                  <span className="font-display text-xs font-bold text-primary-600">
                    PowerVision
                  </span>
                </div>
                <div className="flex items-center gap-3 pl-7 text-xs text-secondary-500">
                  <span className="font-medium text-primary-600">Home</span>
                  <span>Cases</span>
                  <span>Reports</span>
                </div>
              </div>
            </PreviewCard>

            {/* Avatar */}
            <PreviewCard title="Avatar">
              <AvatarGroup>
                <Avatar name="Ana Santos" size="md" status="online" />
                <Avatar name="Ben Cruz" size="md" status="away" />
                <Avatar name="Carla Lim" size="md" status="busy" />
                <Avatar name="David Tan" size="md" status="offline" />
              </AvatarGroup>
            </PreviewCard>

            {/* Toast */}
            <PreviewCard title="Toast">
              <div className="w-full max-w-[240px] space-y-2">
                <div className="flex items-start gap-2.5 rounded-xl border-2 border-l-4 border-secondary-100 border-l-forest bg-ivory px-3 py-2.5 shadow-card">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-secondary-900">Session saved</p>
                    <p className="text-[11px] text-secondary-500">Notes updated successfully.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 rounded-xl border-2 border-l-4 border-secondary-100 border-l-auburn bg-ivory px-3 py-2.5 shadow-card">
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-auburn"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-secondary-900">Error</p>
                    <p className="text-[11px] text-secondary-500">Could not save changes.</p>
                  </div>
                </div>
              </div>
            </PreviewCard>

            {/* Tabs */}
            <PreviewCard title="Tabs">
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
                    <p className="text-sm text-secondary-600">Case overview content goes here.</p>
                  </TabsContent>
                </Tabs>
              </div>
            </PreviewCard>

            {/* Textarea */}
            <PreviewCard title="Textarea">
              <div className="w-full max-w-[240px]">
                <Textarea
                  label="Session Notes"
                  placeholder="Write observations..."
                  textareaSize="sm"
                  className="min-h-[72px]"
                />
              </div>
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
                  <SimpleTooltip content="Edit" side="bottom">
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

            {/* Loading */}
            <PreviewCard title="Loading">
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center gap-2">
                  <Spinner size="lg" color="primary" />
                  <span className="text-xs text-secondary-500">Spinner</span>
                </div>
                <div className="flex w-28 flex-col gap-2">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <span className="text-xs text-secondary-500">Skeleton</span>
                </div>
              </div>
            </PreviewCard>

            {/* Status Badges */}
            <PreviewCard title="Status Badges">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <StatusBadge status="new" />
                <StatusBadge status="in_progress" />
                <StatusBadge status="completed" />
                <StatusBadge status="closed" />
                <PriorityBadge priority="critical" />
              </div>
            </PreviewCard>

            {/* Stat Card */}
            <PreviewCard title="Stat Card">
              <div className="w-full max-w-[240px]">
                <StatCard
                  label="Active Cases"
                  value={142}
                  change="+12%"
                  changeType="positive"
                  icon={
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

            {/* Card */}
            <PreviewCard title="Card">
              <Card variant="default" hover className="w-full max-w-[240px]">
                <CardHeader>
                  <CardTitle className="text-sm">Session Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-secondary-600">
                    3 sessions completed this week across 2 active cases.
                  </p>
                </CardContent>
              </Card>
            </PreviewCard>

            {/* Empty State */}
            <PreviewCard title="Empty State">
              <div className="w-full max-w-[240px]">
                <EmptyState
                  title="No sessions yet"
                  description="Schedule your first session."
                  icon={
                    <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

            {/* Button Sizes */}
            <PreviewCard title="Button Sizes">
              <div className="flex flex-wrap items-end gap-2">
                <Button size="xs">XS</Button>
                <Button size="sm">SM</Button>
                <Button size="md">MD</Button>
                <Button size="lg">LG</Button>
              </div>
            </PreviewCard>

            {/* Button All Variants */}
            <PreviewCard title="Button Variants">
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm">
                    Ghost
                  </Button>
                  <Button variant="link" size="sm">
                    Link
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="success" size="sm">
                    Success
                  </Button>
                  <Button variant="warning" size="sm">
                    Warning
                  </Button>
                </div>
              </div>
            </PreviewCard>

            {/* Button Loading */}
            <PreviewCard title="Button Loading">
              <div className="flex flex-col items-center gap-3">
                <Button variant="primary" size="sm" disabled>
                  <Spinner size="sm" color="white" className="mr-2" />
                  Saving...
                </Button>
                <Button variant="outline" size="sm" disabled>
                  <Spinner size="sm" color="primary" className="mr-2" />
                  Loading...
                </Button>
              </div>
            </PreviewCard>

            {/* Text Link */}
            <PreviewCard title="Text Link">
              <div className="flex flex-col items-start gap-3">
                <TextLink href="#" variant="primary">
                  Primary Link
                </TextLink>
                <TextLink href="#" variant="secondary">
                  Secondary Link
                </TextLink>
                <TextLink href="#" variant="muted" size="sm">
                  Muted Link
                </TextLink>
                <TextLink href="#" variant="arrow">
                  View all
                </TextLink>
              </div>
            </PreviewCard>

            {/* Card Link */}
            <PreviewCard title="Card Link">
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

            {/* Page Header */}
            <PreviewCard title="Page Header">
              <div className="w-full max-w-[280px]">
                <PageHeader
                  title="Cases"
                  description="Manage all client cases"
                  breadcrumbs={[{ label: 'Dashboard', href: '#' }, { label: 'Cases' }]}
                  spacing="none"
                />
              </div>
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

            {/* Input Error */}
            <PreviewCard title="Input Error">
              <div className="w-full max-w-[220px]">
                <Input
                  label="Email"
                  placeholder="Enter email"
                  inputSize="sm"
                  error="Invalid email address"
                />
              </div>
            </PreviewCard>

            {/* Input Disabled */}
            <PreviewCard title="Input Disabled">
              <div className="w-full max-w-[220px]">
                <Input label="Client ID" value="EAP-001" inputSize="sm" disabled />
              </div>
            </PreviewCard>

            {/* Select Disabled */}
            <PreviewCard title="Select Disabled">
              <div className="w-full max-w-[220px]">
                <SelectField label="Status">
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
          </div>
        </section>

        {/* ========== FOOTER ========== */}
      </main>
    </div>
  );
}
