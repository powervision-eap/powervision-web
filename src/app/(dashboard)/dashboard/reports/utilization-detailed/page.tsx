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
} from '@/components/ui';

const detailedData = [
  {
    account: 'Acme Corporation',
    department: 'Engineering',
    eligible: 450,
    counseling: 68,
    managerConsult: 12,
    workLife: 8,
    crisis: 2,
    total: 90,
    rate: 20.0,
  },
  {
    account: 'Acme Corporation',
    department: 'Sales',
    eligible: 320,
    counseling: 42,
    managerConsult: 8,
    workLife: 5,
    crisis: 1,
    total: 56,
    rate: 17.5,
  },
  {
    account: 'Acme Corporation',
    department: 'HR',
    eligible: 80,
    counseling: 15,
    managerConsult: 6,
    workLife: 3,
    crisis: 0,
    total: 24,
    rate: 30.0,
  },
  {
    account: 'Globex Industries',
    department: 'Operations',
    eligible: 600,
    counseling: 78,
    managerConsult: 15,
    workLife: 10,
    crisis: 3,
    total: 106,
    rate: 17.7,
  },
  {
    account: 'Globex Industries',
    department: 'Finance',
    eligible: 250,
    counseling: 35,
    managerConsult: 8,
    workLife: 4,
    crisis: 1,
    total: 48,
    rate: 19.2,
  },
  {
    account: 'Initech',
    department: 'IT',
    eligible: 400,
    counseling: 52,
    managerConsult: 10,
    workLife: 6,
    crisis: 2,
    total: 70,
    rate: 17.5,
  },
  {
    account: 'Umbrella Corp',
    department: 'Research',
    eligible: 800,
    counseling: 95,
    managerConsult: 18,
    workLife: 12,
    crisis: 5,
    total: 130,
    rate: 16.3,
  },
];

export default function UtilizationDetailedPage() {
  const [selectedAccount, setSelectedAccount] = useState('all');
  const [sortBy, setSortBy] = useState('rate');

  const accounts = ['all', ...new Set(detailedData.map(d => d.account))];

  const filteredData = selectedAccount === 'all'
    ? detailedData
    : detailedData.filter(d => d.account === selectedAccount);

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortBy === 'rate') return b.rate - a.rate;
    if (sortBy === 'total') return b.total - a.total;
    if (sortBy === 'eligible') return b.eligible - a.eligible;
    return 0;
  });

  const totals = sortedData.reduce(
    (acc, row) => ({
      eligible: acc.eligible + row.eligible,
      counseling: acc.counseling + row.counseling,
      managerConsult: acc.managerConsult + row.managerConsult,
      workLife: acc.workLife + row.workLife,
      crisis: acc.crisis + row.crisis,
      total: acc.total + row.total,
    }),
    { eligible: 0, counseling: 0, managerConsult: 0, workLife: 0, crisis: 0, total: 0 }
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Detailed Utilization Report"
        description="Breakdown by account, department, and service type"
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Utilization', href: '/dashboard/reports/utilization' },
          { label: 'Detailed' },
        ]}
        actions={
          <div className="flex gap-3">
            <Button variant="outline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export Excel
            </Button>
            <Button variant="outline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Account</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              >
                {accounts.map(account => (
                  <option key={account} value={account}>
                    {account === 'all' ? 'All Accounts' : account}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
              >
                <option value="rate">Utilization Rate</option>
                <option value="total">Total Utilized</option>
                <option value="eligible">Eligible Count</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Utilization by Department ({sortedData.length} rows)</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Account</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Department</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Eligible</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Counseling</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Manager</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Work-Life</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Crisis</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Total</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {sortedData.map((row, index) => (
                <tr key={index} className="hover:bg-secondary-50/50">
                  <td className="px-4 py-3 font-medium text-secondary-900">{row.account}</td>
                  <td className="px-4 py-3 text-secondary-600">{row.department}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">{row.eligible}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">{row.counseling}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">{row.managerConsult}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">{row.workLife}</td>
                  <td className="px-4 py-3 text-right text-secondary-600">{row.crisis}</td>
                  <td className="px-4 py-3 text-right font-medium text-secondary-900">{row.total}</td>
                  <td className="px-4 py-3 text-right">
                    <Badge variant={row.rate >= 20 ? 'success' : row.rate >= 15 ? 'info' : 'secondary'}>
                      {row.rate.toFixed(1)}%
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-secondary-100">
              <tr>
                <td className="px-4 py-3 font-bold text-secondary-900" colSpan={2}>Totals</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">{totals.eligible}</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">{totals.counseling}</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">{totals.managerConsult}</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">{totals.workLife}</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">{totals.crisis}</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">{totals.total}</td>
                <td className="px-4 py-3 text-right font-bold text-secondary-900">
                  {((totals.total / totals.eligible) * 100).toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
