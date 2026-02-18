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
  Input,
} from '@/components/ui';

const serviceOrder = {
  id: 'SO-001',
  account: 'Acme Corporation',
  service: 'Manager Training',
  quantity: 4,
  status: 'pending',
  requestedAt: 'Jan 28, 2024',
  requestedBy: 'Jane Smith (HR)',
  preferredDate: 'Feb 15, 2024',
  priority: 'normal',
  notes:
    'Quarterly manager wellness training for department heads. Topics should include stress management, work-life balance, and recognizing signs of employee burnout.',
  contact: {
    name: 'Jane Smith',
    email: 'jane.smith@acme.com',
    phone: '(555) 123-4567',
  },
};

export default function ProcessServiceOrderPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Process Service Order"
        description={`Processing ${serviceOrder.id}`}
        breadcrumbs={[
          { label: 'Service Orders', href: '/dashboard/service-orders' },
          { label: serviceOrder.id },
          { label: 'Process' },
        ]}
      />

      {/* Order Summary */}
      <Card className="bg-secondary-50">
        <CardContent>
          <div className="flex items-start justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="font-mono font-medium text-secondary-900">{serviceOrder.id}</span>
                <Badge variant="warning">Pending</Badge>
              </div>
              <p className="font-medium text-secondary-900">{serviceOrder.service}</p>
              <p className="text-sm text-secondary-500">{serviceOrder.account}</p>
              <p className="mt-2 text-sm text-secondary-600">{serviceOrder.notes}</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-secondary-500">Quantity: {serviceOrder.quantity} sessions</p>
              <p className="text-secondary-500">Preferred: {serviceOrder.preferredDate}</p>
              <p className="text-secondary-500">Priority: {serviceOrder.priority}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        {/* Assignment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Assign To
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="">Select staff member</option>
                  <option value="sarah">Dr. Sarah Smith - Training Specialist</option>
                  <option value="mike">Mike Johnson - Training Coordinator</option>
                  <option value="emily">Emily Williams - Senior Trainer</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Department
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="training">Training & Development</option>
                  <option value="clinical">Clinical Services</option>
                  <option value="operations">Operations</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scheduling */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Scheduling</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Scheduled Date" type="date" />
              <Input label="Scheduled Time" type="time" />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Location Type
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="virtual">Virtual / Online</option>
                  <option value="onsite">Onsite at Client</option>
                  <option value="office">Our Office</option>
                </select>
              </div>
              <Input label="Location Details" placeholder="Meeting room, address, or video link" />
            </div>
          </CardContent>
        </Card>

        {/* Estimated Cost */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Cost Estimation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input label="Rate per Session ($)" type="number" defaultValue="500" />
              <Input label="Sessions" type="number" value={serviceOrder.quantity} readOnly />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Total Estimated
                </label>
                <p className="mt-1 text-2xl font-bold text-secondary-900">$2,000.00</p>
              </div>
            </div>
            <div className="mt-4">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-4 w-4 rounded text-primary-600" />
                <span className="text-sm text-secondary-700">
                  Included in contract (no additional charge)
                </span>
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Processing Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              rows={3}
              placeholder="Add any notes about this service order..."
            />
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            className="border-danger-200 text-danger-600 hover:bg-danger-50"
          >
            Reject Order
          </Button>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link href="/dashboard/service-orders">Cancel</Link>
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Processing...' : 'Approve & Schedule'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
