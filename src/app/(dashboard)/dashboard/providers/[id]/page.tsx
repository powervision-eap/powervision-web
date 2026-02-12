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
  TextLink,
} from '@/components/ui';
import { cn } from '@/lib/cn';

// Mock provider data
const providerData = {
  id: 'PROV-001',
  title: 'Dr.',
  firstName: 'Sarah',
  lastName: 'Smith',
  email: 'sarah.smith@provider.com',
  phone: '(555) 987-6543',
  status: 'active',
  availability: 'available',
  professional: {
    licenseNumber: 'LCSW-123456',
    licenseType: 'LCSW - Licensed Clinical Social Worker',
    licenseState: 'NY',
    licenseExpiration: 'Dec 31, 2025',
    npiNumber: '1234567890',
    yearsExperience: 12,
  },
  specialties: [
    'Individual Counseling',
    'Anxiety & Depression',
    'Trauma & PTSD',
    'Career Counseling',
  ],
  languages: ['English', 'Spanish'],
  location: {
    address: '456 Therapy Lane, Suite 200',
    city: 'New York',
    state: 'NY',
    zip: '10002',
  },
  sessionTypes: ['Video', 'Phone', 'In-Person'],
  rates: {
    hourlyRate: 150,
    paymentTerms: 'Net 30',
    taxId: '98-7654321',
  },
  stats: {
    activeCases: 8,
    completedSessions: 156,
    averageRating: 4.9,
    sessionsThisMonth: 24,
  },
  schedule: {
    monday: '9:00 AM - 5:00 PM',
    tuesday: '9:00 AM - 5:00 PM',
    wednesday: '9:00 AM - 5:00 PM',
    thursday: '9:00 AM - 7:00 PM',
    friday: '9:00 AM - 3:00 PM',
    saturday: 'Closed',
    sunday: 'Closed',
  },
  activeCases: [
    { id: 'CASE-001', employee: 'John Doe', account: 'Acme Corp', type: 'Counseling', sessionsCompleted: 3 },
    { id: 'CASE-005', employee: 'Alice Brown', account: 'Globex', type: 'Anxiety', sessionsCompleted: 5 },
    { id: 'CASE-012', employee: 'Tom Wilson', account: 'Initech', type: 'Trauma', sessionsCompleted: 2 },
  ],
  upcomingSessions: [
    { date: 'Jan 30, 2024', time: '10:00 AM', employee: 'John Doe', type: 'Video' },
    { date: 'Jan 30, 2024', time: '2:00 PM', employee: 'Alice Brown', type: 'Video' },
    { date: 'Jan 31, 2024', time: '11:00 AM', employee: 'Tom Wilson', type: 'Phone' },
    { date: 'Feb 1, 2024', time: '9:00 AM', employee: 'John Doe', type: 'Video' },
  ],
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  inactive: { label: 'Inactive', variant: 'secondary' as const },
  suspended: { label: 'Suspended', variant: 'danger' as const },
};

const availabilityConfig = {
  available: { label: 'Available', variant: 'success' as const },
  busy: { label: 'Busy', variant: 'warning' as const },
  unavailable: { label: 'Unavailable', variant: 'secondary' as const },
};

type TabType = 'overview' | 'schedule' | 'cases' | 'performance';

