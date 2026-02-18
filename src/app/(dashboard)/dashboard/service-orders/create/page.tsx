'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Input,
} from '@/components/ui';

const serviceTypes = [
  {
    id: 'training',
    name: 'Manager Training',
    description: 'Wellness training sessions for managers and supervisors',
    unit: 'session',
  },
  {
    id: 'webinar',
    name: 'Employee Webinar',
    description: 'Educational webinars on various wellness topics',
    unit: 'webinar',
  },
  {
    id: 'onsite',
    name: 'Onsite Support',
    description: 'On-location counseling or crisis support',
    unit: 'day',
  },
  {
    id: 'report',
    name: 'Custom Report',
    description: 'Customized utilization or analytics report',
    unit: 'report',
  },
  {
    id: 'assessment',
    name: 'Organizational Assessment',
    description: 'Workplace wellness assessment and recommendations',
    unit: 'assessment',
  },
  {
    id: 'orientation',
    name: 'EAP Orientation',
    description: 'New employee EAP orientation sessions',
    unit: 'session',
  },
];

export default function CreateServiceOrderPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedService, setSelectedService] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSubmitting(false);
  };

  const selectedServiceInfo = serviceTypes.find((s) => s.id === selectedService);

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Create Service Order"
        description="Request a special service for an account"
        breadcrumbs={[
          { label: 'Service Orders', href: '/dashboard/service-orders' },
          { label: 'Create' },
        ]}
      />

      <form onSubmit={handleSubmit}>
        {/* Account Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <label className="mb-2 block text-sm font-medium text-secondary-700">
                Select Account <span className="text-danger-500">*</span>
              </label>
              <select
                className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                required
              >
                <option value="">Choose an account</option>
                <option value="acme">Acme Corporation</option>
                <option value="globex">Globex Industries</option>
                <option value="initech">Initech</option>
                <option value="umbrella">Umbrella Corp</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Service Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Service Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {serviceTypes.map((service) => (
                <label
                  key={service.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-all duration-200 ${
                    selectedService === service.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-secondary-200 hover:border-primary-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="serviceType"
                    value={service.id}
                    checked={selectedService === service.id}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="mt-1"
                    required
                  />
                  <div>
                    <p className="font-medium text-secondary-900">{service.name}</p>
                    <p className="text-sm text-secondary-500">{service.description}</p>
                    <p className="mt-1 text-xs text-secondary-400">Billed per {service.unit}</p>
                  </div>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Service Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Service Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label={`Quantity (${selectedServiceInfo?.unit || 'units'})`}
                type="number"
                min="1"
                defaultValue="1"
                required
              />
              <Input label="Preferred Date" type="date" />
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Priority
                </label>
                <select className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="normal">Normal</option>
                  <option value="high">High - Expedited Processing</option>
                  <option value="urgent">Urgent - ASAP</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Description / Requirements
                </label>
                <textarea
                  className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
                  rows={4}
                  placeholder="Describe the service requirements, target audience, specific topics to cover, etc."
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Contact for This Order
                </label>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input placeholder="Contact name" />
                  <Input type="email" placeholder="Contact email" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/service-orders">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Service Order'}
          </Button>
        </div>
      </form>
    </div>
  );
}
