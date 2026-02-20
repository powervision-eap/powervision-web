'use client';

import {
  Card,
  CardContent,
  Badge,
  PageHeader,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui';

const roleConfig: Record<
  string,
  { variant: 'default' | 'success' | 'warning' | 'info' | 'danger' | 'secondary' }
> = {
  super_admin: { variant: 'danger' },
  admin: { variant: 'danger' },
  manager: { variant: 'warning' },
  coordinator: { variant: 'info' },
  provider: { variant: 'success' },
  hotline: { variant: 'default' },
  hr_poc: { variant: 'info' },
  account_manager: { variant: 'warning' },
  scheduler: { variant: 'default' },
};

interface RoleDefinition {
  key: string;
  label: string;
  description: string;
}

const ROLES: RoleDefinition[] = [
  {
    key: 'super_admin',
    label: 'Super Admin',
    description: 'Full system access. Can manage users, roles, and all settings.',
  },
  {
    key: 'admin',
    label: 'Admin',
    description: 'Administrative access. Can manage users and system configuration.',
  },
  {
    key: 'manager',
    label: 'Manager',
    description: 'Operational oversight. Manages cases, employees, and reports.',
  },
  {
    key: 'coordinator',
    label: 'Coordinator',
    description: 'Case coordination. Manages cases and employee data.',
  },
  {
    key: 'provider',
    label: 'Provider',
    description: 'Counselor/provider access. Manages own sessions and cases.',
  },
  {
    key: 'hotline',
    label: 'Hotline',
    description: 'Hotline operations. Handles call logging and case intake.',
  },
  {
    key: 'hr_poc',
    label: 'HR POC',
    description: 'HR point of contact. Manages employee data for their account.',
  },
  {
    key: 'account_manager',
    label: 'Account Manager',
    description: 'Account management. Manages client accounts and reports.',
  },
  {
    key: 'scheduler',
    label: 'Scheduler',
    description: 'Scheduling access. Manages provider availability and session scheduling.',
  },
];

const MODULES = [
  'User Management',
  'Account Management',
  'Employee Management',
  'Cases',
  'Hotline',
  'Providers',
  'Scheduling',
  'Reports',
  'Settings',
  'Critical Cases',
] as const;

// Permission matrix: rows = modules (same order as MODULES), columns = roles (same order as ROLES)
const PERMISSION_MATRIX: boolean[][] = [
  // User Management:       SA     Admin  Mgr    Coord  Prov   Hotl   HR     AcctM  Sched
  /* User Management    */ [true, true, false, false, false, false, false, false, false],
  /* Account Management */ [true, true, true, false, false, false, true, true, false],
  /* Employee Management*/ [true, true, true, true, false, false, true, false, false],
  /* Cases              */ [true, true, true, true, true, true, false, false, false],
  /* Hotline            */ [true, true, true, false, false, true, false, false, false],
  /* Providers          */ [true, true, true, false, true, false, false, false, true],
  /* Scheduling         */ [true, true, true, false, true, false, false, false, true],
  /* Reports            */ [true, true, true, false, false, false, false, true, false],
  /* Settings           */ [true, true, false, false, false, false, false, false, false],
  /* Critical Cases     */ [true, true, true, true, true, true, false, false, false],
];

function getPermissionsForRole(roleIndex: number): string[] {
  const permissions: string[] = [];
  for (let i = 0; i < MODULES.length; i++) {
    if (PERMISSION_MATRIX[i]?.[roleIndex]) {
      permissions.push(MODULES[i] as string);
    }
  }
  return permissions;
}

export default function RolesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Role Management"
        description="View system roles and their associated permissions across modules."
        breadcrumbs={[{ label: 'Settings', href: '/dashboard/settings' }, { label: 'Roles' }]}
      />

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ROLES.map((role, roleIndex) => {
          const permissions = getPermissionsForRole(roleIndex);
          const config = roleConfig[role.key] ?? { variant: 'secondary' as const };

          return (
            <Card key={role.key}>
              <CardContent className="p-6">
                <div className="mb-3 flex items-center gap-3">
                  <h3 className="text-lg font-semibold text-secondary-900">{role.label}</h3>
                  <Badge variant={config.variant} size="sm">
                    {role.label}
                  </Badge>
                </div>
                <p className="mb-4 text-sm text-secondary-500">{role.description}</p>
                <div>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wider text-secondary-400">
                    Module Access
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {permissions.length > 0 ? (
                      permissions.map((perm) => (
                        <Badge key={perm} variant="secondary" size="sm">
                          {perm}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-secondary-400">No module access</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Permission Matrix */}
      <Card>
        <CardContent className="p-6">
          <h2 className="mb-4 text-lg font-semibold text-secondary-900">Permission Matrix</h2>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px] text-secondary-700">Module</TableHead>
                  {ROLES.map((role) => (
                    <TableHead
                      key={role.key}
                      className="min-w-[100px] text-center text-secondary-700"
                    >
                      <span className="text-xs">{role.label}</span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {MODULES.map((moduleName, moduleIndex) => (
                  <TableRow key={moduleName}>
                    <TableCell className="font-medium text-secondary-900">{moduleName}</TableCell>
                    {ROLES.map((role, roleIndex) => {
                      const hasAccess = PERMISSION_MATRIX[moduleIndex]?.[roleIndex];
                      return (
                        <TableCell key={role.key} className="text-center">
                          {hasAccess ? (
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-success-50 text-success-600">
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </span>
                          ) : (
                            <span className="text-secondary-300">&mdash;</span>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
