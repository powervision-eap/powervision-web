'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, Button, PageHeader } from '@/components/ui';
import { useToast } from '@/stores/ui-store';

const dashboardWidgets = [
  { id: 'utilization', name: 'Utilization Overview', enabled: true, position: 1 },
  { id: 'active-cases', name: 'Active Cases Summary', enabled: true, position: 2 },
  { id: 'recent-activity', name: 'Recent Activity', enabled: true, position: 3 },
  { id: 'satisfaction', name: 'Satisfaction Scores', enabled: true, position: 4 },
  { id: 'service-breakdown', name: 'Service Breakdown', enabled: false, position: 5 },
  { id: 'monthly-trend', name: 'Monthly Trends', enabled: false, position: 6 },
  { id: 'top-issues', name: 'Top Presenting Issues', enabled: false, position: 7 },
  { id: 'quick-actions', name: 'Quick Actions', enabled: true, position: 8 },
];

const reportAccess = [
  { id: 'utilization', name: 'Utilization Reports', enabled: true },
  { id: 'demographics', name: 'Demographic Breakdown', enabled: false },
  { id: 'satisfaction', name: 'Satisfaction Surveys', enabled: true },
  { id: 'trends', name: 'Trend Analysis', enabled: true },
  { id: 'provider', name: 'Provider Performance', enabled: false },
  { id: 'engagement', name: 'Engagement Metrics', enabled: true },
];

export default function HRDashboardSettingsPage() {
  const [widgets, setWidgets] = useState(dashboardWidgets);
  const [reports, setReports] = useState(reportAccess);
  const { addToast } = useToast();

  const toggleWidget = (id: string) => {
    setWidgets(widgets.map((w) => (w.id === id ? { ...w, enabled: !w.enabled } : w)));
  };

  const toggleReport = (id: string) => {
    setReports(reports.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  // Sprint 7 stub — HR Dashboard settings are not yet connected to the backend.
  // Changes entered here are NOT persisted. Full implementation planned for Sprint 7.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      type: 'info',
      title: 'Preview mode',
      message:
        'HR Dashboard settings are not yet connected to the backend. Changes have not been saved.',
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="HR Dashboard Settings"
        description="Configure what HR contacts can see in their portal"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'HR Dashboard' },
        ]}
      />

      {/* Sprint 7 notice — this page is a UI stub, not wired to any backend */}
      <Card className="mb-6 border-2 border-amber-200 bg-amber-50">
        <CardContent className="flex items-center gap-3 py-4">
          <svg
            className="h-5 w-5 shrink-0 text-amber-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4.5c-.77-.833-2.694-.833-3.464 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <p className="text-sm font-medium text-amber-800">
            <span className="font-bold">Preview Only</span> — This page is not connected to the
            backend yet. Changes will not be saved. Full implementation is planned for Sprint 7.
          </p>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit}>
        {/* Dashboard Widgets */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Dashboard Widgets</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-secondary-500">
              Select which widgets are visible on the HR portal dashboard
            </p>
            <div className="space-y-3">
              {widgets.map((widget) => (
                <div
                  key={widget.id}
                  className="flex items-center justify-between rounded-xl bg-secondary-50 p-4"
                >
                  <div className="flex items-center gap-3">
                    <svg
                      className="h-5 w-5 cursor-move text-secondary-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 8h16M4 16h16"
                      />
                    </svg>
                    <span className="font-medium text-secondary-900">{widget.name}</span>
                  </div>
                  <label className="relative inline-flex cursor-pointer items-center">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={widget.enabled}
                      onChange={() => toggleWidget(widget.id)}
                    />
                    <div className="peer h-6 w-11 rounded-full bg-secondary-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border-2 after:border-secondary-300 after:bg-ivory after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-ivory peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300"></div>
                  </label>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Report Access */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Report Access</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-secondary-500">
              Control which reports HR contacts can view and download
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {reports.map((report) => (
                <label
                  key={report.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-all duration-200 ${
                    report.enabled
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-secondary-200 hover:border-primary-200'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={report.enabled}
                    onChange={() => toggleReport(report.id)}
                    className="h-4 w-4 rounded text-primary-600"
                  />
                  <span className="font-medium text-secondary-900">{report.name}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Data Privacy */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Data Privacy Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-secondary-50 p-4">
                <div>
                  <p className="font-medium text-secondary-900">Anonymize employee data</p>
                  <p className="text-sm text-secondary-500">
                    HR will not see individual employee names in reports
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" className="peer sr-only" defaultChecked />
                  <div className="peer h-6 w-11 rounded-full bg-secondary-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border-2 after:border-secondary-300 after:bg-ivory after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-ivory peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300"></div>
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-secondary-50 p-4">
                <div>
                  <p className="font-medium text-secondary-900">Hide presenting issues</p>
                  <p className="text-sm text-secondary-500">
                    Do not show specific issue categories in reports
                  </p>
                </div>
                <label className="relative inline-flex cursor-pointer items-center">
                  <input type="checkbox" className="peer sr-only" />
                  <div className="peer h-6 w-11 rounded-full bg-secondary-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border-2 after:border-secondary-300 after:bg-ivory after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-ivory peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300"></div>
                </label>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-secondary-50 p-4">
                <div>
                  <p className="font-medium text-secondary-900">Minimum group size for reports</p>
                  <p className="text-sm text-secondary-500">
                    Data not shown if group is smaller than this number
                  </p>
                </div>
                <select className="rounded-xl border-2 border-secondary-200 px-4 py-2 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20">
                  <option value="5">5 employees</option>
                  <option value="10">10 employees</option>
                  <option value="25">25 employees</option>
                  <option value="50">50 employees</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>HR Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: 'Monthly utilization summary', checked: true },
                { label: 'Critical case alerts (anonymized)', checked: false },
                { label: 'Quarterly report ready notification', checked: true },
                { label: 'New employee onboarding digest', checked: true },
              ].map((notification) => (
                <label key={notification.label} className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    defaultChecked={notification.checked}
                    className="h-4 w-4 rounded text-primary-600"
                  />
                  <span className="text-secondary-700">{notification.label}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/dashboard/settings">Cancel</Link>
          </Button>
          <div className="flex gap-3">
            <Button variant="outline">Reset to Default</Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
