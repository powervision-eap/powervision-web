'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
} from '@/components/ui';
import { cn } from '@/lib/cn';

const timeSlots = [
  '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
  '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
  '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM',
  '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
];

export default function NewAppointmentPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Schedule Appointment"
        description="Book a new session for a case"
        breadcrumbs={[
          { label: 'Scheduling', href: '/dashboard/scheduling' },
          { label: 'New Appointment' },
        ]}
      />

      <form onSubmit={handleSubmit}>
        {/* Case Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Case Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Case ID" placeholder="Search by case ID" hint="Enter case ID to auto-fill details" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Or Select Case</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select an active case</option>
                  <option value="case-1">CASE-001 - John Doe (Counseling)</option>
                  <option value="case-2">CASE-002 - Jane Smith (Family Therapy)</option>
                  <option value="case-3">CASE-003 - Mike Johnson (Career)</option>
                  <option value="case-4">CASE-004 - Sarah Williams (Anxiety)</option>
                </select>
              </div>
            </div>
            <div className="mt-4 p-4 bg-secondary-50 rounded-xl">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-secondary-500">Employee</p>
                  <p className="font-medium text-secondary-900">John Doe</p>
                </div>
                <div>
                  <p className="text-secondary-500">Account</p>
                  <p className="font-medium text-secondary-900">Acme Corp</p>
                </div>
                <div>
                  <p className="text-secondary-500">Case Type</p>
                  <p className="font-medium text-secondary-900">Counseling</p>
                </div>
                <div>
                  <p className="text-secondary-500">Sessions Used</p>
                  <p className="font-medium text-secondary-900">2 of 6</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Provider Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Provider</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Select Provider</label>
              <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                <option value="">Choose a provider</option>
                <option value="dr-smith">Dr. Sarah Smith - Counseling (Available)</option>
                <option value="dr-johnson">Dr. Michael Johnson - Substance Abuse (Available)</option>
                <option value="dr-williams">Dr. Emily Williams - Family Therapy (Busy)</option>
                <option value="dr-brown">Dr. Robert Brown - Trauma (Available)</option>
              </select>
              <p className="mt-2 text-sm text-secondary-500">Showing providers matching case specialty</p>
            </div>
          </CardContent>
        </Card>

        {/* Date & Time */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Date & Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input label="Date" type="date" required />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Duration</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select duration</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes (Standard)</option>
                  <option value="90">90 minutes</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-3">Available Time Slots</label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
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
          </CardContent>
        </Card>

        {/* Session Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select session type</option>
                  <option value="video">Video Call</option>
                  <option value="phone">Phone Call</option>
                  <option value="in-person">In-Person</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Session Category</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select category</option>
                  <option value="initial">Initial Assessment</option>
                  <option value="followup">Follow-up Session</option>
                  <option value="crisis">Crisis Intervention</option>
                  <option value="closing">Case Closing</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Session Notes / Preparation</label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                rows={3}
                placeholder="Any notes for the session..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Send confirmation email to employee</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Send notification to provider</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Add to my calendar</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group px-2 py-1 rounded-lg hover:bg-secondary-50 transition-all duration-200">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500" />
                <span className="text-sm text-secondary-700 group-hover:text-secondary-900">Send reminder 24 hours before</span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/scheduling">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Scheduling...' : 'Schedule Appointment'}
          </Button>
        </div>
      </form>
    </div>
  );
}
