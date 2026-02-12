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

const unassignedCases = [
  {
    id: 'CASE-051',
    employee: 'John D.',
    account: 'Acme Corporation',
    type: 'Individual Counseling',
    preferredTime: 'Evenings',
    preferredDays: ['Mon', 'Wed', 'Fri'],
    location: 'Virtual',
    priority: 'normal',
    waitingSince: 'Jan 27, 2025',
  },
  {
    id: 'CASE-052',
    employee: 'Sarah M.',
    account: 'Globex Industries',
    type: 'Couples Counseling',
    preferredTime: 'Afternoons',
    preferredDays: ['Tue', 'Thu'],
    location: 'In-Person (Downtown)',
    priority: 'high',
    waitingSince: 'Jan 26, 2025',
  },
  {
    id: 'CASE-053',
    employee: 'Mike R.',
    account: 'Initech',
    type: 'Crisis Support',
    preferredTime: 'ASAP',
    preferredDays: ['Any'],
    location: 'Virtual',
    priority: 'urgent',
    waitingSince: 'Jan 29, 2025',
  },
];

const availableProviders = [
  {
    id: 'PROV-001',
    name: 'Dr. Sarah Smith',
    specialty: 'Anxiety, Depression',
    availability: [
      { day: 'Mon', slots: ['9:00 AM', '10:00 AM', '2:00 PM'] },
      { day: 'Wed', slots: ['11:00 AM', '3:00 PM', '4:00 PM'] },
      { day: 'Fri', slots: ['9:00 AM', '10:00 AM'] },
    ],
    currentLoad: 18,
    maxLoad: 25,
    location: 'Virtual',
  },
  {
    id: 'PROV-002',
    name: 'Dr. Mike Johnson',
    specialty: 'Workplace Stress, Burnout',
    availability: [
      { day: 'Tue', slots: ['1:00 PM', '2:00 PM', '3:00 PM'] },
      { day: 'Thu', slots: ['10:00 AM', '11:00 AM', '4:00 PM'] },
    ],
    currentLoad: 22,
    maxLoad: 25,
    location: 'Downtown Office',
  },
  {
    id: 'PROV-003',
    name: 'Emily Williams, LCSW',
    specialty: 'Family Therapy, Couples',
    availability: [
      { day: 'Mon', slots: ['3:00 PM', '4:00 PM', '5:00 PM'] },
      { day: 'Tue', slots: ['5:00 PM', '6:00 PM'] },
      { day: 'Thu', slots: ['3:00 PM', '4:00 PM', '5:00 PM'] },
    ],
    currentLoad: 15,
    maxLoad: 20,
    location: 'Virtual + Downtown',
  },
];

const priorityConfig = {
  normal: { label: 'Normal', variant: 'secondary' as const },
  high: { label: 'High', variant: 'warning' as const },
  urgent: { label: 'Urgent', variant: 'danger' as const },
};

