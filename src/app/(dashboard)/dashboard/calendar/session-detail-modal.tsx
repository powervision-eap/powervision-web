'use client';

import type { EventInput } from '@fullcalendar/core';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Badge,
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
  return new Date(dateTime).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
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
  const statusLabel = sessionData.status.replace(/_/g, ' ');

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
      <LabeledField label="Case ID" value={sessionData.caseId} />
      <LabeledField label="Session Type" value={sessionData.type} />
      <LabeledField label="Mode" value={sessionData.mode?.replace(/_/g, ' ')} />
      <LabeledField
        label="Status"
        value={
          <Badge variant={statusVariant} size="sm">
            {statusLabel}
          </Badge>
        }
      />
      <LabeledField label="Scheduled Date" value={sessionData.scheduledDate ?? '—'} />
      <LabeledField label="Scheduled Time" value={sessionData.scheduledTime ?? '—'} />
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
        value={sessionData.attendanceStatus?.replace(/_/g, ' ') ?? '—'}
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

/**
 * SessionDetailModal — displays full details of a clicked calendar event.
 * Branches on extendedProps.type (SESSION vs OUTLOOK) to show the correct fields.
 * No data fetching — purely display. Terminology: "Screening" not "Assessment".
 */
export function SessionDetailModal({ isOpen, onClose, event }: SessionDetailModalProps) {
  if (!event) return null;

  const eventType = event.extendedProps?.type as string | undefined;
  const isSession = eventType === CALENDAR_EVENT_TYPE.SESSION;
  const isOutlook = eventType === CALENDAR_EVENT_TYPE.OUTLOOK;

  const sessionData = isSession ? (event.extendedProps?.session as Session | undefined) : null;
  const outlookData = isOutlook
    ? (event.extendedProps?.outlookEvent as OutlookEvent | undefined)
    : null;

  const titleText = String(event.title ?? 'Event Details');
  const descriptionText = isSession ? 'Screening session details' : 'Outlook calendar event';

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
          {!sessionData && !outlookData && (
            <p className="text-sm text-secondary-500">No additional details available.</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
