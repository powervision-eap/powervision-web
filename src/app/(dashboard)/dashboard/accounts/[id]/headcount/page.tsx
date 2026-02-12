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

const headcountHistory = [
  { month: 'Jan 2024', count: 487, change: +12, submittedBy: 'Jane Smith', submittedAt: 'Jan 5, 2024' },
  { month: 'Dec 2023', count: 475, change: -5, submittedBy: 'Jane Smith', submittedAt: 'Dec 3, 2023' },
  { month: 'Nov 2023', count: 480, change: +8, submittedBy: 'Mike Johnson', submittedAt: 'Nov 2, 2023' },
  { month: 'Oct 2023', count: 472, change: +15, submittedBy: 'Jane Smith', submittedAt: 'Oct 4, 2023' },
  { month: 'Sep 2023', count: 457, change: +3, submittedBy: 'Jane Smith', submittedAt: 'Sep 5, 2023' },
  { month: 'Aug 2023', count: 454, change: -2, submittedBy: 'Mike Johnson', submittedAt: 'Aug 3, 2023' },
];

export default function AccountHeadcountPage() {
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  const currentHeadcount = headcountHistory[0]!;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Headcount History"
        description="Track employee headcount changes for Acme Corporation"
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: 'Acme Corporation', href: '/dashboard/accounts/acc-1' },
          { label: 'Headcount' },
        ]}
        actions={
          <Button size="sm" onClick={() => setShowUpdateForm(!showUpdateForm)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Update Headcount
          </Button>
        }
      />

      {/* Current Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Current Headcount</p>
          <p className="text-2xl font-bold text-secondary-900">{currentHeadcount.count}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Contract Maximum</p>
          <p className="text-2xl font-bold text-secondary-900">500</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Available Slots</p>
          <p className="text-2xl font-bold text-success-600">{500 - currentHeadcount.count}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Utilization</p>
          <p className="text-2xl font-bold text-primary-600">{((currentHeadcount.count / 500) * 100).toFixed(1)}%</p>
        </Card>
      </div>

      {showUpdateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Update Headcount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Reporting Period</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="feb-2024">February 2024</option>
                  <option value="mar-2024">March 2024</option>
                </select>
              </div>
              <Input label="New Headcount" type="number" defaultValue="487" />
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Change Reason</label>
                <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                  <option value="">Select reason</option>
                  <option value="new-hires">New Hires</option>
                  <option value="terminations">Terminations</option>
                  <option value="layoffs">Layoffs</option>
                  <option value="acquisition">Acquisition</option>
                  <option value="correction">Data Correction</option>
                </select>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-secondary-700 mb-2">Notes (Optional)</label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200 resize-none"
                rows={2}
                placeholder="Add any notes about this headcount update..."
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setShowUpdateForm(false)}>Cancel</Button>
              <Button>Submit Update</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Headcount Chart Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Headcount Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-center justify-center bg-secondary-50 rounded-xl">
            <div className="text-center">
              <svg className="w-12 h-12 mx-auto text-secondary-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-secondary-500">Headcount trend chart would display here</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Update History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Period</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Headcount</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Change</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Submitted By</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {headcountHistory.map((record) => (
                <tr key={record.month} className="hover:bg-secondary-50/50 transition-all duration-200">
                  <td className="px-6 py-4 font-medium text-secondary-900">{record.month}</td>
                  <td className="px-6 py-4 text-secondary-900">{record.count}</td>
                  <td className="px-6 py-4">
                    <Badge variant={record.change > 0 ? 'success' : record.change < 0 ? 'danger' : 'secondary'}>
                      {record.change > 0 ? '+' : ''}{record.change}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-secondary-600">{record.submittedBy}</td>
                  <td className="px-6 py-4 text-secondary-500 text-sm">{record.submittedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
