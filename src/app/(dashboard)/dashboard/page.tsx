'use client';

import { CardLink } from '@/components/ui';
import { useAuthStore } from '@/stores/auth-store';
import type { UserRole } from '@/types';

// ─── Role grouping ────────────────────────────────────────────────────────────

type RoleGroup =
  | 'admin'
  | 'counseling'
  | 'hotline'
  | 'account'
  | 'training'
  | 'accounting'
  | 'client';

function getRoleGroup(role?: string): RoleGroup {
  switch (role as UserRole) {
    case 'Super_Admin':
    case 'InformationSystems_Admin':
    case 'SystemsMaintenance_Admin':
      return 'admin';
    case 'EAPCounseling_Manager':
    case 'EAPCounseling_Counselor':
      return 'counseling';
    case 'EAPIntakeSupport_Manager':
    case 'EAPIntakeSupport_Staff':
      return 'hotline';
    case 'AccountManagement_Admin':
    case 'AccountManagement_Manager':
    case 'AccountManagement_Staff':
      return 'account';
    case 'TrainingServices_Manager':
    case 'TrainingServices_Staff':
      return 'training';
    case 'Accounting_Manager':
    case 'Accounting_Staff':
      return 'accounting';
    default:
      return 'client';
  }
}

function getRoleDisplayName(role?: string): string {
  const map: Partial<Record<UserRole, string>> = {
    Super_Admin: 'Administrator',
    InformationSystems_Admin: 'Information Systems Admin',
    SystemsMaintenance_Admin: 'Systems Maintenance',
    AccountManagement_Admin: 'Managing Director',
    EAPCounseling_Manager: 'EAP Counseling Manager',
    EAPCounseling_Counselor: 'EAP Counselor',
    EAPIntakeSupport_Manager: 'EAP Hotline Lead',
    EAPIntakeSupport_Staff: 'EAP Hotline Specialist',
    AccountManagement_Manager: 'Account Management Manager',
    AccountManagement_Staff: 'Account Management Staff',
    TrainingServices_Manager: 'Training Services Lead',
    TrainingServices_Staff: 'Training Services Staff',
    Accounting_Manager: 'Accounting Manager',
    Accounting_Staff: 'Accounting Associate',
    Regular_User: 'Client User',
  };
  return (role && map[role as UserRole]) ?? role ?? 'User';
}

// ─── Shared UI primitives ─────────────────────────────────────────────────────

interface ActionCardProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  description: string;
}

function ActionCard({ href, icon, label, description }: ActionCardProps) {
  return (
    <CardLink href={href} padding="md" className="bg-ivory hover:bg-primary-50">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
          {icon}
        </div>
        <div>
          <p className="font-semibold text-secondary-900">{label}</p>
          <p className="text-sm text-secondary-500">{description}</p>
        </div>
      </div>
    </CardLink>
  );
}

interface ComingSoonCardProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  sprint: number;
}

function ComingSoonCard({ icon, label, description, sprint }: ComingSoonCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border-2 border-secondary-100 bg-ivory p-4 opacity-50">
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-secondary-100 text-secondary-400">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-secondary-500">{label}</p>
        <p className="text-sm text-secondary-400">{description}</p>
        <p className="mt-0.5 text-xs font-medium text-secondary-400">
          Coming Soon · Phase {sprint}
        </p>
      </div>
    </div>
  );
}

// ─── Role-specific dashboard panels ──────────────────────────────────────────

function AdminDashboard({ isAdmin }: { isAdmin: boolean }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/users"
            label="User Management"
            description="Invite and manage staff accounts"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/roles"
            label="Role Permissions"
            description="Configure module access rights"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            }
          />
          {isAdmin && (
            <>
              <ActionCard
                href="/dashboard/settings/audit-logs"
                label="Audit Logs"
                description="Review system activity trail"
                icon={
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                }
              />
              <ActionCard
                href="/dashboard/settings/branding"
                label="Branding"
                description="Customize platform appearance"
                icon={
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                    />
                  </svg>
                }
              />
              <ActionCard
                href="/dashboard/settings/email-templates"
                label="Email Templates"
                description="Manage notification templates"
                icon={
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                }
              />
            </>
          )}
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="Case Management"
            description="View and manage all EAP cases"
            sprint={4}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Accounts"
            description="Manage corporate client accounts"
            sprint={2}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Employees"
            description="Manage employee directory"
            sprint={3}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Reports"
            description="Utilization and analytics"
            sprint={7}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}

