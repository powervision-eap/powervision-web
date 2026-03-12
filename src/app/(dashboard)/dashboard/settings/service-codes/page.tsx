'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Input,
  Textarea,
  NativeSelectField,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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

  // Controlled form state for the dialog (uses FormData approach, keep simple)
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formBillable, setFormBillable] = useState(true);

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

  const openDialog = (sc: ServiceCode | null) => {
    setEditingCode(sc);
    setFormCode(sc?.code ?? '');
    setFormName(sc?.name ?? '');
    setFormCategory(sc?.category ?? '');
    setFormDescription(sc?.description ?? '');
    setFormEmail(sc?.requestProcessorEmail ?? '');
    setFormBillable(sc ? sc.isBillable : true);
    setShowAddDialog(true);
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingCode(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data = {
        code: formCode,
        name: formName,
        description: formDescription || undefined,
        category: formCategory,
        requestProcessorEmail: formEmail || undefined,
        isBillable: formBillable,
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
      closeDialog();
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
        actions={<Button onClick={() => openDialog(null)}>+ Add Service Code</Button>}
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
      <Card className="border-2 border-secondary-100 bg-white">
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
                          onClick={() => openDialog(sc)}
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
      <Dialog
        open={showAddDialog}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>{editingCode ? 'Edit Service Code' : 'Add Service Code'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <Input
              label="Code"
              required
              maxLength={20}
              readOnly={!!editingCode}
              value={formCode}
              onChange={(e) => setFormCode(e.target.value)}
            />
            <Input
              label="Name"
              required
              maxLength={100}
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
            <NativeSelectField
              label="Category"
              required
              value={formCategory}
              onChange={(e) => setFormCategory(e.target.value)}
            >
              <option value="">Select category...</option>
              <option value="counseling">Counseling</option>
              <option value="training">Training</option>
              <option value="webinar">Webinar</option>
              <option value="coaching">Coaching</option>
              <option value="consultation">Consultation</option>
              <option value="assessment">Assessment</option>
              <option value="other">Other</option>
            </NativeSelectField>
            <Textarea
              label="Description"
              maxLength={500}
              rows={3}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
            />
            <Input
              label="Request Processor Email"
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isBillable"
                checked={formBillable}
                onChange={(e) => setFormBillable(e.target.checked)}
                className="rounded-lg"
              />
              <label htmlFor="isBillable" className="text-sm text-secondary-900">
                Billable
              </label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : editingCode ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
