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

const serviceOrder = {
  id: 'SO-001',
  account: 'Acme Corporation',
  service: 'Manager Training',
  quantity: 4,
  notes: 'Quarterly manager wellness training for department heads',
};

const availableTrainers = [
  { id: 'trainer-1', name: 'Dr. Sarah Smith', specialty: 'Stress Management', availability: 'available' },
  { id: 'trainer-2', name: 'Mike Johnson', specialty: 'Leadership Wellness', availability: 'available' },
  { id: 'trainer-3', name: 'Emily Williams', specialty: 'Work-Life Balance', availability: 'busy' },
];

const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];

export default function ServiceOrderSchedulerPage() {
  const [selectedTrainer, setSelectedTrainer] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [sessions, setSessions] = useState<Array<{ date: string; time: string }>>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addSession = () => {
    if (selectedDate && selectedTime) {
      setSessions([...sessions, { date: selectedDate, time: selectedTime }]);
      setSelectedTime(null);
    }
  };

  const removeSession = (index: number) => {
    setSessions(sessions.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedule Service"
        description={`Scheduling ${serviceOrder.id} - ${serviceOrder.service}`}
        breadcrumbs={[
          { label: 'Service Orders', href: '/dashboard/service-orders' },
          { label: serviceOrder.id },
          { label: 'Schedule' },
        ]}
      />

      {/* Order Info */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-medium text-secondary-900">{serviceOrder.id}</span>
                <Badge variant="info">{serviceOrder.service}</Badge>
              </div>
              <p className="text-sm text-secondary-500 mt-1">{serviceOrder.account}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-secondary-500">Sessions Required</p>
              <p className="text-2xl font-bold text-secondary-900">{serviceOrder.quantity}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trainer Selection */}
        <Card>
          <CardHeader>
            <CardTitle>1. Select Trainer</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {availableTrainers.map(trainer => (
                <button
                  key={trainer.id}
                  onClick={() => setSelectedTrainer(trainer.id)}
                  disabled={trainer.availability === 'busy'}
                  className={cn(
                    'w-full p-4 text-left transition-all duration-200',
                    trainer.availability === 'busy' && 'opacity-50 cursor-not-allowed',
                    selectedTrainer === trainer.id
                      ? 'bg-primary-50 border-l-4 border-l-primary-500'
                      : 'hover:bg-secondary-50'
                  )}
                >
                  <p className="font-medium text-secondary-900">{trainer.name}</p>
                  <p className="text-sm text-secondary-500">{trainer.specialty}</p>
                  <Badge
                    variant={trainer.availability === 'available' ? 'success' : 'secondary'}
                    size="sm"
                    className="mt-2"
                  >
                    {trainer.availability}
                  </Badge>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Date/Time Selection */}
        <Card>
          <CardHeader>
            <CardTitle>2. Select Date & Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Time</label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map(time => (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={cn(
                      'px-3 py-2 text-sm rounded-xl border-2 transition-all duration-200',
                      selectedTime === time
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-secondary-200 text-secondary-700 hover:border-secondary-300'
                    )}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
            <Button
              onClick={addSession}
              disabled={!selectedDate || !selectedTime || sessions.length >= serviceOrder.quantity}
              className="w-full mt-4"
              variant="outline"
            >
              Add Session
            </Button>
          </CardContent>
        </Card>

        {/* Scheduled Sessions */}
        <Card>
          <CardHeader>
            <CardTitle>3. Scheduled Sessions ({sessions.length}/{serviceOrder.quantity})</CardTitle>
          </CardHeader>
          <CardContent>
            {sessions.length === 0 ? (
              <p className="text-secondary-500 text-center py-4">No sessions scheduled yet</p>
            ) : (
              <div className="space-y-2">
                {sessions.map((session, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-secondary-50 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-secondary-900">Session {index + 1}</p>
                      <p className="text-sm text-secondary-500">{session.date} at {session.time}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeSession(index)}
                      className="text-danger-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {sessions.length === serviceOrder.quantity && (
              <div className="mt-4 p-3 bg-success-50 rounded-xl">
                <p className="text-sm text-success-700 font-medium">All sessions scheduled!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardContent className="flex items-center justify-between">
          <div>
            <p className="font-medium text-secondary-900">
              {sessions.length} of {serviceOrder.quantity} sessions scheduled
            </p>
            <p className="text-sm text-secondary-500">
              {selectedTrainer
                ? `Trainer: ${availableTrainers.find(t => t.id === selectedTrainer)?.name}`
                : 'No trainer selected'}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/dashboard/service-orders">Cancel</Link>
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!selectedTrainer || sessions.length < serviceOrder.quantity || isSubmitting}
            >
              {isSubmitting ? 'Confirming...' : 'Confirm Schedule'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
