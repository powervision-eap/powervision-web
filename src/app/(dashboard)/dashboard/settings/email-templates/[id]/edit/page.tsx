'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Input,
  Textarea,
  Badge,
  PageHeader,
  NativeSelectField,
} from '@/components/ui';
import { MailyEditor } from '@/components/email-templates';
import { emailTemplatesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';
import { useToast } from '@/stores/ui-store';
import { useFormValidation } from '@/hooks/use-form-validation';
import { emailTemplateEditSchema, type EmailTemplateEditInput } from '@/lib/validators';

export default function EditEmailTemplatePage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToast } = useToast();
  const { formRef, onValidationError } = useFormValidation();

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewVariables, setPreviewVariables] = useState<Record<string, string>>({});
  const [detectedVars, setDetectedVars] = useState<string[]>([]);
  /**
   * Holds the live TipTap JSON for Maily-based templates.
   * Non-null only when the template has a designJson stored, OR the user has
   * opted into the visual editor via the mode toggle.
   * NULL = legacy HTML textarea mode.
   */
  const [currentDesignJson, setCurrentDesignJson] = useState<Record<string, unknown> | null>(null);
  /**
   * true  = visual editor (Maily) is active
   * false = raw HTML textarea is active (default for legacy templates)
   */
  const [isVisualMode, setIsVisualMode] = useState(false);
  const [showSwitchWarning, setShowSwitchWarning] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<EmailTemplateEditInput>({
    resolver: zodResolver(emailTemplateEditSchema),
    mode: 'onTouched',
    defaultValues: { isActive: true, variables: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'variables' as never });
  const bodyHtml = watch('bodyHtml');
  const watchedVariables = watch('variables');

  useEffect(() => {
    let cancelled = false;
    const fetchTemplate = async () => {
      try {
        const res = await emailTemplatesService.getById(id);
        if (!cancelled) {
          const t = res.data.data;
          reset({
            name: t.name,
            subject: t.subject,
            bodyHtml: t.bodyHtml,
            bodyText: t.bodyText ?? '',
            headerHtml: t.headerHtml ?? '',
            footerHtml: t.footerHtml ?? '',
            variables: t.variables ?? [],
            isActive: t.isActive,
            accountId: t.accountId ?? '',
            category: t.category,
            designJson: t.designJson ?? undefined,
          });
          // Populate Maily state for visual-editor templates
          if (t.designJson !== null && t.designJson !== undefined) {
            setCurrentDesignJson(t.designJson);
            setIsVisualMode(true);
          }
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setApiError(getErrorMessage(err));
          setIsLoading(false);
        }
      }
    };
    void fetchTemplate();
    return () => {
      cancelled = true;
    };
  }, [id, reset]);

  // Auto-detect {{variables}} from body HTML
  useEffect(() => {
    if (!bodyHtml) return;
    const matches = [...bodyHtml.matchAll(/\{\{(\w+)\}\}/g)]
      .map((m) => m[1])
      .filter((v): v is string => v !== undefined);
    const unique = [...new Set(matches)];
    setDetectedVars(unique);
    setPreviewVariables((prev) => {
      const updated = { ...prev };
      unique.forEach((v) => {
        if (!(v in updated)) updated[v] = `[${v}]`;
      });
      return updated;
    });
  }, [bodyHtml]);

  /**
   * Called by MailyEditor whenever the visual design changes (debounced).
   * Stores the new TipTap JSON in local state so it's available on submit.
   */
  const handleDesignChange = useCallback((json: Record<string, unknown>) => {
    setCurrentDesignJson(json);
  }, []);

  /** Switch from HTML textarea → Maily visual editor. */
  const handleActivateVisualEditor = useCallback(() => {
    // Initialize with an empty Maily document so the editor is ready to use.
    // Existing HTML content is NOT automatically converted — Maily uses TipTap
    // JSON, not raw HTML. The user composes from scratch in the visual editor.
    setCurrentDesignJson({ type: 'doc', content: [{ type: 'paragraph' }] });
    setIsVisualMode(true);
    setShowSwitchWarning(false);
  }, []);

  /** Switch back to HTML textarea from Maily visual editor. */
  const handleDeactivateVisualEditor = useCallback(() => {
    // Clear designJson so the backend falls back to bodyHtml on the next save.
    setCurrentDesignJson(null);
    setIsVisualMode(false);
  }, []);

  const onSubmit = async (data: EmailTemplateEditInput) => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      await emailTemplatesService.update(id, {
        name: data.name,
        subject: data.subject,
        bodyHtml: data.bodyHtml,
        bodyText: data.bodyText || undefined,
        headerHtml: data.headerHtml || undefined,
        footerHtml: data.footerHtml || undefined,
        variables: data.variables?.filter(Boolean) ?? [],
        isActive: data.isActive ?? true,
        accountId: data.accountId || null,
        // Send updated designJson for Maily templates; omit for legacy HTML templates
        ...(currentDesignJson !== null && { designJson: currentDesignJson }),
      });
      addToast({
        type: 'success',
        title: 'Template updated',
        message: `"${data.name}" has been saved.`,
      });
      router.push('/dashboard/settings/email-templates');
    } catch (err) {
      setApiError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreview = async () => {
    setIsPreviewing(true);
    try {
      const res = await emailTemplatesService.preview(id, previewVariables);
      setPreviewHtml(res.data.data.html);
    } catch (err) {
      addToast({ type: 'error', title: 'Preview failed', message: getErrorMessage(err) });
    } finally {
      setIsPreviewing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-secondary-200" />
        <div className="h-64 animate-pulse rounded-2xl bg-secondary-100" />
        <div className="h-96 animate-pulse rounded-2xl bg-secondary-100" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Edit Email Template"
        description="Update template content and preview rendering"
        breadcrumbs={[
          { label: 'Settings', href: '/dashboard/settings' },
          { label: 'Email Templates', href: '/dashboard/settings/email-templates' },
          { label: 'Edit' },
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
                required
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                label="Email Subject"
                required
                className="md:col-span-2"
                error={errors.subject?.message}
                {...register('subject')}
              />
              <NativeSelectField
                label="Status"
                {...register('isActive', { setValueAs: (v) => v === 'true' || v === true })}
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </NativeSelectField>
              <Input
                label="Account ID (optional)"
                hint="Leave blank for global template"
                error={errors.accountId?.message}
                {...register('accountId')}
              />
            </div>
          </CardContent>
        </Card>

        {/* Template Body — toggles between Maily visual editor and raw HTML */}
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
                  onClick={() => setShowSwitchWarning(true)}
                >
                  Use Visual Editor
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {/* Confirmation banner before switching to visual editor */}
            {showSwitchWarning && !isVisualMode && (
              <div className="mb-4 rounded-xl border-2 border-warning-200 bg-warning-50 p-4">
                <p className="text-warning-800 mb-3 text-sm font-medium">
                  Switch to Visual Editor?
                </p>
                <p className="mb-3 text-sm text-warning-700">
                  The visual editor uses a drag-and-drop canvas — your existing HTML won&apos;t be
                  imported automatically. You&apos;ll start from a blank canvas. The current HTML is
                  preserved and will be used as fallback if you switch back.
                </p>
                <div className="flex gap-2">
                  <Button type="button" size="sm" onClick={handleActivateVisualEditor}>
                    Yes, use Visual Editor
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSwitchWarning(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {isVisualMode ? (
              /* ── Maily visual editor path ─────────────────────────────────────── */
              <div className="space-y-4">
                <p className="text-sm text-secondary-500">
                  Rendered HTML is generated server-side by{' '}
                  <code className="font-mono">@maily-to/render</code> from the visual design below.
                </p>
                <MailyEditor
                  defaultValue={currentDesignJson}
                  variables={(watchedVariables ?? []).filter(Boolean)}
                  onChange={handleDesignChange}
                />
              </div>
            ) : (
              /* ── HTML editor path ─────────────────────────────────────────────── */
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-700">
                    HTML Body <span className="text-danger-500">*</span>
                  </label>
                  <textarea
                    className="w-full rounded-xl border-2 border-secondary-200 bg-white p-3 font-mono text-sm text-ranger focus:border-primary-400 focus:outline-none"
                    rows={14}
                    {...register('bodyHtml')}
                  />
                  {errors.bodyHtml && (
                    <p className="mt-1 text-xs text-danger-600">{errors.bodyHtml.message}</p>
                  )}
                  {detectedVars.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="text-xs text-secondary-400">Detected variables:</span>
                      {detectedVars.map((v) => (
                        <Badge key={v} variant="info" size="sm">{`{{${v}}}`}</Badge>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-secondary-700">
                    Plain Text Fallback (optional)
                  </label>
                  <textarea
                    className="w-full rounded-xl border-2 border-secondary-200 bg-white p-3 text-sm text-ranger focus:border-primary-400 focus:outline-none"
                    rows={4}
                    {...register('bodyText')}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Header & Footer */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Header &amp; Footer</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-secondary-500">
              Optional HTML overrides injected before and after the template body. Leave blank to
              use the system default header/footer. Use{' '}
              <code className="rounded bg-secondary-100 px-1 py-0.5 text-xs">
                {'{{companyLogo}}'}
              </code>{' '}
              to auto-insert the account&apos;s logo URL.
            </p>
            <div className="space-y-4">
              <Textarea
                label="Custom Header HTML"
                hint="Rendered above the body. Use {{companyLogo}} to embed account branding."
                {...register('headerHtml')}
                error={errors.headerHtml?.message}
                textareaSize="sm"
              />
              <Textarea
                label="Custom Footer HTML"
                hint="Rendered below the body. Suitable for disclaimers and unsubscribe text."
                {...register('footerHtml')}
                error={errors.footerHtml?.message}
                textareaSize="sm"
              />
            </div>
          </CardContent>
        </Card>

        {/* Variables */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Template Variables</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-sm text-secondary-500">
              Document the variables used in this template.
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
          <Button type="submit" isLoading={isSubmitting} loadingText="Saving...">
            Save Changes
          </Button>
        </div>
      </form>

      {/* Preview Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Preview</CardTitle>
            <Button variant="outline" size="sm" onClick={handlePreview} disabled={isPreviewing}>
              {isPreviewing ? 'Rendering...' : 'Render Preview'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {detectedVars.length > 0 && (
            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {detectedVars.map((v) => (
                <Input
                  key={v}
                  label={v}
                  value={previewVariables[v] ?? ''}
                  onChange={(e) =>
                    setPreviewVariables((prev) => ({ ...prev, [v]: e.target.value }))
                  }
                  placeholder={`Sample value for {{${v}}}`}
                />
              ))}
            </div>
          )}
          {previewHtml ? (
            <iframe
              srcDoc={previewHtml}
              className="h-96 w-full rounded-xl border-2 border-secondary-200"
              sandbox="allow-same-origin"
              title="Email preview"
            />
          ) : (
            <p className="py-8 text-center text-sm text-secondary-400">
              Click &ldquo;Render Preview&rdquo; to see how the template looks.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
