'use client';

/**
 * PVCalendar — brand-styled FullCalendar wrapper for PowerVision.
 *
 * Reusable across any page that needs a calendar view (scheduling, providers,
 * dashboard widgets). Handles:
 *  - FullCalendar plugin setup and brand CSS import
 *  - Responsive day/week view switching
 *  - Stable callback refs (useCallback) to prevent FullCalendar re-init
 *  - Optional legend rendering
 *  - Loading / error / empty states
 *
 * Consumers provide events and optional callbacks — no data-fetching here.
 *
 * @example
 * ```tsx
 * <PVCalendar
 *   events={calendarEvents}
 *   onEventClick={(event) => setSelected(event)}
 *   onDateRangeChange={setDateRange}
 *   legendItems={LEGEND_ITEMS}
 * />
 * ```
 */

import { useCallback, useEffect, useRef } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, DatesSetArg, EventInput, DateSelectArg } from '@fullcalendar/core';
import type { ToolbarInput } from '@fullcalendar/core';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { useIsMobile } from '@/hooks/use-media-query';

// Brand CSS — imported once, applies globally via .fc selectors
import './fullcalendar-overrides.css';

// ── Constants ──────────────────────────────────────────────────────────────────

/** Tailwind sm breakpoint — must match useIsMobile (max-width: 639px). */
const SM_BREAKPOINT = 640;

/** Hoisted to module scope — prevents FullCalendar re-init on every render. */
const FC_PLUGINS = [dayGridPlugin, timeGridPlugin, interactionPlugin];

const DEFAULT_HEADER_TOOLBAR: ToolbarInput = {
  left: 'prev,next today',
  center: 'title',
  right: 'timeGridDay,timeGridWeek,dayGridMonth',
};

const DEFAULT_BUSINESS_HOURS = {
  daysOfWeek: [1, 2, 3, 4, 5],
  startTime: '08:00',
  endTime: '18:00',
} as const;

const DEFAULT_SLOT_DURATION = '01:00:00';
const DEFAULT_SLOT_MIN_TIME = '00:00:00';
const DEFAULT_SLOT_MAX_TIME = '24:00:00';
const DEFAULT_SCROLL_TIME = '08:00:00';

// ── Legend ──────────────────────────────────────────────────────────────────────

export interface CalendarLegendItem {
  key: string;
  label: string;
  color: string;
  isDashed?: boolean;
}

