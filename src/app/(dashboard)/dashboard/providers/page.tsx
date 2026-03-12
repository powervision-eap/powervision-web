'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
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
import { providersService, Provider } from '@/lib/services';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';

const colorStyles: Record<string, { bg: string; text: string; icon: string }> = {
  primary: {
    bg: 'bg-primary-50',
    text: 'text-primary-600',
    icon: 'bg-primary-100 text-primary-600',
  },
  info: { bg: 'bg-info-50', text: 'text-info-600', icon: 'bg-info-100 text-info-600' },
  success: {
    bg: 'bg-success-50',
    text: 'text-success-600',
    icon: 'bg-success-100 text-success-600',
  },
  warning: {
    bg: 'bg-warning-50',
    text: 'text-warning-600',
    icon: 'bg-warning-100 text-warning-600',
  },
};

const stats = [
  {
    label: 'Total Providers',
    valueKey: 'total' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
        />
      </svg>
    ),
    color: 'primary',
  },
  {
    label: 'Active Providers',
    valueKey: 'active' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    color: 'success',
  },
  {
    label: 'On Page',
    valueKey: 'onPage' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    color: 'info',
  },
  {
    label: 'Total Pages',
    valueKey: 'totalPages' as const,
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
        />
      </svg>
    ),
    color: 'warning',
  },
];

export default function ProvidersPage() {
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { addToast } = useToast();

  const [providers, setProviders] = useState<Provider[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Provider>['meta'] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchProviders = async () => {
      try {
        setIsLoading(true);
        const response = await providersService.list({
          page,
          limit: 12,
          search: search || undefined,
        });
        if (!cancelled) {
          setProviders(response.data.data);
          setMeta(response.data.meta);
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };
    void fetchProviders();
    return () => {
      cancelled = true;
    };
  }, [page, search]);

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Provider data is being exported to CSV.',
    });
  };

  const getStatValue = (key: string) => {
    if (!meta) return '-';
    switch (key) {
      case 'total':
        return meta.total;
      case 'active':
        return providers.filter((p) => p.isActive).length;
      case 'onPage':
        return providers.length;
      case 'totalPages':
        return meta.totalPages;
      default:
        return '-';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-secondary-100" />
          ))}
        </div>
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-danger-600">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Providers</h1>
          <p className="mt-1 text-secondary-500">Provider and counselor directory</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="md" onClick={handleExport}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Export
          </Button>
          <Button size="md" asChild>
            <Link href="/dashboard/providers/new">
              <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Provider
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const colors = colorStyles[stat.color] ?? colorStyles.primary;
          return (
            <CardLink key={stat.label} href="/dashboard/providers" padding="md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-500 transition-colors group-hover:text-secondary-700">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-secondary-900">
                    {getStatValue(stat.valueKey)}
                  </p>
                </div>
                <div
                  className={cn(
                    'rounded-xl p-3 transition-transform duration-200 group-hover:scale-110',
                    colors?.icon,
                  )}
                >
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
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Search providers..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                icon={
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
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
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {providers.map((provider) => {
          const isActive = provider.isActive;
          return (
            <Card key={provider.id} hover className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar
                    name={provider.licenseNumber ?? undefined}
                    size="xl"
                    status={isActive ? 'online' : 'offline'}
                  />
                  <h3 className="mt-4 font-semibold text-secondary-900">
                    {provider.licenseNumber}
                  </h3>
                  <p className="text-sm text-secondary-500">{provider.location ?? 'No location'}</p>
                  <p className="mt-1 text-sm font-medium text-primary-600">
                    {(provider.specializations ?? []).join(', ') || 'No specializations'}
                  </p>

                  <Badge
                    variant={isActive ? 'success' : 'secondary'}
                    size="sm"
                    className="mt-3"
                    dot
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </Badge>

                  <div className="mt-4 flex items-center gap-1">
                    <span className="text-sm text-secondary-500">Caseload:</span>
                    <span className="font-semibold text-secondary-900">
                      {provider.activeCaseload}
                    </span>
                    <span className="text-sm text-secondary-400">/ {provider.maxCaseload}</span>
                  </div>

                  <p className="mt-2 text-xs text-secondary-500">
                    Languages: {provider.languages.join(', ') || 'N/A'}
                  </p>

                  <div className="mt-4 flex w-full gap-2">
                    <Button variant="outline" size="sm" fullWidth asChild>
                      <Link href={`/dashboard/providers/${provider.id}`}>View Profile</Link>
                    </Button>
                    <Button size="sm" fullWidth disabled={!isActive} asChild={isActive}>
                      {isActive ? (
                        <Link href={`/dashboard/scheduling/new?provider=${provider.id}`}>
                          Schedule
                        </Link>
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

      {/* Pagination */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-secondary-500">
            Showing {providers.length} of {meta.total} providers
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasPrev}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasNext}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
