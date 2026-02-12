'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Card,
  CardContent,
  Button,
  Badge,
  Avatar,
  CardLink,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';

// Mock data
const stats = [
  {
    label: 'Total Providers',
    value: 156,
    change: '+8',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
    ),
    color: 'primary',
  },
  {
    label: 'Available Now',
    value: 42,
    change: '+5',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'success',
  },
  {
    label: 'Scheduled Today',
    value: 28,
    change: '+3',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    color: 'info',
  },
  {
    label: 'Avg Rating',
    value: '4.8',
    change: '+0.2',
    changeType: 'positive' as const,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
      </svg>
    ),
    color: 'warning',
  },
];

const providers = [
  { id: 'PRV-001', name: 'Dr. Emily Chen', specialty: 'Licensed Counselor', credentials: 'PhD, LPC', availability: 'available', rating: 4.9, sessions: 248, location: 'New York, NY' },
  { id: 'PRV-002', name: 'Dr. James Wilson', specialty: 'Crisis Intervention', credentials: 'PsyD, LCSW', availability: 'busy', rating: 4.8, sessions: 312, location: 'Los Angeles, CA' },
  { id: 'PRV-003', name: 'Lisa Thompson', specialty: 'Legal Consultation', credentials: 'JD', availability: 'available', rating: 4.7, sessions: 156, location: 'Chicago, IL' },
  { id: 'PRV-004', name: 'Mark Davis', specialty: 'Financial Wellness', credentials: 'CFP', availability: 'available', rating: 4.9, sessions: 189, location: 'Houston, TX' },
  { id: 'PRV-005', name: 'Dr. Sarah Lee', specialty: 'Stress Management', credentials: 'PhD, LPC', availability: 'offline', rating: 4.6, sessions: 203, location: 'Phoenix, AZ' },
  { id: 'PRV-006', name: 'Dr. Michael Brown', specialty: 'Work-Life Balance', credentials: 'PsyD', availability: 'available', rating: 4.8, sessions: 275, location: 'Philadelphia, PA' },
  { id: 'PRV-007', name: 'Jennifer Adams', specialty: 'Career Coaching', credentials: 'MBA, ACC', availability: 'busy', rating: 4.7, sessions: 134, location: 'San Antonio, TX' },
  { id: 'PRV-008', name: 'Dr. Robert Martinez', specialty: 'Substance Abuse', credentials: 'MD, FASAM', availability: 'available', rating: 4.9, sessions: 421, location: 'San Diego, CA' },
];

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: { bg: 'bg-primary-50', text: 'text-primary-600', icon: 'bg-primary-100 text-primary-600' },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: { bg: 'bg-success-50', text: 'text-success-600', icon: 'bg-success-100 text-success-600' },
  warning: { bg: 'bg-warning-50', text: 'text-warning-600', icon: 'bg-warning-100 text-warning-600' },
};

const availabilityStyles: Record<string, { badge: 'success' | 'warning' | 'danger' | 'secondary'; label: string }> = {
  available: { badge: 'success', label: 'Available' },
  busy: { badge: 'warning', label: 'In Session' },
  offline: { badge: 'secondary', label: 'Offline' },
};

export default function ProvidersPage() {
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const { addToast } = useToast();

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Provider data is being exported to CSV.',
    });
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-secondary-900">Providers</h1>
          <p className="mt-1 text-secondary-500">Provider and counselor directory</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </Button>
          <Button size="md" asChild>
            <Link href="/dashboard/providers/new">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Provider
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/providers" padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 group-hover:text-secondary-700 transition-colors">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">{stat.value}</p>
                  <p className={cn(
                    'mt-1 text-sm font-semibold',
                    stat.changeType === 'positive' ? 'text-success-600' : 'text-danger-600'
                  )}>
                    {stat.change}
                  </p>
                </div>
                <div className={cn('p-3 rounded-xl transition-transform duration-200 group-hover:scale-110', colors?.icon)}>
                  {stat.icon}
                </div>
              </div>
            </CardLink>
          );
        })}
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search providers..."
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                }
              />
            </div>
            <div className="flex gap-3">
              <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Specialty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  <SelectItem value="counseling">Counseling</SelectItem>
                  <SelectItem value="crisis">Crisis Intervention</SelectItem>
                  <SelectItem value="legal">Legal</SelectItem>
                  <SelectItem value="financial">Financial</SelectItem>
                  <SelectItem value="career">Career Coaching</SelectItem>
                </SelectContent>
              </Select>
              <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Availability</SelectItem>
                  <SelectItem value="available">Available Now</SelectItem>
                  <SelectItem value="busy">In Session</SelectItem>
                  <SelectItem value="offline">Offline</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Provider Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {providers.map((provider) => {
          const availability = availabilityStyles[provider.availability] ?? availabilityStyles.offline;
          return (
            <Card key={provider.id} hover className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar name={provider.name} size="xl" status={provider.availability === 'available' ? 'online' : provider.availability === 'busy' ? 'busy' : 'offline'} />
                  <h3 className="mt-4 font-semibold text-secondary-900">{provider.name}</h3>
                  <p className="text-sm text-secondary-500">{provider.credentials}</p>
                  <p className="text-sm text-primary-600 font-medium mt-1">{provider.specialty}</p>

                  <Badge variant={availability?.badge ?? 'secondary'} size="sm" className="mt-3" dot>
                    {availability?.label ?? 'Unknown'}
                  </Badge>

                  <div className="flex items-center gap-1 mt-4">
                    <svg className="w-4 h-4 text-warning-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="font-semibold text-secondary-900">{provider.rating}</span>
                    <span className="text-secondary-400 text-sm">({provider.sessions} sessions)</span>
                  </div>

                  <p className="text-xs text-secondary-500 mt-2">{provider.location}</p>

                  <div className="flex gap-2 mt-4 w-full">
                    <Button variant="outline" size="sm" fullWidth asChild>
                      <Link href={`/dashboard/providers/${provider.id}`}>View Profile</Link>
                    </Button>
                    <Button size="sm" fullWidth disabled={provider.availability !== 'available'} asChild={provider.availability === 'available'}>
                      {provider.availability === 'available' ? (
                        <Link href={`/dashboard/scheduling/new?provider=${provider.id}`}>Schedule</Link>
                      ) : (
                        'Schedule'
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
