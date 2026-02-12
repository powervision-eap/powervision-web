'use client';

import { useState } from 'react';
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

const contracts = [
  {
    id: 'CON-001',
    type: 'Per Employee Per Month (PEPM)',
    plan: 'Enhanced - 12 Sessions',
    startDate: 'Jan 1, 2024',
    endDate: 'Dec 31, 2024',
    status: 'active',
    eligibleEmployees: 500,
    monthlyRate: 5000,
    totalValue: 60000,
  },
  {
    id: 'CON-002',
    type: 'Per Employee Per Month (PEPM)',
    plan: 'Standard - 6 Sessions',
    startDate: 'Jan 1, 2023',
    endDate: 'Dec 31, 2023',
    status: 'expired',
    eligibleEmployees: 450,
    monthlyRate: 4500,
    totalValue: 54000,
  },
];

const statusConfig = {
  active: { label: 'Active', variant: 'success' as const },
  pending: { label: 'Pending', variant: 'warning' as const },
  expired: { label: 'Expired', variant: 'secondary' as const },
};

export default function AccountContractsPage() {
  const [showNewContract, setShowNewContract] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contracts"
        description="Manage contracts for Acme Corporation"
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: 'Acme Corporation', href: '/dashboard/accounts/acc-1' },
          { label: 'Contracts' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowNewContract(!showNewContract)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Contract
          </Button>
        }
      />

      {showNewContract && (
        <Card>
          <CardHeader>
            <CardTitle>New Contract</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Contract Type</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select type</option>
                  <option value="pepm">Per Employee Per Month (PEPM)</option>
                  <option value="flat">Flat Rate Annual</option>
                  <option value="payperuse">Pay Per Use</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">EAP Plan</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select plan</option>
                  <option value="standard">Standard - 6 Sessions</option>
                  <option value="enhanced">Enhanced - 12 Sessions</option>
                  <option value="premium">Premium - Unlimited</option>
                </select>
              </div>
              <Input label="Start Date" type="date" />
              <Input label="End Date" type="date" />
              <Input label="Eligible Employees" type="number" placeholder="500" />
              <Input label="Monthly Rate ($)" type="number" placeholder="5000" />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setShowNewContract(false)}>Cancel</Button>
              <Button>Create Contract</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Contract History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {contracts.map(contract => {
              const status = statusConfig[contract.status as keyof typeof statusConfig];
              return (
                <div key={contract.id} className="p-6 hover:bg-secondary-50/50 transition-all duration-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-mono text-sm text-secondary-500">{contract.id}</span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <h3 className="font-medium text-secondary-900">{contract.plan}</h3>
                      <p className="text-sm text-secondary-500 mt-1">{contract.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-secondary-900">${contract.totalValue.toLocaleString()}</p>
                      <p className="text-sm text-secondary-500">${contract.monthlyRate.toLocaleString()}/month</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-secondary-100">
                    <div>
                      <p className="text-xs text-secondary-500">Period</p>
                      <p className="text-sm font-medium text-secondary-900">{contract.startDate} - {contract.endDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-secondary-500">Eligible Employees</p>
                      <p className="text-sm font-medium text-secondary-900">{contract.eligibleEmployees}</p>
                    </div>
                    <div className="text-right">
                      <Button variant="outline" size="sm">View Details</Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
