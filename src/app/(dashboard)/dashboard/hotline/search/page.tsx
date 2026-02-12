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

const searchResults = [
  {
    id: 'emp-1',
    employeeId: 'EMP-001234',
    name: 'John Doe',
    email: 'john.doe@acme.com',
    phone: '(555) 123-4567',
    account: 'Acme Corporation',
    department: 'Engineering',
    eligibility: 'eligible',
    sessionsUsed: 3,
    sessionsAvailable: 12,
    activeCases: 1,
  },
  {
    id: 'emp-2',
    employeeId: 'EMP-001235',
    name: 'John Davis',
    email: 'john.davis@globex.com',
    phone: '(555) 234-5678',
    account: 'Globex Industries',
    department: 'Sales',
    eligibility: 'eligible',
    sessionsUsed: 0,
    sessionsAvailable: 6,
    activeCases: 0,
  },
];

const eligibilityConfig = {
  eligible: { label: 'Eligible', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  ineligible: { label: 'Ineligible', variant: 'danger' as const },
};

export default function HotlineSearchPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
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
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/hotline/quick-register">Quick Register</Link>
          </Button>
        }
      />

      {/* Search Form */}
      <Card>
        <CardContent>
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <Input
                  label="Search by Name, Email, or Employee ID"
                  placeholder="Enter search term..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Account</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">All Accounts</option>
                  <option value="acme">Acme Corporation</option>
                  <option value="globex">Globex Industries</option>
                  <option value="initech">Initech</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button type="submit" className="w-full">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Search Results */}
      {hasSearched && (
        <Card>
          <CardHeader>
            <CardTitle>Search Results ({searchResults.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-secondary-100">
              {searchResults.map(employee => {
                const eligibility = eligibilityConfig[employee.eligibility as keyof typeof eligibilityConfig];
                return (
                  <div key={employee.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                          {employee.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-secondary-900">{employee.name}</span>
                            <Badge variant={eligibility.variant}>{eligibility.label}</Badge>
                            {employee.activeCases > 0 && (
                              <Badge variant="info">{employee.activeCases} active case(s)</Badge>
                            )}
                          </div>
                          <p className="text-sm text-secondary-500 mt-1">{employee.email} • {employee.phone}</p>
                          <div className="flex items-center gap-4 mt-2 text-sm text-secondary-600">
                            <span>{employee.account}</span>
                            <span>{employee.department}</span>
                            <span className="font-mono">{employee.employeeId}</span>
                          </div>
                          <div className="mt-2">
                            <span className="text-sm text-secondary-500">
                              Sessions: {employee.sessionsUsed} of {employee.sessionsAvailable} used
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button size="sm" asChild>
                          <Link href={`/dashboard/hotline/call-log?employee=${employee.id}`}>
                            Log Call
                          </Link>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/cases/new?employee=${employee.id}`}>
                            Create Case
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Results */}
      {hasSearched && searchResults.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <svg className="w-12 h-12 mx-auto text-secondary-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-secondary-500 mb-4">No employees found matching your search criteria</p>
            <Button variant="outline" asChild>
              <Link href="/dashboard/hotline/quick-register">Quick Register New Employee</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
