'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const timeSlots = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

const schedule = {
  'Mon-10:00': { employee: 'John Doe', type: 'Counseling', status: 'confirmed' },
  'Mon-14:00': { employee: 'Jane Smith', type: 'Follow-up', status: 'confirmed' },
  'Tue-9:00': { employee: 'Bob Wilson', type: 'Initial', status: 'pending' },
  'Tue-11:00': { employee: 'Alice Brown', type: 'Counseling', status: 'confirmed' },
  'Wed-10:00': { employee: 'John Doe', type: 'Counseling', status: 'confirmed' },
  'Wed-15:00': { employee: 'Mary Johnson', type: 'Follow-up', status: 'confirmed' },
  'Thu-9:00': { employee: 'Tom Davis', type: 'Initial', status: 'confirmed' },
  'Thu-14:00': { employee: 'Jane Smith', type: 'Counseling', status: 'confirmed' },
  'Thu-16:00': { employee: 'Bob Wilson', type: 'Follow-up', status: 'pending' },
  'Fri-10:00': { employee: 'Alice Brown', type: 'Counseling', status: 'confirmed' },
};

const statusConfig = {
  confirmed: { color: 'bg-success-100 border-success-300 text-success-800' },
  pending: { color: 'bg-warning-100 border-warning-300 text-warning-800' },
  cancelled: { color: 'bg-danger-100 border-danger-300 text-danger-800' },
};

export default function ProviderSchedulePage() {
  const [currentWeek, setCurrentWeek] = useState('Jan 27 - Jan 31, 2024');
  const { addToast } = useToast();

  const handleBlockTime = () => {
    addToast({
      type: 'info',
      title: 'Block time',
      message: 'Time blocking dialog would open here.',
    });
  };

  const handleSyncCalendar = () => {
    addToast({
      type: 'success',
      title: 'Calendar synced',
      message: 'Your calendar has been synchronized.',
    });
  };

  const handlePreviousWeek = () => {
    setCurrentWeek('Jan 20 - Jan 24, 2024');
    addToast({
      type: 'info',
      title: 'Week changed',
      message: 'Showing previous week.',
    });
  };

  const handleNextWeek = () => {
    setCurrentWeek('Feb 3 - Feb 7, 2024');
    addToast({
      type: 'info',
      title: 'Week changed',
      message: 'Showing next week.',
    });
  };

  const handleSlotClick = (day: string, time: string, hasAppointment: boolean) => {
    if (hasAppointment) {
      addToast({
        type: 'info',
        title: 'View appointment',
        message: `Opening details for ${day} at ${time}...`,
      });
    } else {
      addToast({
        type: 'info',
        title: 'Book slot',
        message: `Booking dialog for ${day} at ${time} would open here.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Schedule"
        description="View and manage your appointments"
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: 'Schedule' },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={handleBlockTime}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Block Time
            </Button>
            <Button size="sm" onClick={handleSyncCalendar}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Sync Calendar
            </Button>
          </div>
        }
      />

      {/* Week Navigation */}
      <Card>
        <CardContent className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={handlePreviousWeek}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous Week
          </Button>
          <p className="font-medium text-secondary-900">{currentWeek}</p>
          <Button variant="ghost" size="sm" onClick={handleNextWeek}>
            Next Week
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">This Week</p>
          <p className="text-2xl font-bold text-secondary-900">10 sessions</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Confirmed</p>
          <p className="text-2xl font-bold text-success-600">8</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending</p>
          <p className="text-2xl font-bold text-warning-600">2</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Available Slots</p>
          <p className="text-2xl font-bold text-primary-600">35</p>
        </Card>
      </div>

      {/* Calendar Grid */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="w-20 px-4 py-3 text-left text-xs font-medium text-secondary-500 uppercase">Time</th>
                {weekDays.map(day => (
                  <th key={day} className="px-4 py-3 text-center text-xs font-medium text-secondary-500 uppercase">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map(time => (
                <tr key={time} className="border-b border-secondary-100">
                  <td className="px-4 py-2 text-sm font-medium text-secondary-600">{time}</td>
                  {weekDays.map(day => {
                    const slot = schedule[`${day}-${time}` as keyof typeof schedule];
                    return (
                      <td key={`${day}-${time}`} className="px-2 py-2">
                        {slot ? (
                          <button
                            onClick={() => handleSlotClick(day, time, true)}
                            className={cn(
                              'w-full p-2 rounded-xl border-2 text-left text-xs transition-all duration-200 hover:shadow-md',
                              statusConfig[slot.status as keyof typeof statusConfig].color
                            )}
                          >
                            <p className="font-medium truncate">{slot.employee}</p>
                            <p className="text-xs opacity-75">{slot.type}</p>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSlotClick(day, time, false)}
                            className="w-full p-2 rounded-xl border-2 border-dashed border-secondary-200 text-secondary-400 text-xs hover:border-primary-300 hover:text-primary-500 transition-all duration-200"
                          >
                            Available
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-success-100 border-2 border-success-300" />
          <span className="text-secondary-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-warning-100 border-2 border-warning-300" />
          <span className="text-secondary-600">Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-danger-100 border-2 border-danger-300" />
          <span className="text-secondary-600">Cancelled</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-dashed border-secondary-200" />
          <span className="text-secondary-600">Available</span>
        </div>
      </div>
    </div>
  );
}