export default function ProviderDetailPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const status = statusConfig[providerData.status as keyof typeof statusConfig];
  const availability = availabilityConfig[providerData.availability as keyof typeof availabilityConfig];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'cases', label: 'Cases' },
    { id: 'performance', label: 'Performance' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${providerData.title} ${providerData.firstName} ${providerData.lastName}`}
        description={providerData.professional.licenseType}
        breadcrumbs={[
          { label: 'Providers', href: '/dashboard/providers' },
          { label: `${providerData.title} ${providerData.firstName} ${providerData.lastName}` },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Provider
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/scheduling/new">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Schedule Session
              </Link>
            </Button>
          </div>
        }
      />

      {/* Status Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={status.variant}>{status.label}</Badge>
        <Badge variant={availability.variant}>{availability.label}</Badge>
        <span className="text-sm text-secondary-500">ID: {providerData.id}</span>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-secondary-900">{providerData.stats.activeCases}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Sessions This Month</p>
          <p className="text-2xl font-bold text-primary-600">{providerData.stats.sessionsThisMonth}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Sessions</p>
          <p className="text-2xl font-bold text-secondary-900">{providerData.stats.completedSessions}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Rating</p>
          <p className="text-2xl font-bold text-success-600">{providerData.stats.averageRating}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b-2 border-secondary-100">
        <nav className="flex gap-6">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'pb-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-0.5',
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-secondary-500 hover:text-secondary-700'
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{providerData.email}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{providerData.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Office Address</p>
                  <div className="text-secondary-900">
                    <p>{providerData.location.address}</p>
                    <p>{providerData.location.city}, {providerData.location.state} {providerData.location.zip}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Professional Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Professional Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">License Number</p>
                  <p className="font-medium text-secondary-900">{providerData.professional.licenseNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">License Type</p>
                  <p className="text-secondary-900">{providerData.professional.licenseType}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">License State</p>
                  <p className="text-secondary-900">{providerData.professional.licenseState}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">License Expiration</p>
                  <p className="text-secondary-900">{providerData.professional.licenseExpiration}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">NPI Number</p>
                  <p className="text-secondary-900">{providerData.professional.npiNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Years of Experience</p>
                  <p className="text-secondary-900">{providerData.professional.yearsExperience} years</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Specialties & Languages */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Specialties & Languages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-secondary-500 mb-2">Specialties</p>
                  <div className="flex flex-wrap gap-2">
                    {providerData.specialties.map(specialty => (
                      <Badge key={specialty} variant="secondary">{specialty}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-secondary-500 mb-2">Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {providerData.languages.map(language => (
                      <Badge key={language} variant="info">{language}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-secondary-500 mb-2">Session Types</p>
                  <div className="flex flex-wrap gap-2">
                    {providerData.sessionTypes.map(type => (
                      <Badge key={type} variant="secondary">{type}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Rates & Billing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Rates & Billing</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Hourly Rate</p>
                  <p className="font-medium text-secondary-900">${providerData.rates.hourlyRate}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Payment Terms</p>
                  <p className="text-secondary-900">{providerData.rates.paymentTerms}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Tax ID</p>
                  <p className="text-secondary-900">{providerData.rates.taxId}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Active Cases */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Active Cases</CardTitle>
              <TextLink href={`/dashboard/cases?provider=${providerData.id}`} variant="arrow">View all</TextLink>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {providerData.activeCases.map(caseItem => (
                  <div key={caseItem.id} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <TextLink href={`/dashboard/cases/${caseItem.id}`} className="font-medium">
                          {caseItem.id}
                        </TextLink>
                        <p className="text-sm text-secondary-500">{caseItem.employee} - {caseItem.account}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary">{caseItem.type}</Badge>
                        <p className="text-xs text-secondary-400 mt-1">{caseItem.sessionsCompleted} sessions</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Working Hours */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Working Hours</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {Object.entries(providerData.schedule).map(([day, hours]) => (
                  <div key={day} className="flex justify-between py-2 border-b border-secondary-50 last:border-0">
                    <span className="font-medium text-secondary-900 capitalize">{day}</span>
                    <span className={cn('text-secondary-600', hours === 'Closed' && 'text-secondary-400')}>
                      {hours}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Sessions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Upcoming Sessions</CardTitle>
              <Button size="sm" asChild>
                <Link href="/dashboard/scheduling/new">Schedule New</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {providerData.upcomingSessions.map((session, index) => (
                  <div key={index} className="px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-secondary-900">{session.date} at {session.time}</p>
                        <p className="text-sm text-secondary-500">{session.employee}</p>
                      </div>
                      <Badge variant="info">{session.type}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Case History</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-500 text-center py-8">
              Full case history would be displayed here with filtering options.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-secondary-500">Client Satisfaction</span>
                    <span className="text-sm font-medium text-secondary-900">4.9/5.0</span>
                  </div>
                  <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                    <div className="h-full bg-success-500 rounded-full" style={{ width: '98%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-secondary-500">Session Completion Rate</span>
                    <span className="text-sm font-medium text-secondary-900">96%</span>
                  </div>
                  <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full" style={{ width: '96%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-secondary-500">On-Time Rate</span>
                    <span className="text-sm font-medium text-secondary-900">99%</span>
                  </div>
                  <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                    <div className="h-full bg-info-500 rounded-full" style={{ width: '99%' }} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Monthly Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-secondary-50 rounded-xl">
                  <p className="text-2xl font-bold text-secondary-900">{providerData.stats.sessionsThisMonth}</p>
                  <p className="text-sm text-secondary-500">Sessions</p>
                </div>
                <div className="text-center p-4 bg-secondary-50 rounded-xl">
                  <p className="text-2xl font-bold text-secondary-900">{providerData.stats.activeCases}</p>
                  <p className="text-sm text-secondary-500">Active Cases</p>
                </div>
                <div className="text-center p-4 bg-secondary-50 rounded-xl">
                  <p className="text-2xl font-bold text-success-600">0</p>
                  <p className="text-sm text-secondary-500">Cancellations</p>
                </div>
                <div className="text-center p-4 bg-secondary-50 rounded-xl">
                  <p className="text-2xl font-bold text-secondary-900">2</p>
                  <p className="text-sm text-secondary-500">New Cases</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
