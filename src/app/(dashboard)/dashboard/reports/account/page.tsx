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
} from '@/components/ui';

const accountReport = {
  account: 'Acme Corporation',
  reportPeriod: 'Q4 2024',
  generatedAt: 'Jan 29, 2025',
  summary: {
    eligibleEmployees: 2500,
    totalUtilized: 425,
    utilizationRate: 17.0,
    avgSessionsPerCase: 4.2,
    avgResolutionDays: 12,
    satisfactionScore: 4.6,
  },
  serviceBreakdown: [
    { service: 'Individual Counseling', cases: 245, sessions: 890, percentage: 57.6 },
    { service: 'Couples/Family', cases: 45, sessions: 180, percentage: 10.6 },
    { service: 'Manager Consultation', cases: 68, sessions: 102, percentage: 16.0 },
    { service: 'Work-Life Services', cases: 52, sessions: 78, percentage: 12.2 },
    { service: 'Crisis Intervention', cases: 15, sessions: 30, percentage: 3.5 },
  ],
  topIssues: [
    { issue: 'Anxiety/Stress', count: 112, percentage: 26.4 },
    { issue: 'Depression', count: 78, percentage: 18.4 },
    { issue: 'Work-Life Balance', count: 65, percentage: 15.3 },
    { issue: 'Relationship Issues', count: 52, percentage: 12.2 },
    { issue: 'Workplace Conflict', count: 45, percentage: 10.6 },
    { issue: 'Other', count: 73, percentage: 17.2 },
  ],
  monthlyTrend: [
    { month: 'Oct', cases: 125, sessions: 420 },
    { month: 'Nov', cases: 138, sessions: 480 },
    { month: 'Dec', cases: 162, sessions: 380 },
  ],
};

export default function AccountReportPage() {
  const [selectedAccount, setSelectedAccount] = useState('acme');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Account Report"
        description={`Comprehensive EAP report for ${accountReport.account}`}
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Account Report' },
        ]}
        actions={
          <div className="flex gap-3">
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
            >
              <option value="acme">Acme Corporation</option>
              <option value="globex">Globex Industries</option>
              <option value="initech">Initech</option>
              <option value="umbrella">Umbrella Corp</option>
            </select>
            <Button variant="outline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export PDF
            </Button>
            <Button>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email to HR
            </Button>
          </div>
        }
      />

      {/* Report Header */}
      <Card className="bg-primary-50 border-primary-200">
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-secondary-900">{accountReport.account}</h2>
              <p className="text-secondary-600">EAP Utilization Report - {accountReport.reportPeriod}</p>
            </div>
            <div className="text-right text-sm text-secondary-500">
              <p>Generated: {accountReport.generatedAt}</p>
              <p>Report ID: RPT-2025-0129</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card padding="md">
          <p className="text-xs text-secondary-500 uppercase">Eligible</p>
          <p className="text-xl font-bold text-secondary-900">{accountReport.summary.eligibleEmployees.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-secondary-500 uppercase">Utilized</p>
          <p className="text-xl font-bold text-primary-600">{accountReport.summary.totalUtilized}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-secondary-500 uppercase">Rate</p>
          <p className="text-xl font-bold text-success-600">{accountReport.summary.utilizationRate}%</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-secondary-500 uppercase">Avg Sessions</p>
          <p className="text-xl font-bold text-secondary-900">{accountReport.summary.avgSessionsPerCase}</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-secondary-500 uppercase">Avg Resolution</p>
          <p className="text-xl font-bold text-secondary-900">{accountReport.summary.avgResolutionDays}d</p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-secondary-500 uppercase">Satisfaction</p>
          <p className="text-xl font-bold text-success-600">{accountReport.summary.satisfactionScore}/5</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Service Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead className="bg-secondary-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Service</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Cases</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Sessions</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100">
                {accountReport.serviceBreakdown.map(service => (
                  <tr key={service.service}>
                    <td className="px-4 py-3 text-secondary-700">{service.service}</td>
                    <td className="px-4 py-3 text-right text-secondary-600">{service.cases}</td>
                    <td className="px-4 py-3 text-right text-secondary-600">{service.sessions}</td>
                    <td className="px-4 py-3 text-right font-medium text-secondary-900">{service.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Top Issues */}
        <Card>
          <CardHeader>
            <CardTitle>Top Presenting Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {accountReport.topIssues.map(issue => (
                <div key={issue.issue}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-secondary-700">{issue.issue}</span>
                    <span className="font-medium text-secondary-900">{issue.count} ({issue.percentage}%)</span>
                  </div>
                  <div className="h-2 bg-secondary-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${issue.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Quarterly Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {accountReport.monthlyTrend.map(month => (
              <div key={month.month} className="text-center p-4 bg-secondary-50 rounded-xl">
                <p className="text-lg font-bold text-secondary-900">{month.month}</p>
                <p className="text-2xl font-bold text-primary-600 mt-2">{month.cases}</p>
                <p className="text-sm text-secondary-500">cases</p>
                <p className="text-lg font-medium text-secondary-700 mt-2">{month.sessions}</p>
                <p className="text-sm text-secondary-500">sessions</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/dashboard/reports">Back to Reports</Link>
        </Button>
        <div className="flex gap-3">
          <Button variant="outline">Schedule Recurring</Button>
          <Button>Share with Account</Button>
        </div>
      </div>
    </div>
  );
}
