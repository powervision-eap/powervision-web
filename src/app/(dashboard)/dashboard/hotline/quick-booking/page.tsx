'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  ReferenceSelect,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { hotlineService, providersService, type Provider } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useReferenceLabels, useModulePermissions } from '@/hooks';
import { useAuthStore } from '@/stores/auth-store';

const timeSlots = [
  '9:00 AM',
  '9:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '4:00 PM',
  '4:30 PM',
  '5:00 PM',
];

export default function QuickBookingPage() {
  const { resolve: resolveSpecialization } = useReferenceLabels('specialization');
  // TC-7.2: Route guard — hotline_portal:create required
  const { canCreate } = useModulePermissions('hotline_portal');
  const { user } = useAuthStore();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoadingProviders, setIsLoadingProviders] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [sessionMode, setSessionMode] = useState('online');
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { addToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    const fetchProviders = async () => {
      try {
        setIsLoadingProviders(true);
        const response = await providersService.getActive({ page: 1, limit: 50 });
        if (!cancelled) {
          setProviders(response.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoadingProviders(false);
        }
      }
    };
    void fetchProviders();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (!canCreate) router.replace('/dashboard/hotline');
  }, [user, canCreate, router]);

  const handleBook = async () => {
    if (!selectedProvider || !selectedTime || !selectedDate || !sessionMode) return;

    setIsBooking(true);
    setError(null);

    try {
      await hotlineService.bookSession('current', {
        providerId: selectedProvider,
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
        mode: sessionMode,
      });
      addToast({
        type: 'success',
        title: 'Session booked',
        message: `Session scheduled on ${selectedDate} at ${selectedTime}.`,
      });
      router.push('/dashboard/hotline');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsBooking(false);
    }
  };

  if (!user || !canCreate) return null;

  if (isLoadingProviders) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quick Booking"
        description="Schedule a session for the caller"
        breadcrumbs={[{ label: 'Hotline', href: '/dashboard/hotline' }, { label: 'Quick Booking' }]}
      />

      {/* Caller Info */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 font-bold text-primary-600">
                --
              </div>
              <div>
                <p className="font-medium text-secondary-900">Select employee from search</p>
                <p className="text-sm text-secondary-500">
                  Use Employee Search to find and link a caller
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Provider Selection */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Select Provider</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {providers.length === 0 ? (
              <div className="p-6 text-center text-secondary-500">
                <p>No providers available</p>
              </div>
            ) : (
              <div className="divide-y divide-secondary-100">
                {providers.map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => setSelectedProvider(provider.id)}
                    className={cn(
                      'w-full p-4 text-left transition-all duration-200',
                      selectedProvider === provider.id
                        ? 'border-l-4 border-l-primary-500 bg-primary-50'
                        : 'hover:bg-secondary-50',
                    )}
                  >
                    <p className="font-medium text-secondary-900">
                      {provider.firstName} {provider.lastName}
                    </p>
                    {(provider.specializations ?? []).length > 0 && (
                      <p className="text-sm text-secondary-500">
                        {resolveSpecialization(provider.specializations?.[0] ?? '')}
                      </p>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <Badge variant={provider.isActive ? 'success' : 'secondary'} size="sm">
                        {provider.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <span className="text-xs text-secondary-400">
                        {(provider.specializations ?? []).join(', ') || 'General'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Date & Time Selection */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Select Date & Time</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Date Picker */}
            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-secondary-700">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              />
            </div>

            {/* Time Slots */}
            <div>
              <label className="mb-3 block text-sm font-medium text-secondary-700">
                Available Times
              </label>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {timeSlots.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={cn(
                      'rounded-xl border-2 px-3 py-2 text-sm transition-all duration-200',
                      selectedTime === time
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-secondary-200 text-secondary-700 hover:border-secondary-300',
                    )}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            {/* Modality */}
            <div className="mt-6">
              <ReferenceSelect
                category="modality"
                label="Modality"
                value={sessionMode}
                onValueChange={setSessionMode}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Booking Summary */}
      {selectedProvider && selectedTime && selectedDate && (
        <Card className="border-success-200 bg-success-50">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-success-900 font-medium">Booking Summary</p>
                <p className="text-success-700">
                  {selectedDate} at {selectedTime}
                </p>
              </div>
              <Badge variant="success">Ready to Book</Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" asChild>
          <Link href="/dashboard/hotline">Cancel</Link>
        </Button>
        <Button
          onClick={handleBook}
          disabled={!selectedProvider || !selectedTime || !selectedDate || isBooking}
        >
          {isBooking ? 'Booking...' : 'Confirm Booking'}
        </Button>
      </div>
    </div>
  );
}