export default function SchedulingAssignPage() {
  const [selectedCase, setSelectedCase] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{ day: string; time: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAssign = async () => {
    if (!selectedCase || !selectedProvider || !selectedSlot) return;
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
    setSelectedCase(null);
    setSelectedProvider(null);
    setSelectedSlot(null);
  };

  const selectedCaseData = unassignedCases.find(c => c.id === selectedCase);
  const selectedProviderData = availableProviders.find(p => p.id === selectedProvider);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assign Cases"
        description="Match unassigned cases with available providers"
        breadcrumbs={[
          { label: 'Scheduling', href: '/dashboard/scheduling' },
          { label: 'Assign' },
        ]}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Unassigned Cases</p>
          <p className="text-2xl font-bold text-warning-600">{unassignedCases.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Urgent</p>
          <p className="text-2xl font-bold text-danger-600">{unassignedCases.filter(c => c.priority === 'urgent').length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Available Providers</p>
          <p className="text-2xl font-bold text-success-600">{availableProviders.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Open Slots</p>
          <p className="text-2xl font-bold text-primary-600">
            {availableProviders.reduce((acc, p) => acc + p.availability.reduce((a, d) => a + d.slots.length, 0), 0)}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Unassigned Cases */}
        <Card>
          <CardHeader>
            <CardTitle>1. Select Case</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {unassignedCases.map(caseItem => {
                const priority = priorityConfig[caseItem.priority as keyof typeof priorityConfig];
                return (
                  <button
                    key={caseItem.id}
                    onClick={() => {
                      setSelectedCase(caseItem.id);
                      setSelectedProvider(null);
                      setSelectedSlot(null);
                    }}
                    className={cn(
                      'w-full p-4 text-left transition-all duration-200',
                      selectedCase === caseItem.id
                        ? 'bg-primary-50 border-l-4 border-l-primary-500'
                        : 'hover:bg-secondary-50'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-secondary-500">{caseItem.id}</span>
                      <Badge variant={priority.variant}>{priority.label}</Badge>
                    </div>
                    <p className="font-medium text-secondary-900">{caseItem.employee}</p>
                    <p className="text-sm text-secondary-500">{caseItem.type}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      <Badge variant="secondary" size="sm">{caseItem.preferredTime}</Badge>
                      <Badge variant="secondary" size="sm">{caseItem.location}</Badge>
                    </div>
                    <p className="text-xs text-secondary-400 mt-2">Waiting since {caseItem.waitingSince}</p>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Provider Selection */}
        <Card>
          <CardHeader>
            <CardTitle>2. Select Provider</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!selectedCase ? (
              <div className="p-6 text-center text-secondary-500">
                Select a case first
              </div>
            ) : (
              <div className="divide-y divide-secondary-100">
                {availableProviders.map(provider => {
                  const loadPercentage = (provider.currentLoad / provider.maxLoad) * 100;
                  return (
                    <button
                      key={provider.id}
                      onClick={() => {
                        setSelectedProvider(provider.id);
                        setSelectedSlot(null);
                      }}
                      className={cn(
                        'w-full p-4 text-left transition-all duration-200',
                        selectedProvider === provider.id
                          ? 'bg-primary-50 border-l-4 border-l-primary-500'
                          : 'hover:bg-secondary-50'
                      )}
                    >
                      <p className="font-medium text-secondary-900">{provider.name}</p>
                      <p className="text-sm text-secondary-500">{provider.specialty}</p>
                      <p className="text-xs text-secondary-400 mt-1">{provider.location}</p>
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-secondary-500 mb-1">
                          <span>Case Load</span>
                          <span>{provider.currentLoad}/{provider.maxLoad}</span>
                        </div>
                        <div className="h-1.5 bg-secondary-100 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              loadPercentage >= 90 ? 'bg-danger-500' : loadPercentage >= 70 ? 'bg-warning-500' : 'bg-success-500'
                            )}
                            style={{ width: `${loadPercentage}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Time Slot Selection */}
        <Card>
          <CardHeader>
            <CardTitle>3. Select Time</CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedProvider ? (
              <div className="text-center text-secondary-500 py-6">
                Select a provider first
              </div>
            ) : (
              <div className="space-y-4">
                {selectedProviderData?.availability.map(day => (
                  <div key={day.day}>
                    <p className="text-sm font-medium text-secondary-700 mb-2">{day.day}</p>
                    <div className="flex flex-wrap gap-2">
                      {day.slots.map(time => (
                        <button
                          key={`${day.day}-${time}`}
                          onClick={() => setSelectedSlot({ day: day.day, time })}
                          className={cn(
                            'px-3 py-2 text-sm rounded-xl border-2 transition-all duration-200',
                            selectedSlot?.day === day.day && selectedSlot?.time === time
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-secondary-200 text-secondary-700 hover:border-primary-200'
                          )}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Assignment Summary */}
      {selectedCase && selectedProvider && selectedSlot && (
        <Card className="bg-success-50 border-success-200">
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-secondary-900">Ready to Assign</p>
                <p className="text-sm text-secondary-600">
                  {selectedCaseData?.employee} ({selectedCaseData?.id}) → {selectedProviderData?.name} on {selectedSlot.day} at {selectedSlot.time}
                </p>
              </div>
              <Button onClick={handleAssign} disabled={isSubmitting}>
                {isSubmitting ? 'Assigning...' : 'Confirm Assignment'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <div className="flex justify-start">
        <Button variant="outline" asChild>
          <Link href="/dashboard/scheduling">Back to Scheduling</Link>
        </Button>
      </div>
    </div>
  );
}
