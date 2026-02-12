'use client';

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
  TextLink,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';

const callHistory = [
  {
    id: 'call-1',
    date: 'Jan 29, 2024',
    time: '10:30 AM',
    duration: '12:45',
    caller: 'John Doe',
    account: 'Acme Corporation',
    type: 'New Intake',
    category: 'Anxiety/Stress',
    outcome: 'Case Created',
    riskLevel: 'low',
    agent: 'Sarah Admin',
    caseId: 'CASE-001',
  },
  {
    id: 'call-2',
    date: 'Jan 29, 2024',
    time: '9:15 AM',
    duration: '08:22',
    caller: 'Jane Smith',
    account: 'Globex Industries',
    type: 'Follow-up',
    category: 'Work-Related',
    outcome: 'Session Scheduled',
    riskLevel: 'none',
    agent: 'Sarah Admin',
    caseId: 'CASE-045',
  },
  {
    id: 'call-3',
    date: 'Jan 28, 2024',
    time: '4:45 PM',
    duration: '25:10',
    caller: 'Anonymous',
    account: 'Initech',
    type: 'Crisis',
    category: 'Depression',
    outcome: 'Referral',
    riskLevel: 'high',
    agent: 'Mike Johnson',
    caseId: null,
  },
  {
    id: 'call-4',
    date: 'Jan 28, 2024',
    time: '2:00 PM',
    duration: '05:30',
    caller: 'Bob Wilson',
    account: 'Acme Corporation',
    type: 'Information Request',
    category: null,
    outcome: 'Information Provided',
    riskLevel: 'none',
    agent: 'Sarah Admin',
    caseId: null,
  },
];

const riskConfig = {
  none: { label: 'No Risk', variant: 'secondary' as const },
  low: { label: 'Low', variant: 'success' as const },
  medium: { label: 'Medium', variant: 'warning' as const },
  high: { label: 'High', variant: 'danger' as const },
  imminent: { label: 'Imminent', variant: 'danger' as const },
};

export default function CallHistoryPage() {
  const { addToast } = useToast();

  const handleExport = () => {
    addToast({
      type: 'success',
      title: 'Export started',
      message: 'Call history is being exported to CSV.',
    });
  };

  const handleClearFilters = () => {
    addToast({
      type: 'info',
      title: 'Filters cleared',
      message: 'All filters have been reset.',
    });
  };

  const handleViewCall = (callId: string) => {
    addToast({
      type: 'info',
      title: 'Opening call details',
      message: `Loading call ${callId}...`,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Call History"
        description="View and search past hotline calls"
        breadcrumbs={[
          { label: 'Hotline', href: '/dashboard/hotline' },
          { label: 'Call History' },
        ]}
        actions={
          <Button variant="outline" size="sm" onClick={handleExport}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export
          </Button>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <Input
              label="Search"
              placeholder="Caller name or ID..."
            />
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Date Range</label>
              <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary-700 mb-2">Call Type</label>
              <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                <option value="">All Types</option>
                <option value="intake">New Intake</option>
                <option value="followup">Follow-up</option>
                <option value="crisis">Crisis</option>
                <option value="info">Information</option>
              </select>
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
              <Button variant="outline" className="w-full" onClick={handleClearFilters}>Clear Filters</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Calls ({callHistory.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-secondary-100">
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Date/Time</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Caller</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Type</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Category</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Risk</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Outcome</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Duration</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-secondary-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100">
              {callHistory.map(call => {
                const risk = riskConfig[call.riskLevel as keyof typeof riskConfig];
                return (
                  <tr key={call.id} className="hover:bg-secondary-50/50 transition-all duration-200">
                    <td className="px-6 py-4">
                      <p className="font-medium text-secondary-900">{call.date}</p>
                      <p className="text-sm text-secondary-500">{call.time}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-secondary-900">{call.caller}</p>
                      <p className="text-sm text-secondary-500">{call.account}</p>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={call.type === 'Crisis' ? 'danger' : 'secondary'}>{call.type}</Badge>
                    </td>
                    <td className="px-6 py-4 text-secondary-600">
                      {call.category || '—'}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={risk.variant}>{risk.label}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-secondary-700">{call.outcome}</p>
                      {call.caseId && (
                        <TextLink href={`/dashboard/cases/${call.caseId}`} className="text-xs">
                          {call.caseId}
                        </TextLink>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-secondary-600">
                      {call.duration}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleViewCall(call.id)}>View</Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
