'use client';

import Link from 'next/link';
import { useState, useEffect, useRef, useCallback } from 'react';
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
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useToast } from '@/stores/ui-store';
import { providersService, Provider, ProviderSuggestion } from '@/lib/services';
import { getErrorMessage, PaginatedResponse } from '@/lib/api';
import { useReferenceLabels, useDebounce, useModulePermissions } from '@/hooks';
import { getWorstLicenseStatus } from '@/lib/license-expiry';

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
  const { resolve: resolveSpecialization, items: specOptions } =
    useReferenceLabels('specialization');
  const { items: languageOptions } = useReferenceLabels('language');
  // TC-7.2: Gate action buttons by granular module permissions
  const { canCreate } = useModulePermissions('provider_portal');

  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const { addToast } = useToast();

  // Suggestions state
  const [suggestions, setSuggestions] = useState<ProviderSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Two debounce timers:
  //   250 ms → suggestions dropdown (fast, feels responsive)
  //   400 ms → list fetch (slightly slower, avoids hammering on every keystroke)
  const debouncedSuggestQuery = useDebounce(search, 250);
  const debouncedListQuery = useDebounce(search, 400);

  const [providers, setProviders] = useState<Provider[]>([]);
  // isInitialLoad: true until the first fetch resolves — gates the full skeleton.
  // isRefetching: true on subsequent filter/page changes — keeps stale cards visible.
  // hasLoadedOnce ref lets the effect read the "first load" signal without becoming a dep.
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isRefetching, setIsRefetching] = useState(false);
  const hasLoadedOnce = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginatedResponse<Provider>['meta'] | null>(null);

  // ── List fetch (debounced 400 ms) ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    const fetchProviders = async () => {
      try {
        if (hasLoadedOnce.current) setIsRefetching(true);
        const response = await providersService.list({
          page,
          limit: 12,
          search: debouncedListQuery || undefined,
          specialization: specialtyFilter !== 'all' ? specialtyFilter : undefined,
          language: languageFilter !== 'all' ? languageFilter : undefined,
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
          hasLoadedOnce.current = true;
          setIsInitialLoad(false);
          setIsRefetching(false);
        }
      }
    };
    void fetchProviders();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedListQuery, specialtyFilter, languageFilter]);

  // ── Suggestions fetch (debounced 250 ms) ──────────────────────────────────
  useEffect(() => {
    if (debouncedSuggestQuery.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();

    setIsLoadingSuggestions(true);
    providersService
      .suggest(debouncedSuggestQuery.trim(), controller.signal)
      .then((res) => {
        if (!cancelled) {
          setSuggestions(res.data);
          setShowSuggestions(true);
          setActiveSuggestion(-1);
        }
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingSuggestions(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [debouncedSuggestQuery]);

  // ── Close suggestions on outside click ────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // ── Keyboard navigation ────────────────────────────────────────────────────
  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!showSuggestions || suggestions.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestion((i) => Math.min(i + 1, suggestions.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestion((i) => Math.max(i - 1, -1));
      } else if (e.key === 'Enter' && activeSuggestion >= 0) {
        e.preventDefault();
        const s = suggestions[activeSuggestion];
        if (!s) return;
        setSearch(`${s.firstName} ${s.lastName}`);
        setShowSuggestions(false);
        setPage(1);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    },
    [showSuggestions, suggestions, activeSuggestion],
  );

  const handleSuggestionClick = useCallback((s: ProviderSuggestion) => {
    setSearch(`${s.firstName} ${s.lastName}`);
    setShowSuggestions(false);
    setPage(1);
  }, []);

  const handleExport = () => {
    addToast({
      type: 'info',
      title: 'Coming soon',
      message: 'Provider export is not yet available. This feature is planned for a future sprint.',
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

  if (isInitialLoad) {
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
          {canCreate && (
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
          )}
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
            {/* Search with autocomplete */}
            <div className="relative flex-1" ref={searchContainerRef}>
              <Input
                placeholder="Search by name, email or license…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                onKeyDown={handleSearchKeyDown}
                icon={
                  isLoadingSuggestions ? (
                    <svg
                      className="h-5 w-5 animate-spin text-secondary-400"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  )
                }
                // Clear button
                {...(search
                  ? {
                      suffix: (
                        <button
                          type="button"
                          onClick={() => {
                            setSearch('');
                            setSuggestions([]);
                            setShowSuggestions(false);
                            setPage(1);
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded-full text-secondary-400 hover:text-secondary-600"
                          aria-label="Clear search"
                        >
                          <svg
                            className="h-4 w-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      ),
                    }
                  : {})}
              />

              {/* Suggestions dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border-2 border-secondary-200 bg-ivory shadow-xl shadow-secondary-200/30">
                  {suggestions.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onMouseDown={(e) => e.preventDefault()} // prevent blur before click
                      onClick={() => handleSuggestionClick(s)}
                      className={cn(
                        'flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150',
                        i === activeSuggestion
                          ? 'bg-primary-50 text-primary-900'
                          : 'hover:bg-secondary-50',
                        i > 0 && 'border-t border-secondary-100',
                      )}
                    >
                      {/* Avatar */}
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-700">
                        {s.firstName.charAt(0)}
                        {s.lastName.charAt(0)}
                      </div>
                      {/* Name + meta */}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ranger">
                          {s.firstName} {s.lastName}
                        </p>
                        <p className="truncate text-xs text-secondary-500">
                          {s.licenseNumber ?? s.email}
                          {(s.specializations ?? []).length > 0 && (
                            <> · {resolveSpecialization(s.specializations?.[0] ?? '')}</>
                          )}
                        </p>
                      </div>
                      {/* Arrow hint */}
                      <svg
                        className="h-4 w-4 flex-shrink-0 text-secondary-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                  ))}
                  <div className="border-t border-secondary-100 px-4 py-2">
                    <p className="text-xs text-secondary-400">
                      ↑↓ navigate · Enter to select · Esc to close
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Select
                value={specialtyFilter}
                onValueChange={(v) => {
                  setSpecialtyFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="Specialty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specialties</SelectItem>
                  {specOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={languageFilter}
                onValueChange={(v) => {
                  setLanguageFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-[160px]">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  {languageOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {/* Availability filter is not yet wired to the backend — disabled until supported */}
              <Select value={availabilityFilter} onValueChange={setAvailabilityFilter} disabled>
                <SelectTrigger className="w-full cursor-not-allowed opacity-50 sm:w-[160px]">
                  <SelectValue placeholder="Availability (coming soon)" />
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
      <div
        className={cn(
          'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
          isRefetching && 'opacity-60 transition-opacity',
        )}
      >
        {providers.map((provider) => {
          const isActive = provider.isActive;
          return (
            <Card key={provider.id} hover className="overflow-hidden">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar
                    name={`${provider.firstName} ${provider.lastName}`}
                    size="xl"
                    status={isActive ? 'online' : 'offline'}
                  />
                  <h3 className="mt-4 line-clamp-2 w-full break-words font-semibold text-secondary-900">
                    {provider.firstName} {provider.lastName}
                  </h3>
                  <p className="w-full truncate text-sm text-secondary-500">
                    {provider.licenseNumber ?? 'No license'}
                  </p>
                  <p className="mt-1 line-clamp-2 w-full text-sm font-medium text-primary-600">
                    {(provider.specializations ?? []).map(resolveSpecialization).join(', ') ||
                      'No specializations'}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <Badge variant={isActive ? 'success' : 'secondary'} size="sm" dot>
                      {isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    {(() => {
                      const licStatus =
                        provider.providerStatus === 'full_time'
                          ? getWorstLicenseStatus(provider.licenses ?? [])
                          : null;
                      if (licStatus === 'expired') {
                        return (
                          <Badge variant="danger" size="sm">
                            <ShieldAlert size={12} className="mr-1" />
                            License Expired
                          </Badge>
                        );
                      }
                      if (licStatus === 'critical') {
                        return (
                          <Badge variant="warning" size="sm">
                            <AlertTriangle size={12} className="mr-1" />
                            License Expiring
                          </Badge>
                        );
                      }
                      if (licStatus === 'warning') {
                        return (
                          <Badge variant="info" size="sm">
                            <AlertTriangle size={12} className="mr-1" />
                            License Expiring
                          </Badge>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  <p
                    className="mt-2 w-full truncate text-xs text-secondary-500"
                    title={provider.email}
                  >
                    {provider.email}
                  </p>

                  <div className="mt-4 flex w-full gap-2">
                    <Button variant="outline" size="sm" fullWidth asChild>
                      <Link href={`/dashboard/providers/${provider.id}`}>View Profile</Link>
                    </Button>
                    {/* Schedule disabled — sprint 3 */}
                    <Button
                      size="sm"
                      fullWidth
                      disabled
                      title="Scheduling from the provider list is coming in Sprint 3"
                    >
                      Schedule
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
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
