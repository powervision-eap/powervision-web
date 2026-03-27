'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { providersService } from '@/lib/services';
import type { ProviderAvailability, Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useModulePermissions } from '@/hooks/usePermission';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DaySchedule {
  enabled: boolean;
  startTime: string;
  endTime: string;
}

const DEFAULT_WEEK: DaySchedule[] = [
  { enabled: false, startTime: '09:00', endTime: '17:00' }, // Sun
  { enabled: true, startTime: '09:00', endTime: '17:00' }, // Mon
  { enabled: true, startTime: '09:00', endTime: '17:00' }, // Tue
  { enabled: true, startTime: '09:00', endTime: '17:00' }, // Wed
  { enabled: true, startTime: '09:00', endTime: '17:00' }, // Thu
  { enabled: true, startTime: '09:00', endTime: '17:00' }, // Fri
  { enabled: false, startTime: '09:00', endTime: '17:00' }, // Sat
];

export default function ProviderAvailabilityPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();
  const { canCreate, canUpdate, canDelete } = useModulePermissions('counselor_availability');

  const [provider, setProvider] = useState<Provider | null>(null);
  const [availabilities, setAvailabilities] = useState<ProviderAvailability[]>([]);
  const [weekSchedule, setWeekSchedule] = useState<DaySchedule[]>(DEFAULT_WEEK);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingWeek, setIsSavingWeek] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Blocked date form
  const [showBlockedForm, setShowBlockedForm] = useState(false);
  const [blockedDate, setBlockedDate] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  const [isAddingBlocked, setIsAddingBlocked] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchData = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setIsLoading(true);
        const [provRes, avRes] = await Promise.all([
          providersService.getById(id, signal),
          providersService.getAvailabilities(id, signal),
        ]);
        setProvider(provRes.data.data);
        const slots = avRes.data.data;
        setAvailabilities(slots);

        // Populate week schedule from existing recurring slots
        const newWeek = DEFAULT_WEEK.map((d) => ({ ...d }));
        const recurringSlots = slots.filter((s) => s.isRecurring && !s.isBlocked);
        for (const slot of recurringSlots) {
          if (slot.dayOfWeek !== null && slot.dayOfWeek >= 0 && slot.dayOfWeek <= 6) {
            newWeek[slot.dayOfWeek] = {
              enabled: true,
              startTime: slot.startTime.slice(0, 5),
              endTime: slot.endTime.slice(0, 5),
            };
          }
        }

        // If a day has no recurring slot, mark it as disabled
        const daysWithSlots = new Set(recurringSlots.map((s) => s.dayOfWeek));
        if (recurringSlots.length > 0) {
          for (let i = 0; i < 7; i++) {
            if (!daysWithSlots.has(i)) {
              const existing = newWeek[i]!;
              newWeek[i] = {
                enabled: false,
                startTime: existing.startTime,
                endTime: existing.endTime,
              };
            }
          }
        }
        setWeekSchedule(newWeek);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' || (err as Error)?.name === 'CanceledError')
          return;
        setError(getErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    },
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();
    void fetchData(controller.signal);
    return () => controller.abort();
  }, [fetchData]);

  const updateDay = (dayIndex: number, updates: Partial<DaySchedule>) => {
    setWeekSchedule((prev) => prev.map((d, i) => (i === dayIndex ? { ...d, ...updates } : d)));
  };

  const handleSaveWeeklySchedule = async () => {
    // Validate times
    for (let i = 0; i < 7; i++) {
      const day = weekSchedule[i]!;
      if (day.enabled && day.startTime >= day.endTime) {
        addToast({
          type: 'error',
          title: 'Invalid time',
          message: `${DAY_NAMES[i]}: Start time must be before end time.`,
        });
        return;
      }
    }

    setIsSavingWeek(true);
    try {
      // Delete all existing recurring (non-blocked) slots
      const recurringSlots = availabilities.filter((s) => s.isRecurring && !s.isBlocked);
      await Promise.all(recurringSlots.map((s) => providersService.deleteAvailability(s.id)));

      // Create new slots for enabled days
      const enabledDays = weekSchedule
        .map((day, index) => ({ ...day, dayOfWeek: index }))
        .filter((d) => d.enabled);

      await Promise.all(
        enabledDays.map((day) =>
          providersService.createAvailability(id, {
            dayOfWeek: day.dayOfWeek,
            startTime: day.startTime,
            endTime: day.endTime,
            isRecurring: true,
            isBlocked: false,
          }),
        ),
      );

      addToast({ type: 'success', title: 'Schedule saved', message: 'Weekly hours updated.' });
      void fetchData();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setIsSavingWeek(false);
    }
  };

  const handleAddBlockedDate = async () => {
    if (!blockedDate) {
      addToast({ type: 'error', title: 'Missing date', message: 'Please select a date.' });
      return;
    }
    setIsAddingBlocked(true);
    try {
      await providersService.createAvailability(id, {
        specificDate: blockedDate,
        startTime: '00:00',
        endTime: '23:59',
        isRecurring: false,
        isBlocked: true,
        reason: blockedReason || undefined,
      });
      addToast({ type: 'success', title: 'Date blocked', message: 'Blocked date added.' });
      setShowBlockedForm(false);
      setBlockedDate('');
      setBlockedReason('');
      void fetchData();
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setIsAddingBlocked(false);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    setDeletingId(slotId);
    try {
      await providersService.deleteAvailability(slotId);
      setAvailabilities((prev) => prev.filter((s) => s.id !== slotId));
      addToast({ type: 'success', title: 'Removed', message: 'Slot removed.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) });
    } finally {
      setDeletingId(null);
    }
  };

  const blocked = availabilities.filter((a) => a.isBlocked);
  const enabledCount = weekSchedule.filter((d) => d.enabled).length;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-48 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => void fetchData()}>
          Try Again
        </Button>
      </div>
    );
  }

  const providerName = provider ? `${provider.firstName} ${provider.lastName}` : 'Counselor';

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Working Hours"
        description={`Manage weekly schedule and blocked dates for ${providerName}`}
        breadcrumbs={[
          { label: 'Counselors', href: '/dashboard/providers' },
          { label: providerName, href: `/dashboard/providers/${id}` },
          { label: 'Availability' },
        ]}
      />

      {/* Weekly Schedule Calendar */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Weekly Schedule</CardTitle>
            <p className="mt-1 text-sm text-secondary-500">
              {enabledCount} working day{enabledCount !== 1 ? 's' : ''} configured
            </p>
          </div>
          {canUpdate && (
            <Button
              onClick={() => void handleSaveWeeklySchedule()}
              isLoading={isSavingWeek}
              loadingText="Saving..."
            >
              Save Schedule
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {weekSchedule.map((day, index) => (
              <div
                key={index}
                className={`flex items-center gap-4 px-6 py-4 transition-colors ${
                  day.enabled ? 'bg-white' : 'bg-secondary-50'
                }`}
              >
                {/* Day toggle */}
                <label className="flex w-24 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={day.enabled}
                    onChange={(e) => updateDay(index, { enabled: e.target.checked })}
                    className="h-4 w-4 rounded border-secondary-300 text-primary-600 accent-primary-600 focus:ring-primary-500"
                  />
                  <span
                    className={`text-sm font-medium ${
                      day.enabled ? 'text-secondary-900' : 'text-secondary-400'
                    }`}
                  >
                    {DAY_SHORT[index]}
                  </span>
                </label>

                {/* Time inputs */}
                {day.enabled ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) => updateDay(index, { startTime: e.target.value })}
                      className="rounded-lg border-2 border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    />
                    <span className="text-sm text-secondary-400">to</span>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) => updateDay(index, { endTime: e.target.value })}
                      className="rounded-lg border-2 border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                    />
                    <span className="ml-2 text-xs text-secondary-400">
                      {(() => {
                        const parts1 = day.startTime.split(':').map(Number);
                        const parts2 = day.endTime.split(':').map(Number);
                        const sh = parts1[0] ?? 0,
                          sm = parts1[1] ?? 0;
                        const eh = parts2[0] ?? 0,
                          em = parts2[1] ?? 0;
                        const hours = (eh * 60 + em - (sh * 60 + sm)) / 60;
                        return hours > 0 ? `${hours}h` : '';
                      })()}
                    </span>
                  </div>
                ) : (
                  <span className="text-sm text-secondary-400">Day off</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Blocked Dates */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Blocked Dates ({blocked.length})</CardTitle>
            <p className="mt-1 text-sm text-secondary-500">
              Holidays, training days, and other unavailable dates
            </p>
          </div>
          {canCreate && (
            <Button variant="outline" onClick={() => setShowBlockedForm((v) => !v)}>
              {showBlockedForm ? 'Cancel' : '+ Block Date'}
            </Button>
          )}
        </CardHeader>

        {showBlockedForm && (
          <CardContent className="border-b-2 border-secondary-100">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-secondary-700">Date</label>
                <input
                  type="date"
                  value={blockedDate}
                  onChange={(e) => setBlockedDate(e.target.value)}
                  className="rounded-lg border-2 border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-sm font-medium text-secondary-700">
                  Reason (optional)
                </label>
                <input
                  type="text"
                  value={blockedReason}
                  onChange={(e) => setBlockedReason(e.target.value)}
                  placeholder="Holiday, training, etc."
                  className="w-full rounded-lg border-2 border-secondary-200 bg-white px-3 py-2 text-sm text-secondary-900 placeholder:text-secondary-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <Button
                onClick={() => void handleAddBlockedDate()}
                isLoading={isAddingBlocked}
                loadingText="Adding..."
              >
                Add
              </Button>
            </div>
          </CardContent>
        )}

        <CardContent className="p-0">
          {blocked.length === 0 ? (
            <p className="p-6 text-sm text-secondary-400">No blocked dates.</p>
          ) : (
            <div className="divide-y divide-secondary-100">
              {blocked.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between px-6 py-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="warning" size="sm">
                      Blocked
                    </Badge>
                    <span className="text-sm text-secondary-700">
                      {slot.specificDate
                        ? new Date(slot.specificDate + 'T00:00:00').toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })
                        : slot.dayOfWeek !== null
                          ? DAY_NAMES[slot.dayOfWeek]
                          : '—'}
                    </span>
                    {slot.reason && (
                      <span className="text-sm text-secondary-400">— {slot.reason}</span>
                    )}
                  </div>
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="xs"
                      disabled={deletingId === slot.id}
                      onClick={() => void handleDeleteSlot(slot.id)}
                    >
                      {deletingId === slot.id ? 'Removing...' : 'Remove'}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/providers/${id}`}>Back to Profile</Link>
        </Button>
      </div>
    </div>
  );
}
