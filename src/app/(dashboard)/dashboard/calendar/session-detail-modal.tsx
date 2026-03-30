'use client';

import type { EventInput } from '@fullcalendar/core';
import { format, parseISO, parse } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  Badge,
  Button,
} from '@/components/ui';
import { CALENDAR_EVENT_TYPE } from './constants';
import type { Session, OutlookEvent } from '@/lib/services';

export interface SessionDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventInput | null;
}

type SessionStatus = Session['status'];

const SESSION_STATUS_BADGE_VARIANT: Record<
  SessionStatus,
  'success' | 'warning' | 'danger' | 'secondary'
> = {
  scheduled: 'success',
  completed: 'success',
  cancelled: 'danger',
  no_show: 'warning',
  unscheduled: 'secondary',
};

function formatEventDateTime(dateTime: string): string {
  return format(parseISO(dateTime), 'EEE, MMM d, h:mm a');
}

/** Formats an ISO date string ("2026-03-29") into "Mar 29, 2026". */
function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

/** Formats a 24h time string ("14:30") into "2:30 PM". */
function formatTime(timeStr: string): string {
  return format(parse(timeStr, 'HH:mm', new Date()), 'h:mm a');
}

/** Capitalizes each word: "no_show" → "No Show". */
function formatStatusLabel(status: string): string {
  return status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

function LabeledField({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-secondary-400">{label}</p>
      <div className="mt-0.5 text-sm text-ranger">{value ?? '—'}</div>
    </div>
  );
}

function SessionDetailsView({ sessionData }: { sessionData: Session }) {
  const statusVariant = SESSION_STATUS_BADGE_VARIANT[sessionData.status] ?? 'secondary';
  const statusLabel = formatStatusLabel(sessionData.status);

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <LabeledField label="Case ID" value={sessionData.caseId} />
      <LabeledField label="Session Type" value={sessionData.type} />
      <LabeledField
        label="Mode"
        value={sessionData.mode ? formatStatusLabel(sessionData.mode) : null}
      />
      <LabeledField
        label="Status"
        value={
          <Badge variant={statusVariant} size="sm">
            {statusLabel}
          </Badge>
        }
      />
      <LabeledField
        label="Scheduled Date"
        value={sessionData.scheduledDate ? formatDate(sessionData.scheduledDate) : '—'}
      />
      <LabeledField
        label="Scheduled Time"
        value={sessionData.scheduledTime ? formatTime(sessionData.scheduledTime) : '—'}
      />
      <LabeledField
        label="Duration"
        value={
          sessionData.duration !== null && sessionData.duration !== undefined
            ? `${sessionData.duration} min`
            : '60 min (default)'
        }
      />
      <LabeledField label="Location" value={sessionData.location} />
      <LabeledField
        label="Attendance"
        value={sessionData.attendanceStatus ? formatStatusLabel(sessionData.attendanceStatus) : '—'}
      />
      {sessionData.outlookEventId && (
        <div className="col-span-2">
          <Badge variant="success" size="sm">
            📅 Outlook Synced
          </Badge>
        </div>
      )}
      {sessionData.notes && (
        <div className="col-span-2">
          <LabeledField label="Notes" value={sessionData.notes} />
        </div>
      )}
    </div>
  );
}

