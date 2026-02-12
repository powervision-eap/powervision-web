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

const engagementData = {
  summary: {
    totalInteractions: 8945,
    activeUsers: 2340,
    avgEngagementRate: 18.8,
    returnRate: 42,
  },
  byChannel: [
    { channel: 'Phone Hotline', interactions: 3456, percentage: 38.6 },
    { channel: 'Online Portal', interactions: 2890, percentage: 32.3 },
    { channel: 'Mobile App', interactions: 1678, percentage: 18.8 },
    { channel: 'Email', interactions: 921, percentage: 10.3 },
  ],
  byTimeOfDay: [
    { time: '8-10 AM', count: 1245 },
    { time: '10-12 PM', count: 1890 },
    { time: '12-2 PM', count: 1456 },
    { time: '2-4 PM', count: 1678 },
    { time: '4-6 PM', count: 1534 },
    { time: '6-8 PM', count: 892 },
    { time: '8-10 PM', count: 250 },
  ],
  topContent: [
    { title: 'Stress Management Resources', views: 2345, engagement: 68 },
    { title: 'Work-Life Balance Tips', views: 1890, engagement: 54 },
    { title: 'Mental Health Self-Assessment', views: 1567, engagement: 72 },
    { title: 'Finding a Counselor', views: 1234, engagement: 81 },
    { title: 'Crisis Support Information', views: 987, engagement: 45 },
  ],
  weeklyTrend: [
    { day: 'Mon', interactions: 1456 },
    { day: 'Tue', interactions: 1678 },
    { day: 'Wed', interactions: 1534 },
    { day: 'Thu', interactions: 1423 },
    { day: 'Fri', interactions: 1289 },
    { day: 'Sat', interactions: 345 },
    { day: 'Sun', interactions: 220 },
  ],
};

export default function EngagementReportPage() {
  const [dateRange, setDateRange] = useState('month');

  const maxInteractions = Math.max(...engagementData.weeklyTrend.map(d => d.interactions));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Engagement Report"
        description="User engagement and interaction analytics"
        breadcrumbs={[
          { label: 'Reports', href: '/dashboard/reports' },
          { label: 'Engagement' },
        ]}
        actions={
          <div className="flex gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200"
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last Quarter</option>
              <option value="year">Last Year</option>
            </select>
            <Button variant="outline">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export
            </Button>
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Interactions</p>
          <p className="text-2xl font-bold text-secondary-900">{engagementData.summary.totalInteractions.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Active Users</p>
          <p className="text-2xl font-bold text-primary-600">{engagementData.summary.activeUsers.toLocaleString()}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Engagement Rate</p>
          <p className="text-2xl font-bold text-success-600">{engagementData.summary.avgEngagementRate}%</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Return Rate</p>
          <p className="text-2xl font-bold text-info-600">{engagementData.summary.returnRate}%</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Channel */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement by Channel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {engagementData.byChannel.map(channel => (
                <div key={channel.channel}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-secondary-700">{channel.channel}</span>
                    <span className="font-medium text-secondary-900">{channel.interactions.toLocaleString()} ({channel.percentage}%)</span>
                  </div>
                  <div className="h-3 bg-secondary-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${channel.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity Pattern</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between h-48 gap-2">
              {engagementData.weeklyTrend.map(day => (
                <div key={day.day} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-primary-500 rounded-t-lg transition-all duration-300 hover:bg-primary-600"
                    style={{ height: `${(day.interactions / maxInteractions) * 100}%` }}
                  />
                  <span className="text-xs text-secondary-500 mt-2">{day.day}</span>
                  <span className="text-xs font-medium text-secondary-700">{day.interactions}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time of Day */}
      <Card>
        <CardHeader>
          <CardTitle>Interactions by Time of Day</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-4">
            {engagementData.byTimeOfDay.map(slot => {
              const maxCount = Math.max(...engagementData.byTimeOfDay.map(s => s.count));
              const intensity = Math.round((slot.count / maxCount) * 100);
              return (
                <div key={slot.time} className="text-center">
                  <div
                    className="h-20 rounded-xl mb-2 flex items-center justify-center"
                    style={{
                      backgroundColor: `rgba(27, 123, 61, ${intensity / 100})`,
                    }}
                  >
                    <span className={`font-bold ${intensity > 50 ? 'text-white' : 'text-secondary-700'}`}>
                      {slot.count}
                    </span>
                  </div>
                  <p className="text-xs text-secondary-500">{slot.time}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Top Content */}
      <Card>
        <CardHeader>
          <CardTitle>Top Content by Engagement</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead className="bg-secondary-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-secondary-600 uppercase">Content</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Views</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Engagement</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-secondary-600 uppercase">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {engagementData.topContent.map((content, index) => (
                <tr key={content.title} className="hover:bg-secondary-50/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="font-medium text-secondary-900">{content.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-secondary-600">{content.views.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 h-2 bg-secondary-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-success-500 rounded-full"
                          style={{ width: `${content.engagement}%` }}
                        />
                      </div>
                      <span className="text-secondary-600">{content.engagement}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Badge variant={content.engagement >= 70 ? 'success' : content.engagement >= 50 ? 'info' : 'secondary'}>
                      {content.engagement >= 70 ? 'High' : content.engagement >= 50 ? 'Medium' : 'Low'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" asChild>
          <Link href="/dashboard/reports">Back to Reports</Link>
        </Button>
        <Button>Download Full Report</Button>
      </div>
    </div>
  );
}
