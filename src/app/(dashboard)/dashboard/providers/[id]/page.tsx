'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  PVCalendar,
  ConfirmDialog,
} from '@/components/ui';
import type { CalendarLegendItem } from '@/components/ui';
import type { EventInput } from '@fullcalendar/core';
import { cn } from '@/lib/cn';
import { providersService, Provider, sessionsService, Session } from '@/lib/services';
import type { ProviderAvailability } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useReferenceLabels, useModulePermissions } from '@/hooks';
import { ProviderProfile, AvailabilityModal, BlockDateModal } from '@/components/providers';
import type { BlockDateFormData } from '@/components/providers';
import { SessionDetailModal } from '@/app/(dashboard)/dashboard/calendar/session-detail-modal';
import { CALENDAR_EVENT_TYPE } from '@/app/(dashboard)/dashboard/calendar/constants';
import { useToast } from '@/stores/ui-store';
import type { ProviderAvailabilityFormData } from '@/lib/validators/provider-schemas';

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
};

type TabType = 'overview' | 'calendar' | 'cases' | 'performance';

/** Legend for the provider calendar tab. */
const PROVIDER_LEGEND: CalendarLegendItem[] = [
  { key: 'working', label: 'Working Hours', color: 'bg-primary-100 border-primary-500' },
  { key: 'scheduled', label: 'Scheduled', color: 'bg-success-100 border-success-500' },
  { key: 'completed', label: 'Completed', color: 'bg-success-100 border-success-500' },
  { key: 'cancelled', label: 'Cancelled', color: 'bg-danger-100 border-danger-600' },
  { key: 'pending', label: 'Pending / No-show', color: 'bg-warning-100 border-warning-500' },
  { key: 'blocked', label: 'Blocked', color: 'bg-danger-100 border-danger-600', isDashed: true },
];

const SESSION_STATUS_TO_CLASS: Record<string, string> = {
  scheduled: 'fc-event-confirmed',
  completed: 'fc-event-confirmed',
  cancelled: 'fc-event-cancelled',
  no_show: 'fc-event-pending',
  unscheduled: 'fc-event-pending',
};

const DEFAULT_SESSION_MINUTES = 60;

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

interface WorkingHoursSlotListProps {
  slots: ProviderAvailability[];
  canEdit: boolean;
  /** Day-of-week numbers (0=Sun…6=Sat) that have an active all-day block. */
  blockedDaysOfWeek?: Set<number>;
  onEdit: (slot: ProviderAvailability) => void;
  onDelete: (slotId: string) => Promise<void>;
}

