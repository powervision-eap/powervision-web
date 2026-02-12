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
import { useToast } from '@/stores/ui-store';

// Mock account data
const accountData = {
  id: 'ACC-001',
  name: 'Acme Corporation',
  dba: null,
  industry: 'Technology',
  website: 'https://acme.com',
  taxId: '12-3456789',
  status: 'active',
  createdAt: 'Jan 1, 2023',
  address: {
    street: '123 Business Ave, Suite 100',
    city: 'New York',
    state: 'NY',
    zip: '10001',
    country: 'United States',
  },
  primaryContact: {
    name: 'Jane Smith',
    title: 'HR Director',
    email: 'jane.smith@acme.com',
    phone: '(555) 123-4567',
  },
  contract: {
    type: 'Per Employee Per Month (PEPM)',
    plan: 'Enhanced - 12 Sessions',
    startDate: 'Jan 1, 2024',
    endDate: 'Dec 31, 2024',
    eligibleEmployees: 500,
    monthlyRate: 5000,
    paymentTerms: 'Net 30',
    invoiceFrequency: 'Monthly',
  },
  services: [
    { name: 'Counseling Services', included: true },
    { name: '24/7 Crisis Hotline', included: true },
    { name: 'Legal Consultations', included: true },
    { name: 'Financial Consultations', included: true },
    { name: 'Work-Life Resources', included: true },
    { name: 'Manager Training', included: false },
    { name: 'Employee Webinars', included: true },
    { name: 'Utilization Reporting', included: true },
  ],
  billing: {
    contact: 'Accounts Payable',
    email: 'ap@acme.com',
  },
  stats: {
    totalEmployees: 487,
    activeCases: 12,
    sessionsThisMonth: 34,
    utilizationRate: '6.8%',
  },
  recentCases: [
    { id: 'CASE-001', employee: 'John Doe', type: 'Counseling', status: 'active', createdAt: 'Jan 15, 2024' },
    { id: 'CASE-002', employee: 'Mary Johnson', type: 'Financial', status: 'active', createdAt: 'Jan 12, 2024' },
    { id: 'CASE-003', employee: 'Bob Wilson', type: 'Legal', status: 'closed', createdAt: 'Jan 8, 2024' },
  ],
};

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  suspended: { label: 'Suspended', variant: 'danger' as const },
  expired: { label: 'Expired', variant: 'secondary' as const },
};

const caseStatusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  closed: { label: 'Closed', variant: 'secondary' as const },
};

type TabType = 'overview' | 'employees' | 'cases' | 'billing' | 'reports';

