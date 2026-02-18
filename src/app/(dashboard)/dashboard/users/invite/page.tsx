'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Input,
} from '@/components/ui';
import { useToast } from '@/stores/ui-store';
import { usersService, rolesService, Role } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

const departments = ['Clinical', 'Operations', 'Support', 'IT', 'HR', 'Finance'];

const fallbackRoles = [
  { id: 'admin', name: 'Admin', description: 'Full system access and user management' },
  { id: 'manager', name: 'Manager', description: 'Oversee operations and view reports' },
  { id: 'coordinator', name: 'Coordinator', description: 'Manage cases and scheduling' },
  { id: 'provider', name: 'Provider', description: 'Access assigned cases and log sessions' },
  { id: 'hotline', name: 'Hotline', description: 'Handle incoming calls and register employees' },
];

export default function InviteUserPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [roles, setRoles] =
    useState<{ id: string; name: string; description: string | null }[]>(fallbackRoles);
  const { addToast } = useToast();
  const router = useRouter();

  useEffect(() => {
    async function fetchRoles() {
      try {
        const response = await rolesService.list();
        if (response.data.data.length > 0) {
          setRoles(
            response.data.data.map((r: Role) => ({
              id: r.id,
              name: r.name,
              description: r.description,
            })),
          );
        }
      } catch {
        // Use fallback roles
      }
    }
    fetchRoles();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await usersService.create({
        firstName,
        lastName,
        email,
        roleId: selectedRole,
        password: crypto.randomUUID().slice(0, 16),
      } as Parameters<typeof usersService.create>[0]);
      addToast({
        type: 'success',
        title: 'Invitation sent',
        message: `An invitation has been sent to ${email}.`,
      });
      router.push('/dashboard/users');
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Failed to create user',
        message: getErrorMessage(err),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Invite User"
        description="Send an invitation to a new team member"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Users', href: '/dashboard/users' },
          { label: 'Invite' },
        ]}
      />

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>User Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="First Name"
                placeholder="John"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
              <div className="md:col-span-2">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="john.doe@powervision.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Role & Permissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {roles.map((role) => (
                <label
                  key={role.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-all duration-200 ${
                    selectedRole === role.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-secondary-200 hover:border-primary-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role.id}
                    checked={selectedRole === role.id}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="mt-1"
                    required
                  />
                  <div>
                    <p className="font-medium text-secondary-900">{role.name}</p>
                    <p className="text-sm text-secondary-500">{role.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Department */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Department</CardTitle>
          </CardHeader>
          <CardContent>
            <select
              className="w-full rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              required
            >
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept} value={dept.toLowerCase()}>
                  {dept}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        {/* Optional Message */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Personal Message (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full resize-none rounded-xl border-2 border-secondary-200 px-4 py-3 transition-all duration-200 focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              rows={3}
              placeholder="Add a personal welcome message to the invitation email..."
            />
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between">
          <Button variant="outline" asChild>
            <Link href="/dashboard/users">Cancel</Link>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending Invite...' : 'Send Invitation'}
          </Button>
        </div>
      </form>
    </div>
  );
}
