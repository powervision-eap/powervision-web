'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Button,
  Badge,
  PageHeader,
  Input,
} from '@/components/ui';
import { serviceCodesService, ServiceCode } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';

export default function ServiceCodesPage() {
  const { addToast } = useToast();
  const [serviceCodes, setServiceCodes] = useState<ServiceCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingCode, setEditingCode] = useState<ServiceCode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function fetchData() {
      try {
        const res = await serviceCodesService.list({ page: 1, limit: 100 });
        if (!cancelled) setServiceCodes(res.data.data);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    void fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    try {
      const data = {
        code: formData.get('code') as string,
        name: formData.get('name') as string,
        description: (formData.get('description') as string) || undefined,
        category: formData.get('category') as string,
        requestProcessorEmail: (formData.get('requestProcessorEmail') as string) || undefined,
        isBillable: formData.get('isBillable') === 'on',
        isActive: true,
      };

      if (editingCode) {
        const res = await serviceCodesService.update(editingCode.id, data);
        setServiceCodes((prev) =>
          prev.map((sc) => (sc.id === editingCode.id ? res.data.data : sc)),
        );
        addToast({ type: 'success', title: 'Updated', message: 'Service code updated.' });
      } else {
        const res = await serviceCodesService.create(data);
        setServiceCodes((prev) => [...prev, res.data.data]);
        addToast({ type: 'success', title: 'Created', message: 'Service code created.' });
      }
      setShowAddDialog(false);
      setEditingCode(null);
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleArchive = async (id: string) => {
    if (!confirm('Archive this service code?')) return;
    try {
      await serviceCodesService.archive(id);
      setServiceCodes((prev) => prev.filter((sc) => sc.id !== id));
      addToast({ type: 'success', title: 'Archived', message: 'Service code archived.' });
    } catch (err) {
      addToast({ type: 'error', title: 'Error', message: getErrorMessage(err) });
    }
  };

  const filteredCodes = serviceCodes.filter(
    (sc) =>
      sc.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sc.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-auburn">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Codes"
        description="Manage EAP service type codes used in program scope"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Service Codes' },
        ]}
        actions={
          <Button
            onClick={() => {
              setEditingCode(null);
              setShowAddDialog(true);
            }}
          >
            + Add Service Code
          </Button>
        }
      />

      {/* Search */}
      <div className="max-w-sm">
        <Input
          placeholder="Search by code, name or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="rounded-xl border-2 border-secondary-200"
        />
      </div>

      {/* Table */}
      <Card className="border-2 border-secondary-100 bg-ivory">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-secondary-100 bg-secondary-50">
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Name</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Category</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Billable</th>
                  <th className="px-4 py-3 text-left font-medium text-secondary-700">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-secondary-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCodes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-secondary-500">
                      No service codes found.
                    </td>
                  </tr>
                ) : (
                  filteredCodes.map((sc) => (
                    <tr key={sc.id} className="border-b border-secondary-100 hover:bg-secondary-50">
                      <td className="px-4 py-3 font-mono font-medium text-primary-600">
                        {sc.code}
                      </td>
                      <td className="px-4 py-3 text-ranger">{sc.name}</td>
                      <td className="px-4 py-3 text-secondary-600">{sc.category}</td>
                      <td className="px-4 py-3">
                        <Badge variant={sc.isBillable ? 'success' : 'secondary'}>
                          {sc.isBillable ? 'Yes' : 'No'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={sc.isActive ? 'success' : 'secondary'}>
                          {sc.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="mr-2"
                          onClick={() => {
                            setEditingCode(sc);
                            setShowAddDialog(true);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => void handleArchive(sc.id)}
                        >
                          Archive
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-lg border-2 border-secondary-200 bg-ivory">
            <CardHeader>
              <CardTitle>{editingCode ? 'Edit Service Code' : 'Add Service Code'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Code *
                  </label>
                  <Input
                    name="code"
                    defaultValue={editingCode?.code}
                    required
                    maxLength={20}
                    readOnly={!!editingCode}
                    className="rounded-xl border-2 border-secondary-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Name *
                  </label>
                  <Input
                    name="name"
                    defaultValue={editingCode?.name}
                    required
                    maxLength={100}
                    className="rounded-xl border-2 border-secondary-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Category *
                  </label>
                  <select
                    name="category"
                    defaultValue={editingCode?.category}
                    required
                    className="w-full rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm text-ranger"
                  >
                    <option value="">Select category...</option>
                    <option value="counseling">Counseling</option>
                    <option value="training">Training</option>
                    <option value="webinar">Webinar</option>
                    <option value="coaching">Coaching</option>
                    <option value="consultation">Consultation</option>
                    <option value="assessment">Assessment</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Description
                  </label>
                  <textarea
                    name="description"
                    defaultValue={editingCode?.description ?? ''}
                    maxLength={500}
                    rows={3}
                    className="w-full rounded-xl border-2 border-secondary-200 bg-ivory px-3 py-2 text-sm text-ranger"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-900">
                    Request Processor Email
                  </label>
                  <Input
                    name="requestProcessorEmail"
                    type="email"
                    defaultValue={editingCode?.requestProcessorEmail ?? ''}
                    className="rounded-xl border-2 border-secondary-200"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isBillable"
                    id="isBillable"
                    defaultChecked={editingCode ? editingCode.isBillable : true}
                    className="rounded-lg"
                  />
                  <label htmlFor="isBillable" className="text-sm text-secondary-900">
                    Billable
                  </label>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddDialog(false);
                      setEditingCode(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : editingCode ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
