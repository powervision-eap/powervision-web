'use client';

import { useState } from 'react';
import { useModulePermissions } from '@/hooks/usePermission';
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

const serviceOrders = [
  {
    id: 'SO-001',
    account: 'Acme Corporation',
    service: 'Manager Training',
    quantity: 4,
    status: 'pending',
    requestedAt: 'Jan 28, 2024',
    requestedBy: 'Jane Smith (HR)',
    scheduledDate: null,
    notes: 'Quarterly manager wellness training for department heads',
  },
  {
    id: 'SO-002',
    account: 'Globex Industries',
    service: 'Employee Webinar',
    quantity: 1,
    status: 'scheduled',
    requestedAt: 'Jan 25, 2024',
    requestedBy: 'Mike Johnson (HR)',
    scheduledDate: 'Feb 15, 2024',
    notes: 'Stress management webinar for all employees',
  },
  {
    id: 'SO-003',
    account: 'Initech',
    service: 'Onsite Crisis Support',
    quantity: 2,
    status: 'processing',
    requestedAt: 'Jan 22, 2024',
    requestedBy: 'Sarah Davis (HR)',
    scheduledDate: null,
    notes: 'Following workplace incident - need onsite counselors',
  },
  {
    id: 'SO-004',
    account: 'Acme Corporation',
    service: 'Custom Report',
    quantity: 1,
    status: 'completed',
    requestedAt: 'Jan 15, 2024',
    requestedBy: 'Jane Smith (HR)',
    scheduledDate: null,
    completedAt: 'Jan 20, 2024',
    notes: 'Annual utilization analysis report',
  },
];

const statusConfig = {
  pending: { label: 'Pending', variant: 'warning' as const },
  processing: { label: 'Processing', variant: 'info' as const },
  scheduled: { label: 'Scheduled', variant: 'default' as const },
  completed: { label: 'Completed', variant: 'success' as const },
  cancelled: { label: 'Cancelled', variant: 'secondary' as const },
};

export default function ServiceOrdersPage() {
  const [filter, setFilter] = useState('all');
  const { canCreate, canUpdate } = useModulePermissions('org_services_portal');

  const filteredOrders =
    filter === 'all' ? serviceOrders : serviceOrders.filter((o) => o.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Orders"
        description="Manage special service requests from accounts"
        breadcrumbs={[{ label: 'Service Orders' }]}
        actions={
          canCreate ? (
            <Button size="sm" asChild>
              <Link href="/dashboard/service-orders/create">
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                New Service Order
              </Link>
            </Button>
          ) : undefined
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Total Orders</p>
          <p className="text-2xl font-bold text-secondary-900">{serviceOrders.length}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending</p>
          <p className="text-2xl font-bold text-warning-600">
            {serviceOrders.filter((o) => o.status === 'pending').length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">In Progress</p>
          <p className="text-2xl font-bold text-info-600">
            {serviceOrders.filter((o) => ['processing', 'scheduled'].includes(o.status)).length}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Completed</p>
          <p className="text-2xl font-bold text-success-600">
            {serviceOrders.filter((o) => o.status === 'completed').length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'pending', 'processing', 'scheduled', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 ${
              filter === f
                ? 'bg-primary-600 text-ivory'
                : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle>Service Orders ({filteredOrders.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredOrders.map((order) => {
              const status = statusConfig[order.status as keyof typeof statusConfig];
              return (
                <div
                  key={order.id}
                  className="p-6 transition-all duration-200 hover:bg-secondary-50/50"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="mb-1 flex items-center gap-2">
                        <span className="font-mono font-medium text-secondary-900">{order.id}</span>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>
                      <p className="font-medium text-secondary-900">{order.service}</p>
                      <p className="text-sm text-secondary-500">{order.account}</p>
                      <p className="mt-2 text-sm text-secondary-600">{order.notes}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-secondary-500">Quantity: {order.quantity}</p>
                      {order.scheduledDate && (
                        <p className="mt-1 text-sm font-medium text-primary-600">
                          Scheduled: {order.scheduledDate}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-secondary-100 pt-4">
                    <div className="text-sm text-secondary-500">
                      <span>
                        Requested: {order.requestedAt} by {order.requestedBy}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {order.status === 'pending' && (
                        <>
                          {canUpdate && (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/dashboard/service-orders/processing?id=${order.id}`}>
                                Process
                              </Link>
                            </Button>
                          )}
                          {canCreate && (
                            <Button size="sm" asChild>
                              <Link href={`/dashboard/service-orders/scheduler?id=${order.id}`}>
                                Schedule
                              </Link>
                            </Button>
                          )}
                        </>
                      )}
                      {order.status !== 'pending' && (
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/dashboard/service-orders/processing?id=${order.id}`}>
                            View Details
                          </Link>
                        </Button>
                      )}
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