function WorkingHoursSlotList({
  slots,
  canEdit,
  blockedDaysOfWeek,
  onEdit,
  onDelete,
}: WorkingHoursSlotListProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (slots.length === 0) return null;

  const pendingSlot = slots.find((s) => s.id === pendingDeleteId);
  const pendingLabel = pendingSlot
    ? `${DAY_NAMES[pendingSlot.dayOfWeek ?? 0]} ${pendingSlot.startTime.slice(0, 5)} \u2013 ${pendingSlot.endTime.slice(0, 5)}`
    : '';

  const handleConfirmDelete = async () => {
    if (!pendingDeleteId) return;
    setIsDeleting(true);
    await onDelete(pendingDeleteId);
    setIsDeleting(false);
    setPendingDeleteId(null);
  };

  return (
    <>
      <div className="divide-y divide-secondary-100 rounded-xl border-2 border-secondary-100 bg-ivory">
        {slots.map((slot) => {
          const isBlocked = blockedDaysOfWeek?.has(slot.dayOfWeek ?? -1) ?? false;
          return (
            <div
              key={slot.id}
              className={cn(
                'flex items-center justify-between px-4 py-3',
                isBlocked && 'bg-danger-50/40',
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'w-10 text-xs font-semibold',
                    isBlocked ? 'text-danger-400 line-through' : 'text-secondary-500',
                  )}
                >
                  {DAY_NAMES[slot.dayOfWeek ?? 0]}
                </span>
                <span
                  className={cn(
                    'text-sm font-medium',
                    isBlocked ? 'text-secondary-400 line-through' : 'text-ranger',
                  )}
                >
                  {slot.startTime.slice(0, 5)} – {slot.endTime.slice(0, 5)}
                </span>
                {isBlocked && (
                  <span className="rounded-md bg-danger-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-danger-600">
                    Blocked
                  </span>
                )}
              </div>
              {canEdit && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(slot)}
                    className="rounded-lg p-1.5 text-secondary-400 hover:bg-secondary-100 hover:text-secondary-700"
                    aria-label="Edit slot"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(slot.id)}
                    className="rounded-lg p-1.5 text-secondary-400 hover:bg-danger-50 hover:text-danger-600"
                    aria-label="Delete slot"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Working Hours?"
        description={
          <>
            This will remove the <strong>{pendingLabel}</strong> slot and clean up its populated
            calendar entries.
          </>
        }
        confirmLabel="Delete"
        loadingText="Deleting…"
        isLoading={isDeleting}
      />
    </>
  );
}

interface BlockedDatesListProps {
  slots: ProviderAvailability[];
  canEdit: boolean;
  onDelete: (slotId: string) => Promise<void>;
}

function BlockedDatesList({ slots, canEdit, onDelete }: BlockedDatesListProps) {
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (slots.length === 0) return null;

  const isAllDay = (startTime: string, endTime: string) =>
    startTime.startsWith('00:00') && endTime.startsWith('23:59');

  /** Format "2026-03-31" → "Mon, Mar 31, 2026" */
  const formatBlockedDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const pendingSlot = slots.find((s) => s.id === pendingDeleteId);
  const pendingDateLabel = pendingSlot
    ? formatBlockedDate((pendingSlot.specificDate ?? '').slice(0, 10))
    : '';

  const handleConfirmDelete = async () => {
    if (!pendingDeleteId) return;
    setIsDeleting(true);
    await onDelete(pendingDeleteId);
    setIsDeleting(false);
    setPendingDeleteId(null);
  };

  return (
    <>
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-secondary-500">
          Blocked Dates
        </p>
        <div className="divide-y divide-danger-100 rounded-xl border-2 border-danger-100 bg-danger-50/30">
          {slots.map((slot) => {
            const dateStr = (slot.specificDate ?? '').slice(0, 10);
            const allDay = isAllDay(slot.startTime, slot.endTime);
            return (
              <div key={slot.id} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <svg
                    className="h-4 w-4 flex-shrink-0 text-danger-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                    />
                  </svg>
                  <span className="text-sm font-medium text-danger-700">
                    {formatBlockedDate(dateStr)}
                  </span>
                  {allDay ? (
                    <span className="text-xs text-danger-500">All day</span>
                  ) : (
                    <span className="text-xs text-danger-500">
                      {slot.startTime.slice(0, 5)} – {slot.endTime.slice(0, 5)}
                    </span>
                  )}
                  {slot.reason && (
                    <span className="text-xs text-secondary-500">— {slot.reason}</span>
                  )}
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(slot.id)}
                    className="rounded-lg p-1.5 text-secondary-400 hover:bg-danger-50 hover:text-danger-600"
                    aria-label="Remove blocked date"
                  >
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Remove Blocked Date?"
        description={
          <>
            This will unblock <strong>{pendingDateLabel}</strong> and restore the provider&apos;s
            working hours for that day.
          </>
        }
        confirmLabel="Remove Block"
        loadingText="Removing…"
        isLoading={isDeleting}
      />
    </>
  );
}

export default function ProviderDetailPage() {
  const params = useParams();
  const providerId = params.id as string;
  // TC-7.2: Gate action buttons by granular module permissions
  const { canUpdate } = useModulePermissions('provider_portal');
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [availabilities, setAvailabilities] = useState<ProviderAvailability[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);
  const [isBlockDateModalOpen, setIsBlockDateModalOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<ProviderAvailability | null>(null);
  const [selectedCalendarEvent, setSelectedCalendarEvent] = useState<EventInput | null>(null);

  const handleCalendarEventClick = useCallback((event: EventInput) => {
    setSelectedCalendarEvent(event);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchProvider = async () => {
      try {
        setIsLoading(true);
        const response = await providersService.getById(providerId);
        if (!cancelled) {
          setProvider(response.data.data);
        }

        // Also fetch provider sessions + availability in parallel
        const [sessionsRes, availRes] = await Promise.allSettled([
          sessionsService.getByProvider(providerId, { limit: 10 }),
          providersService.getAvailabilities(providerId),
        ]);
        if (!cancelled) {
          if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.data.data);
          if (availRes.status === 'fulfilled') setAvailabilities(availRes.value.data.data);
        }
      } catch (err) {
        if (
          !cancelled &&
          (err as Error)?.name !== 'AbortError' &&
          (err as Error)?.name !== 'CanceledError'
        ) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchProvider();
    return () => {
      cancelled = true;
    };
  }, [providerId]);

  const refreshAvailabilities = async () => {
    try {
      const res = await providersService.getAvailabilities(providerId);
      setAvailabilities(res.data.data);
    } catch (err) {
      console.error('Failed to refresh availabilities', err);
    }
  };

  const handleSaveAvailability = async (data: ProviderAvailabilityFormData) => {
    // Overlap validation: check if new slot clashes with existing slots on the same day
    const existingOnDay = availabilities.filter(
      (a) => a.isRecurring && !a.isBlocked && a.dayOfWeek === data.dayOfWeek,
    );
    const hasOverlap = existingOnDay.some((existing) => {
      if (editingSlot && existing.id === editingSlot.id) return false;
      const existStart = existing.startTime.slice(0, 5);
      const existEnd = existing.endTime.slice(0, 5);
      return data.startTime < existEnd && data.endTime > existStart;
    });
    if (hasOverlap) {
      addToast({
        type: 'warning',
        title: 'Time conflict',
        message: `This slot overlaps with an existing working hours block on the same day. Please adjust the times.`,
      });
      return;
    }

    // First try/catch: persist the slot
    try {
      if (editingSlot) {
        await providersService.updateAvailability(editingSlot.id, data);
      } else {
        await providersService.createAvailability(providerId, data);
      }
      setIsAvailabilityModalOpen(false);
      setEditingSlot(null);
      await refreshAvailabilities();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to save', message: getErrorMessage(err) });
      return;
    }

    // Second try/catch: pre-populate recurring slots for next 2 months. Non-fatal.
    try {
      const populateRes = await providersService.populateRecurring(providerId);
      const created = populateRes.data.data.created;
      if (created > 0) {
        addToast({
          type: 'success',
          title: 'Schedule updated',
          message: `Populated ${created} slot${created !== 1 ? 's' : ''} for the next 2 months`,
        });
      } else {
        addToast({ type: 'success', title: 'Saved', message: 'Working hours updated' });
      }
      // Refresh again to show populated specific-date slots on calendar
      await refreshAvailabilities();
    } catch {
      addToast({ type: 'success', title: 'Saved', message: 'Working hours updated' });
    }
  };

  const handleBlockDate = async (data: BlockDateFormData) => {
    // Use date strings directly to avoid timezone issues (UTC+8 date shift)
    const datesToBlock: string[] = [];
    const [startY, startM, startD] = data.startDate.split('-').map(Number);
    const endStr = data.endDate || data.startDate;
    const [endY, endM, endD] = endStr.split('-').map(Number);
    const startDate = new Date(Date.UTC(startY ?? 2026, (startM ?? 1) - 1, startD ?? 1));
    const endDate = new Date(Date.UTC(endY ?? 2026, (endM ?? 1) - 1, endD ?? 1));
    const current = new Date(startDate);
    while (current <= endDate) {
      const y = current.getUTCFullYear();
      const m = String(current.getUTCMonth() + 1).padStart(2, '0');
      const d = String(current.getUTCDate()).padStart(2, '0');
      datesToBlock.push(`${y}-${m}-${d}`);
      current.setUTCDate(current.getUTCDate() + 1);
    }

    // Deduplicate: skip dates that already have a matching block
    const existingBlockKeys = new Set(
      availabilities
        .filter((a) => a.isBlocked && a.specificDate)
        .map((a) => {
          const d = (a.specificDate ?? '').toString().slice(0, 10);
          const s = a.startTime.slice(0, 5);
          const e = a.endTime.slice(0, 5);
          return `${d}_${s}_${e}`;
        }),
    );

    const blockStart = data.isAllDay ? '00:00' : (data.startTime ?? '00:00');
    const blockEnd = data.isAllDay ? '23:59' : (data.endTime ?? '23:59');
    const newDates = datesToBlock.filter(
      (dateStr) => !existingBlockKeys.has(`${dateStr}_${blockStart}_${blockEnd}`),
    );

    if (newDates.length === 0) {
      addToast({
        type: 'info',
        title: 'Already blocked',
        message:
          datesToBlock.length === 1
            ? 'This date is already blocked.'
            : 'All selected dates are already blocked.',
      });
      return;
    }

    try {
      for (const dateStr of newDates) {
        await providersService.createAvailability(providerId, {
          specificDate: dateStr,
          startTime: blockStart,
          endTime: blockEnd,
          isRecurring: false,
          isBlocked: true,
          reason: data.reason ?? null,
        });
      }
      setIsBlockDateModalOpen(false);
      await refreshAvailabilities();

      const skipped = datesToBlock.length - newDates.length;
      const skippedNote = skipped > 0 ? ` (${skipped} already blocked)` : '';
      addToast({
        type: 'success',
        title: 'Date blocked',
        message: `Blocked ${newDates.length} day${newDates.length !== 1 ? 's' : ''}${skippedNote}`,
      });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to block date', message: getErrorMessage(err) });
    }
  };

  const handleDeleteAvailability = async (slotId: string) => {
    // Check if the slot being deleted is a recurring rule — if so, we need to
    // clean up the specific-date slots that were populated from it.
    const isRecurringRule = availabilities.some(
      (a) => a.id === slotId && a.isRecurring && !a.isBlocked,
    );

    try {
      await providersService.deleteAvailability(slotId);
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to delete', message: getErrorMessage(err) });
      return;
    }

    // For recurring rules: re-run populateRecurring which soft-deletes orphaned
    // specific-date slots whose dayOfWeek+startTime+endTime combo no longer
    // matches any active recurring rule, then creates new slots for remaining rules.
    if (isRecurringRule) {
      try {
        const populateRes = await providersService.populateRecurring(providerId);
        const created = populateRes.data.data.created;
        await refreshAvailabilities();
        addToast({
          type: 'success',
          title: 'Working hours removed',
          message:
            created > 0
              ? `Cleaned up old slots and populated ${created} new one${created !== 1 ? 's' : ''}`
              : 'Removed recurring rule and cleaned up populated slots',
        });
      } catch {
        // populateRecurring failed — still refresh to show the deleted rule is gone
        await refreshAvailabilities();
        addToast({
          type: 'success',
          title: 'Working hours removed',
          message: 'Recurring rule deleted. Some populated slots may need manual cleanup.',
        });
      }
    } else {
      await refreshAvailabilities();
      addToast({ type: 'success', title: 'Slot removed', message: 'Availability slot deleted' });
    }
  };

  // resolveSpecialization used in PageHeader description
  const { resolve: resolveSpecialization } = useReferenceLabels('specialization');

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'cases', label: 'Cases' },
    { id: 'performance', label: 'Performance' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error || 'Provider not found'}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  const status = provider.isActive ? statusConfig.active : statusConfig.inactive;
  const completedSessions = sessions.filter((s) => s.status === 'completed').length;
  const upcomingSessions = sessions.filter((s) => s.status === 'scheduled');

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${provider.firstName} ${provider.lastName}`}
        description={
          (provider.specializations ?? []).map(resolveSpecialization).join(', ') ||
          'No specializations'
        }
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: `${provider.firstName} ${provider.lastName}` },
        ]}
        actions={
          <div className="flex gap-3">
            {canUpdate && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/dashboard/providers/${providerId}/edit`}>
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
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                    />
                  </svg>
                  Edit Provider
                </Link>
              </Button>
            )}
            {/* Schedule Session disabled — sprint 3 */}
            <Button
              size="sm"
              disabled
              title="Scheduling from the provider profile is coming in Sprint 3"
            >
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Schedule Session
            </Button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={status.variant}>{status.label}</Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-secondary-900">
            {sessions.filter((s) => s.status === 'scheduled').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completed Sessions</p>
          <p className="text-2xl font-bold text-secondary-900">{completedSessions}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Upcoming Sessions</p>
          <p className="text-2xl font-bold text-success-600">{upcomingSessions.length}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-secondary-100">
        <nav className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                '-mb-0.5 border-b-2 pb-3 text-sm font-medium transition-all duration-200',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700',
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* ── Overview Tab — delegates entirely to shared ProviderProfile ────── */}
      {activeTab === 'overview' && (
        <ProviderProfile mode="view" provider={provider} providerId={providerId} />
      )}

      {activeTab === 'calendar' &&
        (() => {
          // Transform sessions → FullCalendar events
          // Extract YYYY-MM-DD from ISO string or date-only string
          const toDateOnly = (d: string) => d.slice(0, 10);

          const sessionEvents: EventInput[] = sessions
            .filter((s) => s.scheduledDate)
            .map((s) => {
              const dateStr = toDateOnly(s.scheduledDate ?? '');
              const startStr = s.scheduledTime
                ? `${dateStr}T${s.scheduledTime}`
                : `${dateStr}T09:00`;
              const start = new Date(startStr);
              const end = new Date(
                start.getTime() + (s.duration ?? DEFAULT_SESSION_MINUTES) * 60000,
              );
              return {
                id: s.id,
                title: `Case ${s.caseId.length > 8 ? s.caseId.slice(0, 8) + '…' : s.caseId}`,
                start,
                end,
                classNames: [SESSION_STATUS_TO_CLASS[s.status] ?? 'fc-event-pending'],
                extendedProps: { type: CALENDAR_EVENT_TYPE.SESSION, session: s },
              };
            });

          // Transform blocked dates → foreground events (visually override recurring)
          // Normalize DB time (HH:MM:SS) to HH:MM for comparison
          const isAllDayBlock = (startTime: string, endTime: string) =>
            startTime.startsWith('00:00') && endTime.startsWith('23:59');

          // Collect all-day blocked dates so we can suppress availability slots
          const blockedAvailabilities = availabilities.filter((a) => a.isBlocked && a.specificDate);
          const allDayBlockedDates = new Set(
            blockedAvailabilities
              .filter((a) => isAllDayBlock(a.startTime, a.endTime))
              .map((a) => toDateOnly(a.specificDate ?? '')),
          );

          const blockedEvents: EventInput[] = blockedAvailabilities.map((a) => {
            const dateStr = toDateOnly(a.specificDate ?? '');
            const allDay = isAllDayBlock(a.startTime, a.endTime);
            return {
              id: `blocked-${a.id}`,
              title: allDay
                ? `\u{1F6AB} ${a.reason || 'Blocked — All Day'}`
                : `\u{1F6AB} ${a.reason || 'Blocked'}`,
              start: allDay ? dateStr : `${dateStr}T${a.startTime.slice(0, 5)}`,
              end: allDay ? undefined : `${dateStr}T${a.endTime.slice(0, 5)}`,
              allDay,
              classNames: ['fc-event-cancelled'],
              extendedProps: {
                type: CALENDAR_EVENT_TYPE.BLOCKED,
                blocked: {
                  blockedDate: dateStr,
                  isAllDay: allDay,
                  startTime: allDay ? undefined : a.startTime.slice(0, 5),
                  endTime: allDay ? undefined : a.endTime.slice(0, 5),
                  reason: a.reason ?? undefined,
                },
              },
            };
          });

          // Red overlay for blocked days in the time-grid — covers the column
          // so the recurring working-hours green background is visually overridden.
          const blockedDayOverlays: EventInput[] = blockedAvailabilities
            .filter((a) => isAllDayBlock(a.startTime, a.endTime))
            .map((a) => {
              const dateStr = toDateOnly(a.specificDate ?? '');
              return {
                id: `blocked-bg-${a.id}`,
                start: `${dateStr}T00:00`,
                end: `${dateStr}T23:59`,
                display: 'background' as const,
                classNames: ['fc-blocked-day'],
              };
            });

          // Transform populated specific-date availability → foreground events
          // Must be foreground (not background) so they appear in month view as pills.
          // In day/week views they render as small green blocks alongside the
          // businessHours shading.
          // Exclude dates that have an all-day block — the blocked event replaces
          // the entire day's availability so no green slot should show beneath it.
          const populatedSlotEvents: EventInput[] = availabilities
            .filter(
              (a) =>
                !a.isRecurring &&
                !a.isBlocked &&
                a.specificDate &&
                !allDayBlockedDates.has(toDateOnly(a.specificDate)),
            )
            .map((a) => {
              const dateStr = toDateOnly(a.specificDate ?? '');
              return {
                id: `avail-${a.id}`,
                title: `${a.startTime.slice(0, 5)} – ${a.endTime.slice(0, 5)}`,
                start: `${dateStr}T${a.startTime.slice(0, 5)}`,
                end: `${dateStr}T${a.endTime.slice(0, 5)}`,
                classNames: ['fc-event-confirmed'],
                extendedProps: {
                  type: CALENDAR_EVENT_TYPE.AVAILABILITY,
                  availability: {
                    availabilityDate: dateStr,
                    startTime: a.startTime.slice(0, 5),
                    endTime: a.endTime.slice(0, 5),
                  },
                },
              };
            });

          // Transform recurring working hours → businessHours config + visible background events
          const recurringSlots = availabilities.filter((a) => a.isRecurring && !a.isBlocked);
          const providerBusinessHours =
            recurringSlots.length > 0
              ? recurringSlots.map((slot) => ({
                  daysOfWeek: [slot.dayOfWeek ?? 0],
                  startTime: slot.startTime.slice(0, 5),
                  endTime: slot.endTime.slice(0, 5),
                }))
              : { daysOfWeek: [1, 2, 3, 4, 5], startTime: '08:00', endTime: '18:00' };

          // Also render recurring slots as visible background events with time labels
          const workingHoursEvents: EventInput[] = recurringSlots.map((slot) => ({
            id: `wh-${slot.id}`,
            title: `${slot.startTime.slice(0, 5)} – ${slot.endTime.slice(0, 5)}`,
            daysOfWeek: [slot.dayOfWeek ?? 0],
            startTime: slot.startTime.slice(0, 5),
            endTime: slot.endTime.slice(0, 5),
            display: 'background' as const,
            classNames: ['fc-working-hours'],
          }));

          const enabledDays = recurringSlots
            .filter((s): s is typeof s & { dayOfWeek: number } => s.dayOfWeek !== null)
            .map((s) => s.dayOfWeek);
          const hasWeekends = enabledDays.includes(0) || enabledDays.includes(6);

          // Day-of-week numbers that currently have an all-day block.
          // Used to show a “blocked” indicator on the working hours list rows.
          const blockedDaysOfWeek = new Set(
            [...allDayBlockedDates].map((dateStr) => {
              const [y, m, d] = dateStr.split('-').map(Number);
              return new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1).getDay();
            }),
          );

          return (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-secondary-500">
                  {recurringSlots.length > 0
                    ? `${recurringSlots.length} working day${recurringSlots.length !== 1 ? 's' : ''} configured`
                    : 'No working hours configured yet.'}
                  {blockedEvents.length > 0 &&
                    ` · ${blockedEvents.length} blocked date${blockedEvents.length !== 1 ? 's' : ''}`}
                </p>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">
                    {recurringSlots.length} Working Day{recurringSlots.length !== 1 ? 's' : ''}
                  </Badge>
                  {blockedEvents.length > 0 && (
                    <Badge variant="secondary">
                      {blockedEvents.length} Blocked Date{blockedEvents.length !== 1 ? 's' : ''}
                    </Badge>
                  )}
                  {canUpdate && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsBlockDateModalOpen(true)}
                      >
                        Block Dates
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingSlot(null);
                          setIsAvailabilityModalOpen(true);
                        }}
                      >
                        Manage Working Hours
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <WorkingHoursSlotList
                slots={recurringSlots}
                canEdit={canUpdate}
                blockedDaysOfWeek={blockedDaysOfWeek}
                onEdit={(slot) => {
                  setEditingSlot(slot);
                  setIsAvailabilityModalOpen(true);
                }}
                onDelete={handleDeleteAvailability}
              />
              <BlockedDatesList
                slots={blockedAvailabilities}
                canEdit={canUpdate}
                onDelete={handleDeleteAvailability}
              />
              <PVCalendar
                events={[
                  ...sessionEvents,
                  ...blockedEvents,
                  ...blockedDayOverlays,
                  ...populatedSlotEvents,
                  ...workingHoursEvents,
                ]}
                onEventClick={handleCalendarEventClick}
                businessHours={providerBusinessHours}
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'timeGridDay,timeGridWeek,dayGridMonth',
                }}
                weekends={hasWeekends || recurringSlots.length === 0}
                showCard
                legendItems={PROVIDER_LEGEND}
              />
              <SessionDetailModal
                isOpen={selectedCalendarEvent !== null}
                onClose={() => setSelectedCalendarEvent(null)}
                event={selectedCalendarEvent}
              />
            </div>
          );
        })()}

      <AvailabilityModal
        isOpen={isAvailabilityModalOpen}
        onClose={() => {
          setIsAvailabilityModalOpen(false);
          setEditingSlot(null);
        }}
        onSave={handleSaveAvailability}
        existingSlot={editingSlot}
      />

      <BlockDateModal
        isOpen={isBlockDateModalOpen}
        onClose={() => setIsBlockDateModalOpen(false)}
        onSave={handleBlockDate}
      />

      {activeTab === 'cases' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session History</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {sessions.length > 0 ? (
                sessions.map((session) => (
                  <div
                    key={session.id}
                    className="px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-secondary-900">
                          Session #{session.sessionNumber}
                        </p>
                        <p className="text-sm text-secondary-500">Case: {session.caseId}</p>
                      </div>
                      <div className="text-right">
                        <Badge
                          variant={
                            session.status === 'completed'
                              ? 'success'
                              : session.status === 'scheduled'
                                ? 'info'
                                : 'secondary'
                          }
                        >
                          {session.status}
                        </Badge>
                        <p className="mt-1 text-xs text-secondary-400">
                          {session.scheduledDate
                            ? new Date(session.scheduledDate).toLocaleDateString()
                            : 'Not scheduled'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="px-6 py-8 text-center text-secondary-500">
                  No sessions found for this provider
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="mb-1 flex justify-between">
                    <span className="text-sm text-secondary-500">Session Completion Rate</span>
                    <span className="text-sm font-medium text-secondary-900">
                      {sessions.length > 0
                        ? `${Math.round((completedSessions / sessions.length) * 100)}%`
                        : 'N/A'}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary-100">
                    <div
                      className="h-full rounded-full bg-primary-500"
                      style={{
                        width:
                          sessions.length > 0
                            ? `${(completedSessions / sessions.length) * 100}%`
                            : '0%',
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-secondary-900">{completedSessions}</p>
                  <p className="text-sm text-secondary-500">Completed</p>
                </div>
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-secondary-900">
                    {sessions.filter((s) => s.status === 'scheduled').length}
                  </p>
                  <p className="text-sm text-secondary-500">Active Cases</p>
                </div>
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-success-600">{upcomingSessions.length}</p>
                  <p className="text-sm text-secondary-500">Upcoming</p>
                </div>
                <div className="rounded-xl bg-secondary-50 p-4 text-center">
                  <p className="text-2xl font-bold text-secondary-900">
                    {sessions.filter((s) => s.status === 'no_show').length}
                  </p>
                  <p className="text-sm text-secondary-500">No Shows</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