function CalendarLegend({ items }: { items: readonly CalendarLegendItem[] }) {
  return (
    <div className="flex flex-wrap items-center gap-6 pt-4 text-sm">
      {items.map((item) => (
        <div key={item.key} className="flex items-center gap-2">
          <div
            className={cn(
              'h-4 w-4 rounded border-2',
              item.isDashed ? `border-dashed ${item.color}` : item.color,
            )}
          />
          <span className="text-secondary-600">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

// ── Skeleton ───────────────────────────────────────────────────────────────────

function CalendarSkeleton() {
  return <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />;
}

// ── Types ──────────────────────────────────────────────────────────────────────

export interface DateRange {
  start: Date;
  end: Date;
}

export interface PVCalendarProps {
  /** FullCalendar EventInput array. */
  events: EventInput[];

  /** Fired when a calendar event is clicked. Receives the plain event object. */
  onEventClick?: (event: EventInput) => void;

  /** Fired when the visible date range changes (navigation, view switch). */
  onDateRangeChange?: (range: DateRange) => void;

  /** Fired when the user selects a date/time range (for creating new events). */
  onDateSelect?: (info: DateSelectArg) => void;

  /** Legend items to display below the calendar. Omit to hide the legend. */
  legendItems?: readonly CalendarLegendItem[];

  /** Override the header toolbar layout. Defaults to prev/next/today + view switcher. */
  headerToolbar?: ToolbarInput | false;

  /** Override business hours config. Defaults to Mon–Fri 08:00–18:00. */
  businessHours?: Record<string, unknown> | Record<string, unknown>[] | boolean;

  /** FullCalendar slot duration. Defaults to "01:00:00". */
  slotDuration?: string;

  /** Earliest visible time. Defaults to "07:00:00". */
  slotMinTime?: string;

  /** Latest visible time. Defaults to "24:00:00" (full day like Outlook). */
  slotMaxTime?: string;

  /** Time to auto-scroll to on load. Defaults to "08:00:00". */
  scrollTime?: string;

  /** Whether to show weekend columns. Defaults to true. */
  weekends?: boolean;

  /** Whether to show the now-indicator line. Defaults to true. */
  nowIndicator?: boolean;

  /** Show loading skeleton. */
  isLoading?: boolean;

  /** Wrap the calendar in a Card. Defaults to true. */
  showCard?: boolean;

  /** FullCalendar height prop. Defaults to "auto". */
  height?: string | number;

  /** Additional className on the outermost wrapper. */
  className?: string;
}

// ── Component ──────────────────────────────────────────────────────────────────

export function PVCalendar({
  events,
  onEventClick,
  onDateRangeChange,
  onDateSelect,
  legendItems,
  headerToolbar = DEFAULT_HEADER_TOOLBAR,
  businessHours = DEFAULT_BUSINESS_HOURS,
  slotDuration = DEFAULT_SLOT_DURATION,
  slotMinTime = DEFAULT_SLOT_MIN_TIME,
  slotMaxTime = DEFAULT_SLOT_MAX_TIME,
  scrollTime = DEFAULT_SCROLL_TIME,
  weekends = true,
  nowIndicator = true,
  isLoading = false,
  showCard = true,
  height = 'auto',
  className,
}: PVCalendarProps) {
  const isMobile = useIsMobile();
  const calendarRef = useRef<FullCalendar>(null);

  // Sync view with screen size — fixes SSR hydration mismatch where
  // useIsMobile starts false, causing week view on mobile initial load.
  useEffect(() => {
    const api = calendarRef.current?.getApi();
    if (!api) return;
    if (isMobile && api.view.type !== 'timeGridDay') {
      api.changeView('timeGridDay');
    } else if (!isMobile && api.view.type === 'timeGridDay') {
      api.changeView('timeGridWeek');
    }
  }, [isMobile]);

  const handleEventClick = useCallback(
    (clickInfo: EventClickArg) => {
      onEventClick?.(clickInfo.event.toPlainObject({ collapseExtendedProps: false }));
    },
    [onEventClick],
  );

  const handleDatesSet = useCallback(
    (dateInfo: DatesSetArg) => {
      onDateRangeChange?.({ start: dateInfo.start, end: dateInfo.end });
    },
    [onDateRangeChange],
  );

  const handleWindowResize = useCallback(
    (arg: { view: { type: string; calendar: { changeView: (view: string) => void } } }) => {
      const isNowMobile = window.innerWidth < SM_BREAKPOINT;
      if (isNowMobile && arg.view.type !== 'timeGridDay') {
        arg.view.calendar.changeView('timeGridDay');
      } else if (!isNowMobile && arg.view.type === 'timeGridDay') {
        arg.view.calendar.changeView('timeGridWeek');
      }
    },
    [],
  );

  if (isLoading) return <CalendarSkeleton />;

  const calendarEl = (
    <FullCalendar
      plugins={FC_PLUGINS}
      initialView={isMobile ? 'timeGridDay' : 'timeGridWeek'}
      ref={calendarRef}
      headerToolbar={headerToolbar}
      businessHours={businessHours}
      slotDuration={slotDuration}
      slotMinTime={slotMinTime}
      slotMaxTime={slotMaxTime}
      events={events}
      eventClick={handleEventClick}
      datesSet={handleDatesSet}
      selectable={!!onDateSelect}
      select={onDateSelect}
      windowResize={handleWindowResize}
      height={height}
      scrollTime={scrollTime}
      nowIndicator={nowIndicator}
      weekends={weekends}
    />
  );

  return (
    <div className={cn('space-y-0', className)}>
      {showCard ? (
        <Card>
          <CardContent className="p-2 sm:p-4">{calendarEl}</CardContent>
        </Card>
      ) : (
        calendarEl
      )}
      {legendItems && legendItems.length > 0 && <CalendarLegend items={legendItems} />}
    </div>
  );
}
