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
  Avatar,
} from '@/components/ui';

const searchResults = {
  cases: [
    { id: 'CASE-045', title: 'John D. - Anxiety', status: 'In Progress', account: 'Acme Corporation' },
    { id: 'CASE-044', title: 'Sarah M. - Workplace Stress', status: 'Open', account: 'Globex Industries' },
  ],
  employees: [
    { id: 'EMP-123', name: 'John Doe', email: 'john.doe@acme.com', account: 'Acme Corporation' },
    { id: 'EMP-124', name: 'Jane Smith', email: 'jane.smith@acme.com', account: 'Acme Corporation' },
  ],
  providers: [
    { id: 'PROV-001', name: 'Dr. Sarah Smith', specialty: 'Anxiety, Depression', status: 'Available' },
  ],
  accounts: [
    { id: 'ACC-001', name: 'Acme Corporation', employees: 2500, status: 'Active' },
  ],
};

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setHasSearched(true);
    }
  };

  const totalResults =
    searchResults.cases.length +
    searchResults.employees.length +
    searchResults.providers.length +
    searchResults.accounts.length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search"
        description="Search across cases, employees, providers, and accounts"
        breadcrumbs={[
          { label: 'Search' },
        ]}
      />

      {/* Search Input */}
      <Card>
        <CardContent>
          <form onSubmit={handleSearch}>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <svg
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-secondary-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, ID, email, or keyword..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 text-lg"
                  autoFocus
                />
              </div>
              <Button type="submit" size="lg">
                Search
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {hasSearched && (
        <>
          {/* Filters */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              {[
                { key: 'all', label: 'All', count: totalResults },
                { key: 'cases', label: 'Cases', count: searchResults.cases.length },
                { key: 'employees', label: 'Employees', count: searchResults.employees.length },
                { key: 'providers', label: 'Providers', count: searchResults.providers.length },
                { key: 'accounts', label: 'Accounts', count: searchResults.accounts.length },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    filter === f.key
                      ? 'bg-primary-600 text-white'
                      : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
                  }`}
                >
                  {f.label} ({f.count})
                </button>
              ))}
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {/* Cases */}
            {(filter === 'all' || filter === 'cases') && searchResults.cases.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Cases ({searchResults.cases.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-secondary-100">
                    {searchResults.cases.map(item => (
                      <Link
                        key={item.id}
                        href={`/dashboard/cases/${item.id}`}
                        className="flex items-center justify-between p-4 hover:bg-secondary-50 transition-all duration-200"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm text-secondary-500">{item.id}</span>
                            <Badge variant="default">{item.status}</Badge>
                          </div>
                          <p className="font-medium text-secondary-900">{item.title}</p>
                          <p className="text-sm text-secondary-500">{item.account}</p>
                        </div>
                        <svg className="w-5 h-5 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Employees */}
            {(filter === 'all' || filter === 'employees') && searchResults.employees.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Employees ({searchResults.employees.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-secondary-100">
                    {searchResults.employees.map(item => (
                      <Link
                        key={item.id}
                        href={`/dashboard/employees/${item.id}`}
                        className="flex items-center justify-between p-4 hover:bg-secondary-50 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar name={item.name} size="md" />
                          <div>
                            <p className="font-medium text-secondary-900">{item.name}</p>
                            <p className="text-sm text-secondary-500">{item.email}</p>
                            <p className="text-xs text-secondary-400">{item.account}</p>
                          </div>
                        </div>
                        <svg className="w-5 h-5 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Providers */}
            {(filter === 'all' || filter === 'providers') && searchResults.providers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Providers ({searchResults.providers.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-secondary-100">
                    {searchResults.providers.map(item => (
                      <Link
                        key={item.id}
                        href={`/dashboard/providers/${item.id}`}
                        className="flex items-center justify-between p-4 hover:bg-secondary-50 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar name={item.name} size="md" />
                          <div>
                            <p className="font-medium text-secondary-900">{item.name}</p>
                            <p className="text-sm text-secondary-500">{item.specialty}</p>
                          </div>
                        </div>
                        <Badge variant="success">{item.status}</Badge>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Accounts */}
            {(filter === 'all' || filter === 'accounts') && searchResults.accounts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Accounts ({searchResults.accounts.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-secondary-100">
                    {searchResults.accounts.map(item => (
                      <Link
                        key={item.id}
                        href={`/dashboard/accounts/${item.id}`}
                        className="flex items-center justify-between p-4 hover:bg-secondary-50 transition-all duration-200"
                      >
                        <div>
                          <p className="font-medium text-secondary-900">{item.name}</p>
                          <p className="text-sm text-secondary-500">{item.employees.toLocaleString()} employees</p>
                        </div>
                        <Badge variant="success">{item.status}</Badge>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}

      {!hasSearched && (
        <div className="text-center py-12 text-secondary-500">
          <svg className="w-16 h-16 mx-auto mb-4 text-secondary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-lg">Enter a search term to find cases, employees, providers, or accounts</p>
        </div>
      )}
    </div>
  );
}