function CounselingDashboard({ isManager }: { isManager: boolean }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/change-password"
            label="Change Password"
            description="Update your login credentials"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="My Cases"
            description="View and manage assigned cases"
            sprint={4}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Sessions"
            description="Schedule and log counseling sessions"
            sprint={5}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Critical Cases"
            description="Monitor high-risk cases"
            sprint={6}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            }
          />
          {isManager && (
            <ComingSoonCard
              label="Reports"
              description="Counseling utilization reports"
              sprint={7}
              icon={
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function HotlineDashboard({ isManager }: { isManager: boolean }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/change-password"
            label="Change Password"
            description="Update your login credentials"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="Hotline Portal"
            description="Log and manage incoming calls"
            sprint={4}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Case Linking"
            description="Link calls to existing cases"
            sprint={4}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Quick Booking"
            description="Schedule appointments for callers"
            sprint={5}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
          />
          {isManager && (
            <ComingSoonCard
              label="Reports"
              description="Hotline activity and exception reports"
              sprint={7}
              icon={
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function AccountDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/change-password"
            label="Change Password"
            description="Update your login credentials"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="Accounts"
            description="Manage corporate client accounts"
            sprint={2}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Employees"
            description="Manage employee registrations"
            sprint={3}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Contracts"
            description="Track service agreements"
            sprint={3}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Reports"
            description="Account and utilization reports"
            sprint={7}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}

function TrainingDashboard({ isManager }: { isManager: boolean }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/change-password"
            label="Change Password"
            description="Update your login credentials"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="Training Programs"
            description="Manage and schedule training sessions"
            sprint={5}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Participant Management"
            description="Track enrollments and attendance"
            sprint={5}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Surveys"
            description="Post-training feedback and assessments"
            sprint={6}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            }
          />
          {isManager && (
            <ComingSoonCard
              label="Reports"
              description="Training utilization and outcomes"
              sprint={7}
              icon={
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function AccountingDashboard({ isManager }: { isManager: boolean }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/change-password"
            label="Change Password"
            description="Update your login credentials"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="Billing & Invoices"
            description="Generate and track client invoices"
            sprint={7}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Contracts"
            description="Review active service agreements"
            sprint={7}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Utilization Reports"
            description="Session and service usage data"
            sprint={7}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            }
          />
          {isManager && (
            <ComingSoonCard
              label="Financial Overview"
              description="Revenue and expense dashboard"
              sprint={7}
              icon={
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function EmployeeDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Available Now</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ActionCard
            href="/dashboard/settings/profile"
            label="My Profile"
            description="Update your account details"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            }
          />
          <ActionCard
            href="/dashboard/settings/change-password"
            label="Change Password"
            description="Update your login credentials"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
                />
              </svg>
            }
          />
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-secondary-900">Coming Soon</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ComingSoonCard
            label="Request Counseling"
            description="Submit a confidential EAP referral"
            sprint={4}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="My Sessions"
            description="View upcoming and past appointments"
            sprint={5}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Wellness Resources"
            description="Self-help tools and articles"
            sprint={6}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            }
          />
          <ComingSoonCard
            label="Surveys"
            description="Complete wellness and satisfaction surveys"
            sprint={6}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { user } = useAuthStore();
  const roleGroup = getRoleGroup(user?.role);
  const displayName = getRoleDisplayName(user?.role);
  const isAdminAccess = user?.roleEntity?.adminAccess === true;
  const firstName = user?.firstName ?? 'there';

  const headingMap: Record<RoleGroup, string> = {
    admin: 'Administrator Dashboard',
    counseling: 'EAP Counseling Dashboard',
    hotline: 'Hotline Portal',
    account: 'Account Management Dashboard',
    training: 'Training Services Dashboard',
    accounting: 'Accounting Dashboard',
    client: 'Employee Portal',
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-secondary-900 sm:text-3xl">
          {headingMap[roleGroup]}
        </h1>
        <p className="mt-1 text-secondary-500">
          Welcome back, <span className="font-medium text-secondary-700">{firstName}</span> ·{' '}
          <span className="text-sm">{displayName}</span>
        </p>
      </div>

      {/* Role-specific content */}
      {roleGroup === 'admin' && <AdminDashboard isAdmin={isAdminAccess} />}
      {roleGroup === 'counseling' && (
        <CounselingDashboard isManager={user?.role === 'EAPCounseling_Manager'} />
      )}
      {roleGroup === 'hotline' && (
        <HotlineDashboard isManager={user?.role === 'EAPIntakeSupport_Manager'} />
      )}
      {roleGroup === 'account' && <AccountDashboard />}
      {roleGroup === 'training' && (
        <TrainingDashboard isManager={user?.role === 'TrainingServices_Manager'} />
      )}
      {roleGroup === 'accounting' && (
        <AccountingDashboard isManager={user?.role === 'Accounting_Manager'} />
      )}
      {roleGroup === 'client' && <EmployeeDashboard />}
    </div>
  );
}