export default function AccountDetailPage() {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const { addToast } = useToast();

  const handleEditAccount = () => {
    addToast({
      type: 'info',
      title: 'Edit mode',
      message: 'Opening account editor...',
    });
  };

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Employee list is being exported to CSV.',
    });
  };

  const status = statusConfig[accountData.status as keyof typeof statusConfig];

  const tabs: { id: TabType; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'employees', label: 'Employees' },
    { id: 'cases', label: 'Cases' },
    { id: 'billing', label: 'Billing' },
    { id: 'reports', label: 'Reports' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={accountData.name}
        description={`${accountData.industry} - ${accountData.stats.totalEmployees} employees`}
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: accountData.name },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline" size="sm" onClick={handleEditAccount}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Edit Account
            </Button>
            <Button size="sm" asChild>
              <Link href="/dashboard/employees/new">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Employee
              </Link>
            </Button>
          </div>
        }
      />

      {/* Status & Stats Bar */}
      <div className="flex flex-wrap items-center gap-4">
        <Badge variant={status.variant}>{status.label}</Badge>
        <span className="text-sm text-secondary-500">Contract: {accountData.contract.startDate} - {accountData.contract.endDate}</span>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Employees</p>
          <p className="text-2xl font-bold text-secondary-900">{accountData.stats.totalEmployees}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Cases</p>
          <p className="text-2xl font-bold text-primary-600">{accountData.stats.activeCases}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Sessions This Month</p>
          <p className="text-2xl font-bold text-secondary-900">{accountData.stats.sessionsThisMonth}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Utilization Rate</p>
          <p className="text-2xl font-bold text-success-600">{accountData.stats.utilizationRate}</p>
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
          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Company Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Company Name</p>
                  <p className="font-medium text-secondary-900">{accountData.name}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Industry</p>
                  <p className="text-secondary-900">{accountData.industry}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Website</p>
                  <a href={accountData.website} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                    {accountData.website}
                  </a>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Tax ID</p>
                  <p className="text-secondary-900">{accountData.taxId}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Primary Contact */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Primary Contact (HR)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Name</p>
                  <p className="font-medium text-secondary-900">{accountData.primaryContact.name}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Title</p>
                  <p className="text-secondary-900">{accountData.primaryContact.title}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{accountData.primaryContact.email}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Phone</p>
                  <p className="text-secondary-900">{accountData.primaryContact.phone}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-secondary-900">
                <p>{accountData.address.street}</p>
                <p>{accountData.address.city}, {accountData.address.state} {accountData.address.zip}</p>
                <p>{accountData.address.country}</p>
              </div>
            </CardContent>
          </Card>

          {/* Contract Details */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Contract Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-secondary-500">Contract Type</p>
                  <p className="font-medium text-secondary-900">{accountData.contract.type}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">EAP Plan</p>
                  <p className="font-medium text-secondary-900">{accountData.contract.plan}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Eligible Employees</p>
                  <p className="font-medium text-secondary-900">{accountData.contract.eligibleEmployees}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Monthly Rate</p>
                  <p className="font-medium text-secondary-900">${accountData.contract.monthlyRate.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Payment Terms</p>
                  <p className="font-medium text-secondary-900">{accountData.contract.paymentTerms}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Invoice Frequency</p>
                  <p className="font-medium text-secondary-900">{accountData.contract.invoiceFrequency}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Included Services */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Included Services</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {accountData.services.map(service => (
                  <div key={service.name} className="flex items-center gap-2">
                    {service.included ? (
                      <svg className="w-4 h-4 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4 text-secondary-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                    <span className={cn('text-sm', service.included ? 'text-secondary-700' : 'text-secondary-400')}>
                      {service.name}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Cases */}
          <Card className="lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Cases</CardTitle>
              <TextLink href={`/dashboard/cases?account=${accountData.id}`} variant="arrow">View all</TextLink>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-secondary-100">
                {accountData.recentCases.map(caseItem => {
                  const caseStatus = caseStatusConfig[caseItem.status as keyof typeof caseStatusConfig];
                  return (
                    <div key={caseItem.id} className="px-6 py-4 hover:bg-secondary-50/50 transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div>
                            <TextLink href={`/dashboard/cases/${caseItem.id}`} className="font-medium">
                              {caseItem.id}
                            </TextLink>
                            <p className="text-sm text-secondary-500">{caseItem.employee} - {caseItem.type}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={caseStatus.variant}>{caseStatus.label}</Badge>
                          <p className="text-xs text-secondary-400 mt-1">{caseItem.createdAt}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'employees' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Employees ({accountData.stats.totalEmployees})</CardTitle>
            <div className="flex gap-3">
              <Button variant="outline" size="sm" onClick={handleExport}>Export</Button>
              <Button size="sm" asChild>
                <Link href="/dashboard/employees/new">Add Employee</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-500 text-center py-8">
              Employee list would be displayed here with search and filtering capabilities.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'cases' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">All Cases</CardTitle>
            <Button size="sm" asChild>
              <Link href="/dashboard/cases/new">Create Case</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-500 text-center py-8">
              Full case history would be displayed here with filtering by status, type, and date range.
            </p>
          </CardContent>
        </Card>
      )}

      {activeTab === 'billing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Billing Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-secondary-500">Contact</p>
                  <p className="font-medium text-secondary-900">{accountData.billing.contact}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-500">Email</p>
                  <p className="text-secondary-900">{accountData.billing.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-secondary-500 text-center py-8">
                Invoice history would be displayed here.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'reports' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Utilization Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-secondary-500 text-center py-8">
              Utilization reports and analytics would be displayed here.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
