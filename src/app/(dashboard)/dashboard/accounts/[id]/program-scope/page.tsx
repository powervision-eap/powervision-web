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
import { cn } from '@/lib/cn';

const services = [
  { id: 'counseling', name: 'Counseling Services', sessions: 12, enabled: true },
  { id: 'crisis', name: '24/7 Crisis Hotline', sessions: null, enabled: true },
  { id: 'legal', name: 'Legal Consultations', sessions: 3, enabled: true },
  { id: 'financial', name: 'Financial Consultations', sessions: 3, enabled: true },
  { id: 'worklife', name: 'Work-Life Resources', sessions: null, enabled: true },
  { id: 'manager', name: 'Manager Training', sessions: 4, enabled: false },
  { id: 'webinars', name: 'Employee Webinars', sessions: null, enabled: true },
  { id: 'substance', name: 'Substance Abuse Program', sessions: 6, enabled: false },
];

const eligibilityRules = [
  { id: 'employee', label: 'Employees', enabled: true },
  { id: 'spouse', label: 'Spouses/Partners', enabled: true },
  { id: 'dependents', label: 'Dependents (18+)', enabled: true },
  { id: 'minors', label: 'Minor Dependents', enabled: false },
  { id: 'retirees', label: 'Retirees', enabled: false },
];

export default function ProgramScopePage() {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Program Scope"
        description="Configure EAP program scope for Acme Corporation"
        breadcrumbs={[
          { label: 'Accounts', href: '/dashboard/accounts' },
          { label: 'Acme Corporation', href: '/dashboard/accounts/acc-1' },
          { label: 'Program Scope' },
        ]}
        actions={
          <Button size="sm" variant={isEditing ? 'primary' : 'outline'} onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? 'Save Changes' : 'Edit Scope'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Included Services */}
        <Card>
          <CardHeader>
            <CardTitle>Included Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {services.map(service => (
                <div
                  key={service.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl border-2 transition-all duration-200',
                    service.enabled ? 'border-secondary-100 bg-white' : 'border-secondary-50 bg-secondary-50'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {isEditing ? (
                      <input
                        type="checkbox"
                        defaultChecked={service.enabled}
                        className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                      />
                    ) : (
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        service.enabled ? 'bg-success-500' : 'bg-secondary-300'
                      )} />
                    )}
                    <span className={cn(
                      'font-medium',
                      service.enabled ? 'text-secondary-900' : 'text-secondary-400'
                    )}>
                      {service.name}
                    </span>
                  </div>
                  {service.sessions && (
                    <Badge variant={service.enabled ? 'secondary' : 'secondary'}>
                      {service.sessions} sessions
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Eligibility Rules */}
        <Card>
          <CardHeader>
            <CardTitle>Eligibility Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {eligibilityRules.map(rule => (
                <div
                  key={rule.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl border-2 transition-all duration-200',
                    rule.enabled ? 'border-secondary-100 bg-white' : 'border-secondary-50 bg-secondary-50'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {isEditing ? (
                      <input
                        type="checkbox"
                        defaultChecked={rule.enabled}
                        className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                      />
                    ) : (
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        rule.enabled ? 'bg-success-500' : 'bg-secondary-300'
                      )} />
                    )}
                    <span className={cn(
                      'font-medium',
                      rule.enabled ? 'text-secondary-900' : 'text-secondary-400'
                    )}>
                      {rule.label}
                    </span>
                  </div>
                  <Badge variant={rule.enabled ? 'success' : 'secondary'}>
                    {rule.enabled ? 'Eligible' : 'Not Eligible'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Session Limits */}
        <Card>
          <CardHeader>
            <CardTitle>Session Limits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Sessions per Issue</label>
                {isEditing ? (
                  <Input type="number" defaultValue="12" />
                ) : (
                  <p className="text-lg font-bold text-secondary-900">12 sessions</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Annual Maximum per Person</label>
                {isEditing ? (
                  <Input type="number" defaultValue="24" />
                ) : (
                  <p className="text-lg font-bold text-secondary-900">24 sessions</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-2">Rollover Policy</label>
                {isEditing ? (
                  <select className="w-full px-4 py-3 rounded-xl border-2 border-secondary-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/20 focus:outline-none transition-all duration-200">
                    <option value="none">No Rollover</option>
                    <option value="partial">Partial Rollover (50%)</option>
                    <option value="full">Full Rollover</option>
                  </select>
                ) : (
                  <p className="text-lg font-bold text-secondary-900">No Rollover</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Access Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Access Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl border-2 border-secondary-100">
                <div>
                  <p className="font-medium text-secondary-900">Self-Referral</p>
                  <p className="text-sm text-secondary-500">Allow employees to self-refer</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={!isEditing}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl border-2 border-secondary-100">
                <div>
                  <p className="font-medium text-secondary-900">Manager Referral</p>
                  <p className="text-sm text-secondary-500">Allow manager referrals</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={!isEditing}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl border-2 border-secondary-100">
                <div>
                  <p className="font-medium text-secondary-900">Anonymous Access</p>
                  <p className="text-sm text-secondary-500">Allow anonymous hotline calls</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  disabled={!isEditing}
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
