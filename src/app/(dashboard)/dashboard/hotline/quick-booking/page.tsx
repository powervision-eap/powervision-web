'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const availableProviders = [
  {
    id: 'prov-1',
    name: 'Dr. Sarah Smith',
    specialty: 'Counseling',
    nextAvailable: 'Today',
    slots: ['2:00 PM', '3:00 PM', '4:00 PM'],
  },
  {
    id: 'prov-2',
    name: 'Dr. Michael Johnson',
    specialty: 'Substance Abuse',
    nextAvailable: 'Tomorrow',
    slots: ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM'],
  },
  {
    id: 'prov-3',
    name: 'Dr. Emily Williams',
    specialty: 'Family Therapy',
    nextAvailable: 'Jan 31',
    slots: ['10:00 AM', '11:00 AM'],
  },
];

const timeSlots = [
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
  '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM',
];

export default function QuickBookingPage() {
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [isBooking, setIsBooking] = useState(false);

  const handleBook = async () => {
    setIsBooking(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsBooking(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quick Booking"
        description="Schedule a session for the caller"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Quick Booking' },
        ]}
      />

      {/* Caller Info */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                JD
              </div>
              <div>
                <p className="font-medium text-secondary-900">John Doe</p>
                <p className="text-sm text-secondary-500">Acme Corporation • Case: CASE-001</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-secondary-500">Sessions Available</p>
              <p className="text-lg font-bold text-secondary-900">9 of 12</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Provider Selection */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Select Provider</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {availableProviders.map(provider => (
                <button
                  key={provider.id}
                  onClick={() => setSelectedProvider(provider.id)}
                  className={cn(
                    'w-full p-4 text-left transition-all duration-200',
                    selectedProvider === provider.id
                      ? 'bg-primary-50 border-l-4 border-l-primary-500'
                      : 'hover:bg-secondary-50'
                  )}
                >
                  <p className="font-medium text-secondary-900">{provider.name}</p>
                  <p className="text-sm text-secondary-500">{provider.specialty}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="success" size="sm">Next: {provider.nextAvailable}</Badge>
                    <span className="text-xs text-secondary-400">{provider.slots.length} slots</span>
                  </div>
                </button>
              ))}
            </div>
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
              <label className="block text-sm font-medium text-secondary-700 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              />
            </div>

            {/* Time Slots */}
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-3">Available Times</label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {timeSlots.map(time => {
                  const isAvailable = selectedProvider
                    ? availableProviders.find(p => p.id === selectedProvider)?.slots.includes(time)
                    : true;
                  return (
                    <button
                      key={time}
                      onClick={() => isAvailable && setSelectedTime(time)}
                      disabled={!isAvailable}
                      className={cn(
                        'px-3 py-2 text-sm rounded-xl border-2 transition-all duration-200',
                        !isAvailable && 'opacity-40 cursor-not-allowed',
                        selectedTime === time
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-secondary-200 text-secondary-700 hover:border-secondary-300'
                      )}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Session Type */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Session Type</label>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl border-2 border-secondary-200 hover:border-primary-200 transition-all duration-200">
                  <input type="radio" name="sessionType" value="video" defaultChecked className="text-primary-600" />
                  <span className="text-sm text-secondary-700">Video Call</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl border-2 border-secondary-200 hover:border-primary-200 transition-all duration-200">
                  <input type="radio" name="sessionType" value="phone" className="text-primary-600" />
                  <span className="text-sm text-secondary-700">Phone Call</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer px-4 py-2 rounded-xl border-2 border-secondary-200 hover:border-primary-200 transition-all duration-200">
                  <input type="radio" name="sessionType" value="in-person" className="text-primary-600" />
                  <span className="text-sm text-secondary-700">In-Person</span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Booking Summary */}
      {selectedProvider && selectedTime && selectedDate && (
        <Card className="bg-success-50 border-success-200">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-success-900">Booking Summary</p>
                <p className="text-success-700">
                  {availableProviders.find(p => p.id === selectedProvider)?.name} • {selectedDate} at {selectedTime}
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