function OutlookDetailsView({ outlookData }: { outlookData: OutlookEvent }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <LabeledField label="Start" value={formatEventDateTime(outlookData.start.dateTime)} />
      <LabeledField label="End" value={formatEventDateTime(outlookData.end.dateTime)} />
      <LabeledField
        label="Meeting Type"
        value={
          outlookData.isOnlineMeeting ? (
            <Badge variant="default" size="sm">
              Online Meeting
            </Badge>
          ) : (
            'In-person'
          )
        }
      />
      <LabeledField label="Show As" value={outlookData.showAs} />
      {outlookData.categories.length > 0 && (
        <div className="col-span-2">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-secondary-400">
            Categories
          </p>
          <div className="flex flex-wrap gap-1">
            {outlookData.categories.map((category) => (
              <Badge key={category} size="sm">
                {category}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Blocked date detail view ───────────────────────────────────────────────

export interface BlockedEventProps {
  blockedDate: string;
  isAllDay: boolean;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

function BlockedDetailsView({ data }: { data: BlockedEventProps }) {
  const dateLabel = (() => {
    const [y, m, d] = data.blockedDate.split('-').map(Number);
    const date = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
    return format(date, 'EEEE, MMM d, yyyy');
  })();

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <LabeledField label="Date" value={dateLabel} />
      <LabeledField
        label="Status"
        value={
          <Badge variant="danger" size="sm">
            Blocked
          </Badge>
        }
      />
      <LabeledField
        label="Time"
        value={
          data.isAllDay
            ? 'All day'
            : `${data.startTime ?? '00:00'} \u2013 ${data.endTime ?? '23:59'}`
        }
      />
      {data.reason && <LabeledField label="Reason" value={data.reason} />}
    </div>
  );
}

// ── Availability slot detail view ──────────────────────────────────────────

export interface AvailabilityEventProps {
  availabilityDate: string;
  startTime: string;
  endTime: string;
}

function AvailabilityDetailsView({ data }: { data: AvailabilityEventProps }) {
  const dateLabel = (() => {
    const [y, m, d] = data.availabilityDate.split('-').map(Number);
    const date = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
    return format(date, 'EEEE, MMM d, yyyy');
  })();

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <LabeledField label="Date" value={dateLabel} />
      <LabeledField
        label="Status"
        value={
          <Badge variant="success" size="sm">
            Available
          </Badge>
        }
      />
      <LabeledField label="Start" value={formatTime(data.startTime)} />
      <LabeledField label="End" value={formatTime(data.endTime)} />
    </div>
  );
}

/**
 * SessionDetailModal — displays full details of a clicked calendar event.
 * Branches on extendedProps.type (SESSION vs OUTLOOK) to show the correct fields.
 * No data fetching — purely display. Terminology: "Screening" not "Assessment".
 */
const EVENT_TYPE_DESCRIPTIONS: Record<string, string> = {
  [CALENDAR_EVENT_TYPE.SESSION]: 'Screening session details',
  [CALENDAR_EVENT_TYPE.OUTLOOK]: 'Outlook calendar event',
  [CALENDAR_EVENT_TYPE.BLOCKED]: 'Blocked date',
  [CALENDAR_EVENT_TYPE.AVAILABILITY]: 'Provider availability slot',
};

export function SessionDetailModal({ isOpen, onClose, event }: SessionDetailModalProps) {
  if (!event) return null;

  const eventType = (event.extendedProps?.type as string) ?? '';
  const isSession = eventType === CALENDAR_EVENT_TYPE.SESSION;
  const isOutlook = eventType === CALENDAR_EVENT_TYPE.OUTLOOK;
  const isBlocked = eventType === CALENDAR_EVENT_TYPE.BLOCKED;
  const isAvailability = eventType === CALENDAR_EVENT_TYPE.AVAILABILITY;

  const sessionData = isSession ? (event.extendedProps?.session as Session | undefined) : null;
  const outlookData = isOutlook
    ? (event.extendedProps?.outlookEvent as OutlookEvent | undefined)
    : null;
  const blockedData = isBlocked
    ? (event.extendedProps?.blocked as BlockedEventProps | undefined)
    : null;
  const availabilityData = isAvailability
    ? (event.extendedProps?.availability as AvailabilityEventProps | undefined)
    : null;

  const titleText = String(event.title ?? 'Event Details');
  const descriptionText = EVENT_TYPE_DESCRIPTIONS[eventType] ?? 'Event details';

  const hasDetails = sessionData || outlookData || blockedData || availabilityData;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>{titleText}</DialogTitle>
          <DialogDescription>{descriptionText}</DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto pt-2">
          {sessionData && <SessionDetailsView sessionData={sessionData} />}
          {outlookData && <OutlookDetailsView outlookData={outlookData} />}
          {blockedData && <BlockedDetailsView data={blockedData} />}
          {availabilityData && <AvailabilityDetailsView data={availabilityData} />}
          {!hasDetails && (
            <p className="text-sm text-secondary-500">No additional details available.</p>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
