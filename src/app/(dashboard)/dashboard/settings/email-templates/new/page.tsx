'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { MailyEditor } from '@/components/email-templates';
import type { EmailTemplateCategory } from '@/lib/services/email-templates';
import { emailTemplatesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { emailTemplateCreateSchema, type EmailTemplateCreateInput } from '@/lib/validators';

/** Convert a template name to UPPER_SNAKE_CASE code. */
function toTemplateCode(name: string): string {
  return name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export default function NewEmailTemplatePage() {
  const router = useRouter();
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isVisualMode, setIsVisualMode] = useState(false);
  const [designJson, setDesignJson] = useState<Record<string, unknown> | null>(null);

  const handleDesignChange = useCallback((json: Record<string, unknown>) => {
    setDesignJson(json);
  }, []);

  const handleActivateVisualEditor = useCallback(() => {
    setDesignJson({ type: 'doc', content: [{ type: 'paragraph' }] });
    setIsVisualMode(true);
  }, []);

  const handleDeactivateVisualEditor = useCallback(() => {
    setDesignJson(null);
    setIsVisualMode(false);
  }, []);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EmailTemplateCreateInput>({
    resolver: zodResolver(emailTemplateCreateSchema),
    mode: 'onTouched',
    defaultValues: { isActive: true, variables: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'variables' as never });

  const onSubmit = async (data: EmailTemplateCreateInput) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      const result = await emailTemplatesService.create({
        code: toTemplateCode(data.name),
        name: data.name,
        subject: data.subject,
        bodyHtml: data.bodyHtml,
        bodyText: data.bodyText || undefined,
        variables: data.variables?.filter(Boolean) ?? [],
        isActive: data.isActive ?? true,
        accountId: data.accountId || null,
        // category has a .default('account') in the Zod schema — always present
        category: (data.category ?? 'account') as EmailTemplateCategory,
        ...(designJson !== null && { designJson }),
      });
      addToast({
        type: 'success',
        title: 'Template created',
        message: `"${data.name}" has been saved.`,
      });
      router.push(`/dashboard/settings/email-templates/${result.data.data.id}/edit`);
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Create Email Template"
        description="Add a new automated email template"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Email Templates', href: '/dashboard/settings/email-templates' },
          { label: 'New' },
        ]}
      />

      {apiError && (
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-4">
          <p className="text-danger-600">{apiError}</p>
        </div>
      )}

      <form ref={formRef} onSubmit={handleSubmit(onSubmit, onValidationError)} noValidate>
        {/* Template Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Template Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input
                label="Template Name"
                placeholder="Welcome Email"
                required
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Email Subject"
                placeholder="Welcome to PowerVision EAP"
                required
                className="md:col-span-2"
                error={errors.subject?.message}
                {...register('subject')}
              />
              <NativeSelectField
                label="Category"
                hint="Groups templates in the library list"
                {...register('category')}
              >
                <option value="account">Account</option>
                <option value="otp">OTP</option>
                <option value="password">Password</option>
                <option value="session">Session</option>
                <option value="contract">Contract</option>
                <option value="license">License</option>
                <option value="critical_case">Critical Case</option>
              </NativeSelectField>
              <NativeSelectField
                label="Status"
                {...register('isActive', { setValueAs: (v) => v === 'true' || v === true })}
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </NativeSelectField>
              <Input
                label="Account ID (optional)"
                placeholder="Leave blank for global template"
                hint="UUID of account for account-specific templates"
                error={errors.accountId?.message}
                {...register('accountId')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Template Body */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Template Body</CardTitle>
              {isVisualMode ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDeactivateVisualEditor}
                >
                  Switch to HTML Editor
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleActivateVisualEditor}
                >
                  Use Visual Editor
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isVisualMode ? (
              <div className="space-y-4">
                <p className="text-sm text-secondary-500">
                  Rendered HTML is generated server-side by{' '}
                  <code className="font-mono">@maily-to/render</code> from the visual design below.
                </p>
                <MailyEditor defaultValue={designJson} onChange={handleDesignChange} />
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-700">
                    HTML Body <span className="text-danger-500">*</span>
                  </label>
                  <textarea
                    className="w-full rounded-xl border-2 border-secondary-200 bg-white p-3 font-mono text-sm text-ranger focus:border-primary-400 focus:outline-none"
                    rows={12}
                    placeholder="<p>Hello {{firstName}},</p>&#10;<p>Welcome to PowerVision EAP.</p>"
                    {...register('bodyHtml')}
                  />
                  {errors.bodyHtml && (
                    <p className="mt-1 text-xs text-danger-600">{errors.bodyHtml.message}</p>
                  )}
                  <p className="mt-1 text-xs text-secondary-400">
                    Use {'{{variableName}}'} for dynamic values. Scripts and event handlers are
                    stripped.
                  </p>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-700">
                    Plain Text Fallback (optional)
                  </label>
                  <textarea
                    className="w-full rounded-xl border-2 border-secondary-200 bg-white p-3 text-sm text-ranger focus:border-primary-400 focus:outline-none"
                    rows={4}
                    placeholder="Plain text version of the email..."
                    {...register('bodyText')}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Variables */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Template Variables</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-secondary-500">
              Document the variables used in this template (e.g., firstName, accountName).
            </p>
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-2">
                  <Input placeholder="variableName" {...register(`variables.${index}` as const)} />
                  <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => append('' as never)}>
                + Add Variable
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" asChild>
            <Link href="/dashboard/settings/email-templates">Cancel</Link>
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText="Creating...">
            Create Template
          </Button>
        </div>
      </form>
    </div>
  );
}
