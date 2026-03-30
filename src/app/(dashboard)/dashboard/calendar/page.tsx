'use client';

/**
 * CalendarPage — sessions + Outlook events rendered via PVCalendar.
 *
 * Page-level concerns only: data fetching (useCalendarData), stats, Outlook
 * sync button, session detail modal. All calendar rendering is delegated to
 * the reusable PVCalendar component.
 */

import { useState, useCallback } from 'react';
import type { EventInput } from '@fullcalendar/core';
import { RefreshCw } from 'lucide-react';
import { Card, CardContent, Button, PageHeader, EmptyState, PVCalendar } from '@/components/ui';
import type { DateRange } from '@/components/ui';
import { cn } from '@/lib/cn';
import { SLOT_DURATION, SLOT_MIN_TIME, SLOT_MAX_TIME, LEGEND_ITEMS } from './constants';
import { useCalendarData } from './use-calendar-data';
import { SessionDetailModal } from './session-detail-modal';

// ── Skeleton loading state ─────────────────────────────────────────────────────

function PageSkeleton() {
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
          <p className="text-2xl font-bold text-info-600">{outlookCount}</p>
        </Card>
      )}
      <Card padding="md">
        <p className="text-sm text-secondary-500">Available Slots</p>
        <p className="text-2xl font-bold text-primary-600">{availableSlots}</p>
      </Card>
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
    setDateRange,
    handleSyncCalendar,
  } = useCalendarData();

  const [selectedEvent, setSelectedEvent] = useState<EventInput | null>(null);

  const handleEventClick = useCallback((event: EventInput) => {
    setSelectedEvent(event);
  }, []);

  const handleDateRangeChange = useCallback(
    (range: DateRange) => {
      setDateRange((prev) => {
        if (
          prev.start.getTime() === range.start.getTime() &&
          prev.end.getTime() === range.end.getTime()
        ) {
          return prev;
        }
        return range;
      });
    },
    [setDateRange],
  );

  if (isLoading) return <PageSkeleton />;

  if (error) {
    return (
      <EmptyState
        title="Failed to load calendar"
        description={error}
        action={
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        }
      />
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
              <RefreshCw className="mr-2 h-4 w-4" strokeWidth={2} />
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

      <PVCalendar
        events={calendarEvents}
        onEventClick={handleEventClick}
        onDateRangeChange={handleDateRangeChange}
        slotDuration={SLOT_DURATION}
        slotMinTime={SLOT_MIN_TIME}
        slotMaxTime={SLOT_MAX_TIME}
        legendItems={LEGEND_ITEMS}
      />

      <SessionDetailModal
        isOpen={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
      />
    </div>
  );
}
