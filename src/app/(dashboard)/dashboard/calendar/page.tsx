'use client';

/**
 * CalendarPage — renders sessions and Outlook events using FullCalendar.
 *
 * Supported views: timeGridDay, timeGridWeek, dayGridMonth (toolbar lets users switch).
 * Default view: timeGridDay on mobile (<640 px), timeGridWeek on desktop.
 * Outlook sync: requires an @powervisioneap.com org-domain email on the user account.
 * Session duration: defaults to DEFAULT_SESSION_DURATION_MINUTES (60) when null.
 *
 * Architecture:
 *  - useCalendarData() owns all data-fetching, transforms, and stats
 *  - SessionDetailModal owns event detail display
 *  - fullcalendar-overrides.css owns brand styling
 */

import { useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, DatesSetArg, EventInput } from '@fullcalendar/core';
import { Card, CardContent, Button, PageHeader } from '@/components/ui';
import { cn } from '@/lib/cn';
import { useIsMobile } from '@/hooks/use-media-query';
import {
  BUSINESS_HOURS,
  SLOT_DURATION,
  SLOT_MIN_TIME,
  SLOT_MAX_TIME,
  LEGEND_ITEMS,
} from './constants';
import { useCalendarData } from './use-calendar-data';
import { SessionDetailModal } from './session-detail-modal';
import './fullcalendar-overrides.css';

// ── Sync icon SVG ─────────────────────────────────────────────────────────────

function SyncIcon() {
  return (
    <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
      />
    </svg>
  );
}

// ── Skeleton loading state ─────────────────────────────────────────────────────

function CalendarSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-24 animate-pulse rounded-2xl bg-secondary-100" />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
    </div>
  );
}

// ── Stats cards ────────────────────────────────────────────────────────────────

interface StatsCardsProps {
  sessionCount: number;
  scheduledCount: number;
  outlookCount: number;
  availableSlots: number;
  isOrgEmail: boolean;
}

function StatsCards({
  sessionCount,
  scheduledCount,
  outlookCount,
  availableSlots,
  isOrgEmail,
}: StatsCardsProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-4', isOrgEmail ? 'sm:grid-cols-4' : 'sm:grid-cols-3')}>
      <Card padding="md">
        <p className="text-sm text-secondary-500">PV Sessions</p>
        <p className="text-2xl font-bold text-secondary-900">{sessionCount}</p>
      </Card>
      <Card padding="md">
        <p className="text-sm text-secondary-500">Scheduled</p>
        <p className="text-2xl font-bold text-success-600">{scheduledCount}</p>
      </Card>
      {isOrgEmail && (
        <Card padding="md">
          <p className="text-sm text-secondary-500">Outlook Events</p>
          <p className="text-2xl font-bold text-blue-600">{outlookCount}</p>
        </Card>
      )}
      <Card padding="md">
        <p className="text-sm text-secondary-500">Available Slots</p>
        <p className="text-2xl font-bold text-primary-600">{availableSlots}</p>
      </Card>
    </div>
  );
}

// ── Legend ─────────────────────────────────────────────────────────────────────

function CalendarLegend() {
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      {LEGEND_ITEMS.map((item) => (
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

// ── Page ───────────────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const {
    calendarEvents,
    isLoading,
    isSyncing,
    error,
    isOrgEmail,
    isResolved,
    sessionCount,
    scheduledCount,
    outlookCount,
    availableSlots,
    dateRange,
    setDateRange,
    handleSyncCalendar,
  } = useCalendarData();

  const isMobile = useIsMobile();
  const [selectedEvent, setSelectedEvent] = useState<EventInput | null>(null);

  const handleEventClick = (clickInfo: EventClickArg) => {
    setSelectedEvent(clickInfo.event.toPlainObject({ collapseExtendedProps: false }));
  };

  const handleDatesSet = (dateInfo: DatesSetArg) => {
    if (
      dateRange.start.getTime() === dateInfo.start.getTime() &&
      dateRange.end.getTime() === dateInfo.end.getTime()
    ) {
      return;
    }
    setDateRange({ start: dateInfo.start, end: dateInfo.end });
  };

  const handleWindowResize = (arg: {
    view: { type: string; calendar: { changeView: (view: string) => void } };
  }) => {
    const isNowMobile = window.innerWidth < 640;
    if (isNowMobile && arg.view.type !== 'timeGridDay') {
      arg.view.calendar.changeView('timeGridDay');
    } else if (!isNowMobile && arg.view.type === 'timeGridDay') {
      arg.view.calendar.changeView('timeGridWeek');
    }
  };

  if (isLoading) return <CalendarSkeleton />;

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calendar"
        description="Sessions and Outlook events at a glance"
        actions={
          isOrgEmail ? (
            <Button
              size="sm"
              onClick={() => void handleSyncCalendar()}
              isLoading={isSyncing}
              loadingText="Syncing…"
            >
              <SyncIcon />
              Sync Outlook
            </Button>
          ) : undefined
        }
      />

      {!isOrgEmail && isResolved && (
        <Card>
          <CardContent>
            <p className="text-sm text-secondary-500">
              Your account does not have an <code>@powervisioneap.com</code> email. Outlook calendar
              sync requires an org-domain mailbox.
            </p>
          </CardContent>
        </Card>
      )}

      <StatsCards
        sessionCount={sessionCount}
        scheduledCount={scheduledCount}
        outlookCount={outlookCount}
        availableSlots={availableSlots}
        isOrgEmail={isOrgEmail}
      />

      <Card>
        <CardContent className="p-2 sm:p-4">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView={isMobile ? 'timeGridDay' : 'timeGridWeek'}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'timeGridDay,timeGridWeek,dayGridMonth',
            }}
            businessHours={BUSINESS_HOURS}
            slotDuration={SLOT_DURATION}
            slotMinTime={SLOT_MIN_TIME}
            slotMaxTime={SLOT_MAX_TIME}
            events={calendarEvents}
            eventClick={handleEventClick}
            datesSet={handleDatesSet}
            windowResize={handleWindowResize}
            height="auto"
            nowIndicator
            weekends={true}
          />
        </CardContent>
      </Card>

      <CalendarLegend />

      <SessionDetailModal
        isOpen={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
      />
    </div>
  );
}
