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
} from '@/components/ui';

const utilizationData = {
  overall: {
    totalEligible: 12450,
    totalUtilized: 1867,
    utilizationRate: 15.0,
    trend: '+2.3%',
  },
  byService: [
    { service: 'Counseling Sessions', count: 1245, percentage: 66.7 },
    { service: 'Manager Consultations', count: 312, percentage: 16.7 },
    { service: 'Work-Life Services', count: 198, percentage: 10.6 },
    { service: 'Crisis Support', count: 112, percentage: 6.0 },
  ],
  byMonth: [
    { month: 'Jan', utilized: 145, rate: 11.6 },
    { month: 'Feb', utilized: 162, rate: 13.0 },
    { month: 'Mar', utilized: 178, rate: 14.3 },
    { month: 'Apr', utilized: 201, rate: 16.1 },
    { month: 'May', utilized: 189, rate: 15.2 },
    { month: 'Jun', utilized: 156, rate: 12.5 },
  ],
  topAccounts: [
    { name: 'Acme Corporation', eligible: 2500, utilized: 425, rate: 17.0 },
    { name: 'Globex Industries', eligible: 1800, utilized: 288, rate: 16.0 },
    { name: 'Initech', eligible: 1200, utilized: 168, rate: 14.0 },
    { name: 'Umbrella Corp', eligible: 3000, utilized: 390, rate: 13.0 },
  ],
};

export default function UtilizationReportPage() {
  const [dateRange, setDateRange] = useState('ytd');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Utilization Report"
        description="Overview of EAP service utilization across all accounts"
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Utilization' },
        ]}
        actions={
          <div className="flex gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
            >
              <option value="ytd">Year to Date</option>
              <option value="q1">Q1 2024</option>
              <option value="q2">Q2 2024</option>
              <option value="last12">Last 12 Months</option>
            </select>
            <Button variant="outline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export PDF
            </Button>
          </div>
        }
      />

      {/* Overall Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Eligible</p>
          <p className="text-2xl font-bold text-secondary-900">{utilizationData.overall.totalEligible.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Utilized</p>
          <p className="text-2xl font-bold text-primary-600">{utilizationData.overall.totalUtilized.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Utilization Rate</p>
          <p className="text-2xl font-bold text-secondary-900">{utilizationData.overall.utilizationRate}%</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">vs Previous Period</p>
          <p className="text-2xl font-bold text-success-600">{utilizationData.overall.trend}</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Service */}
        <Card>
          <CardHeader>
            <CardTitle>Utilization by Service</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {utilizationData.byService.map(service => (
                <div key={service.service}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-secondary-700">{service.service}</span>
                    <span className="font-medium text-secondary-900">{service.count} ({service.percentage}%)</span>
                  </div>
                  <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${service.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {utilizationData.byMonth.map(month => (
                <div key={month.month} className="flex items-center gap-4">
                  <span className="w-8 text-sm text-secondary-500">{month.month}</span>
                  <div className="flex-1 h-6 bg-secondary-100 rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-lg flex items-center justify-end pr-2"
                      style={{ width: `${(month.rate / 20) * 100}%` }}
                    >
                      <span className="text-xs text-white font-medium">{month.rate}%</span>
                    </div>
                  </div>
                  <span className="w-16 text-right text-sm text-secondary-700">{month.utilized}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Accounts */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Top Accounts by Utilization</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/reports/utilization-detailed">View Detailed Report</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Account</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Eligible</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Utilized</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Rate</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {utilizationData.topAccounts.map(account => (
                <tr key={account.name} className="hover:bg-secondary-50/50">
                  <td className="px-6 py-4 font-medium text-secondary-900">{account.name}</td>
                  <td className="px-6 py-4 text-right text-secondary-600">{account.eligible.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right text-secondary-600">{account.utilized.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <Badge variant={account.rate >= 15 ? 'success' : account.rate >= 12 ? 'warning' : 'secondary'}>
                      {account.rate}%
                    </Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={`/dashboard/reports/account?id=${account.name}`}>View</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
