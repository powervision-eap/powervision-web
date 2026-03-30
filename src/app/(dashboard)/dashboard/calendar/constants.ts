// Calendar feature constants — no magic numbers or repeated string literals.

export const STATUS_CONFIG: Record<string, { color: string; label: string }> = {
  confirmed: {
    color: 'bg-success-100 border-success-500 text-success-700',
    label: 'Scheduled',
  },
  pending: {
    color: 'bg-warning-100 border-warning-500 text-warning-600',
    label: 'Pending',
  },
  cancelled: {
    color: 'bg-danger-100 border-danger-600 text-danger-600',
    label: 'Cancelled',
  },
  outlook: {
    color: 'bg-info-100 border-info-500 text-info-700',
    label: 'Outlook',
  },
};

/** Fallback session duration when `session.duration` is null. */
export const DEFAULT_SESSION_DURATION_MINUTES = 60;

/** FullCalendar businessHours config — Mon–Fri, 08:00–18:00. */
export const BUSINESS_HOURS = {
  daysOfWeek: [1, 2, 3, 4, 5],
  startTime: '08:00',
  endTime: '18:00',
} as const;

/** FullCalendar slotDuration — 1-hour slots. */
export const SLOT_DURATION = '01:00:00';

/** Earliest visible time — full 24h day (Outlook pattern). */
export const SLOT_MIN_TIME = '00:00:00';

/** Latest visible time — full 24h day (Outlook pattern). */
export const SLOT_MAX_TIME = '24:00:00';

/**
 * Maps Session.status values to STATUS_CONFIG keys.
 * `scheduled` and `completed` both display as confirmed/green.
 */
export const SESSION_STATUS_MAP: Record<string, string> = {
  scheduled: 'confirmed',
  completed: 'confirmed',
  cancelled: 'cancelled',
  no_show: 'pending',
  unscheduled: 'pending',
};

/** Discriminator values stored in EventInput.extendedProps.type. */
export const CALENDAR_EVENT_TYPE = {
  SESSION: 'session',
  OUTLOOK: 'outlook',
  BLOCKED: 'blocked',
  AVAILABILITY: 'availability',
} as const;

export type CalendarEventType = (typeof CALENDAR_EVENT_TYPE)[keyof typeof CALENDAR_EVENT_TYPE];

/**
 * Legend items for the calendar — combines STATUS_CONFIG entries with an
 * "Available" dashed indicator.  Single source of truth consumed by both the
 * UI legend and tests.
 */
export const LEGEND_ITEMS: ReadonlyArray<{
  key: string;
  label: string;
  color: string;
  isDashed: boolean;
}> = [
  ...Object.entries(STATUS_CONFIG).map(([key, cfg]) => ({
    key,
    label: cfg.label,
    color: cfg.color,
    isDashed: false,
  })),
  {
    key: 'available',
    label: 'Available',
    color: 'border-secondary-200',
    isDashed: true,
  },
] as const;
