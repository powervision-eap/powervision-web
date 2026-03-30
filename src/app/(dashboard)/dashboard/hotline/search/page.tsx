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
  NativeSelectField,
} from '@/components/ui';
import { hotlineService, type EmployeeLookupResult } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useModulePermissions } from '@/hooks/usePermission';

export default function HotlineSearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [queryError, setQueryError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchResults, setSearchResults] = useState<EmployeeLookupResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [account, setAccount] = useState('');
  // accountError: scaffolding for a future flow where account selection is required;
  // currently Account is optional so this state is never set by validation.
  const [accountError, setAccountError] = useState<string | null>(null);
  // "Employee Search" is intentional — hotline searches for employees, not cases
  const { formRef, onValidationError } = useFormValidation();
  const { canCreate } = useModulePermissions('hotline_portal');
  const { canCreate: canCreateCase } = useModulePermissions('session_log');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setQueryError('Please enter a search term.');
      onValidationError();
      return;
    }

    setQueryError(null);
    setIsSearching(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await hotlineService.lookupEmployee({ search: searchQuery });
      setSearchResults(response.data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Search"
        description="Search for employees to assist with their inquiry"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Employee Search' },
        ]}
        actions={
          canCreate ? (
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/hotline/quick-register">Quick Register</Link>
            </Button>
          ) : undefined
        }
      />

      {/* Search Form */}
      <Card>
        <CardContent>
          <form ref={formRef} noValidate onSubmit={handleSearch}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="md:col-span-2">
                <Input
                  label="Search by Name, Email, or Employee ID"
                  placeholder="Enter search term..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (e.target.value.trim()) setQueryError(null);
                  }}
                  error={queryError ?? undefined}
                />
              </div>
              <NativeSelectField
                label="Account"
                value={account}
                onChange={(e) => {
                  setAccount(e.target.value);
                  if (accountError) setAccountError(null);
                }}
                error={accountError ?? undefined}
              >
                <option value="">All Accounts</option>
              </NativeSelectField>
              <div className="flex items-end">
                <Button
                  type="submit"
                  className="w-full"
                  isLoading={isSearching}
                  loadingText="Searching..."
                >
                  <svg
                    className="mr-2 h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  Search
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-700">{error}</p>
        </div>
      )}

      {/* Search Results */}
      {hasSearched && searchResults.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {searchResults.map((employee) => (
                <div
                  key={employee.id}
                  className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 font-bold text-primary-600">
                        {employee.firstName[0]}
                        {employee.lastName[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-secondary-900">
                            {employee.firstName} {employee.lastName}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-secondary-500">{employee.email}</p>
                        <div className="mt-2 flex items-center gap-4 text-sm text-secondary-600">
                          <span>{employee.accountName}</span>
                          <span className="font-mono">{employee.employeeNumber}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      {canCreate && (
                        <Button size="sm" asChild>
                          <Link href={`/dashboard/hotline/call-log?employee=${employee.id}`}>
                            Log Call
                          </Link>
                        </Button>
                      )}
                      {canCreateCase && (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/cases/new?employee=${employee.id}`}>
                            Create Case
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Results */}
      {hasSearched && searchResults.length === 0 && !error && (
        <Card>
          <CardContent className="py-12 text-center">
            <svg
              className="mx-auto mb-4 h-12 w-12 text-secondary-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="mb-4 text-secondary-500">
              No employees found matching your search criteria
            </p>
            {canCreate && (
              <Button variant="outline" asChild>
                <Link href="/dashboard/hotline/quick-register">Quick Register New Employee</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
