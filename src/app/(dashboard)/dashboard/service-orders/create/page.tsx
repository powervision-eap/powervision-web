'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  PageHeader,
  Input,
  Textarea,
  NativeSelectField,
} from '@/components/ui';
import { serviceOrdersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useModulePermissions } from '@/hooks/usePermission';
import { useFormValidation } from '@/hooks/use-form-validation';
import { serviceOrderSchema, type ServiceOrderInput } from '@/lib/validators';

const serviceTypes = [
  {
    id: 'training',
    name: 'Manager Training',
    description: 'Wellness training sessions for managers and supervisors',
    unit: 'session',
  },
  {
    id: 'webinar',
    name: 'Employee Webinar',
    description: 'Educational webinars on various wellness topics',
    unit: 'webinar',
  },
  {
    id: 'onsite',
    name: 'Onsite Support',
    description: 'On-location counseling or crisis support',
    unit: 'day',
  },
  {
    id: 'report',
    name: 'Custom Report',
    description: 'Customized utilization or analytics report',
    unit: 'report',
  },
  {
    id: 'assessment',
    name: 'Organizational Screening',
    description: 'Workplace wellness screening and recommendations',
    unit: 'assessment',
  },
  {
    id: 'orientation',
    name: 'EAP Orientation',
    description: 'New employee EAP orientation sessions',
    unit: 'session',
  },
];

export default function CreateServiceOrderPage() {
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const { canCreate } = useModulePermissions('org_services_portal');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ServiceOrderInput>({
    resolver: zodResolver(serviceOrderSchema),
    mode: 'onTouched',
    defaultValues: {
      priority: 'normal',
      quantity: 1,
    },
  });

  const selectedService = watch('service', '');
  const selectedServiceInfo = serviceTypes.find((s) => s.id === selectedService);

  const onSubmit = async (data: ServiceOrderInput) => {
    setIsSubmitting(true);
    setApiError(null);

    try {
      await serviceOrdersService.create({
        accountId: data.accountId,
        serviceCodeId: data.service,
        description: data.notes || undefined,
        scheduledDate: data.preferredDate || undefined,
      });
      addToast({
        type: 'success',
        title: 'Service order created',
        message: 'The service order has been created successfully.',
      });
      router.push('/dashboard/service-orders');
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Create Service Order"
        description="Request a special service for an account"
        breadcrumbs={[
          { label: 'Service Orders', href: '/dashboard/service-orders' },
          { label: 'Create' },
        ]}
      />

      {apiError && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Account Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent>
            <NativeSelectField
              label="Select Account"
              required
              error={errors.accountId?.message}
              {...register('accountId')}
            >
              <option value="">Choose an account</option>
              <option value="acme">Acme Corporation</option>
              <option value="globex">Globex Industries</option>
              <option value="initech">Initech</option>
              <option value="umbrella">Umbrella Corp</option>
            </NativeSelectField>
          </CardContent>
        </Card>

        {/* Service Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Service Type</CardTitle>
          </CardHeader>
          <CardContent>
            {errors.service && (
              <p className="mb-3 text-sm text-danger-600">{errors.service.message}</p>
            )}
            <div className="space-y-3">
              {serviceTypes.map((service) => (
                <label
                  key={service.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-all duration-200 ${
                    selectedService === service.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-secondary-200 hover:border-primary-200'
                  }`}
                >
                  <input
                    type="radio"
                    value={service.id}
                    checked={selectedService === service.id}
                    onChange={(e) => setValue('service', e.target.value)}
                    className="mt-1"
                    required
                  />
                  <div>
                    <p className="font-medium text-secondary-900">{service.name}</p>
                    <p className="text-sm text-secondary-500">{service.description}</p>
                    <p className="mt-1 text-xs text-secondary-400">Billed per {service.unit}</p>
                  </div>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Service Details */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Service Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label={`Quantity (${selectedServiceInfo?.unit ?? 'units'})`}
                type="number"
                min="1"
                required
                error={errors.quantity?.message}
                {...register('quantity')}
              />
              <Input label="Preferred Date" type="date" {...register('preferredDate')} />
              <div className="md:col-span-2">
                <NativeSelectField
                  label="Priority"
                  error={errors.priority?.message}
                  {...register('priority')}
                >
                  <option value="normal">Normal</option>
                  <option value="high">High - Expedited Processing</option>
                  <option value="urgent">Urgent - ASAP</option>
                </NativeSelectField>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Additional Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                label="Description / Requirements"
                rows={4}
                placeholder="Describe the service requirements, target audience, specific topics to cover, etc."
                error={errors.notes?.message}
                {...register('notes')}
              />
              <div>
                <label className="mb-2 block text-sm font-medium text-secondary-700">
                  Contact for This Order
                </label>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Input placeholder="Contact name" />
                  <Input type="email" placeholder="Contact email" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/service-orders">Cancel</Link>
          </Button>
          {canCreate && (
            <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
              Create Service Order
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
