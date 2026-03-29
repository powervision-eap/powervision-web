/**
 * Form Consistency Tests
 *
 * These tests verify that ALL 40 form pages in the codebase follow the
 * standard form validation pattern: useFormValidation hook for toast + scroll.
 *
 * Instead of rendering each page (which requires complex mocks), we
 * statically analyze the source files to verify the hook is wired.
 * This catches regressions when someone creates a new form or removes the hook.
 */

import * as fs from 'fs';
import * as path from 'path';

const APP_DIR = path.resolve(__dirname, '../../app');

/** Recursively find all page.tsx files under a directory */
function findPages(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findPages(fullPath));
    } else if (entry.name === 'page.tsx') {
      results.push(fullPath);
    }
  }
  return results;
}

/** Check if a page file contains form-like patterns */
function isFormPage(content: string): boolean {
  return (
    content.includes('useForm') ||
    content.includes('handleSubmit') ||
    content.includes('<form') ||
    content.includes('onSubmit')
  );
}

/** Check if a page has required field validation that can fail */
function hasValidation(content: string): boolean {
  return (
    content.includes('isFormValid') ||
    content.includes('Missing fields') ||
    content.includes('fieldErrors') ||
    content.includes('errors.') ||
    content.includes('onValidationError') ||
    content.includes('zodResolver') ||
    (content.includes('required') && content.includes('error={'))
  );
}

describe('Form Consistency — all 40 forms', () => {
  const allPages = findPages(APP_DIR);
  const formPages = allPages
    .map((p) => ({ path: p, content: fs.readFileSync(p, 'utf-8') }))
    .filter((p) => isFormPage(p.content));

  it('should find exactly 40 form pages', () => {
    // Count bumped 42 → 43: settings/integrations/outlook/page.tsx refactored from
    // raw useState inputs to useForm + Zod + useFormValidation (GAP-S3-04).
    // Count bumped 43 → 44: settings/roles/page.tsx converted to RHF + Zod (GAP-004).
    // Count bumped 44 → 43: settings/integrations/outlook/page.tsx converted to a
    // Count bumped 43 → 42: providers/[id]/availability/page.tsx rewritten to weekly
    // calendar grid using controlled state instead of useForm/RHF.
    // read-only status page (app-level auth active — OAuth form removed, S3 calendar).
    // Count bumped 42 → 43: accounts/[id]/page.tsx now has Edit Billing Info dialog form.
    // Count bumped 42 → 40: providers/new/page.tsx and providers/[id]/edit/page.tsx
    // both delegate all form logic to ProviderForm component — the thin page shells
    // contain no RHF patterns, so they no longer match the isFormPage heuristic.
    // ProviderForm.tsx is verified independently in field-error-integration.test.ts.
    expect(formPages.length).toBe(40);
  });

  describe('useFormValidation hook wiring', () => {
    const formsWithValidation = formPages.filter((p) => hasValidation(p.content));

    it('should have at least 28 forms with validation', () => {
      // ~28-32 forms have validation, rest are search/filter/display/OTP
      expect(formsWithValidation.length).toBeGreaterThanOrEqual(28);
    });

    test.each(formsWithValidation.map((p) => [p.path.replace(APP_DIR, ''), p.content]))(
      '%s uses useFormValidation hook',
      (_relPath, content) => {
        expect(content).toContain('useFormValidation');
      },
    );

    test.each(formsWithValidation.map((p) => [p.path.replace(APP_DIR, ''), p.content]))(
      '%s has formRef attached to <form>',
      (_relPath, content) => {
        // Must have ref={formRef} or ref={someFormRef} on a <form> tag
        expect(content).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
      },
    );
  });

  describe('isLoading button pattern', () => {
    test.each(formPages.map((p) => [p.path.replace(APP_DIR, ''), p.content]))(
      '%s does NOT use disabled={isSubmitting} on submit buttons',
      (_relPath, content) => {
        // disabled={isSubmitting} is the old pattern — should use isLoading prop
        // Exception: disabled={isSaving} on Cancel buttons is intentional
        const submitDisabled = content.match(/disabled=\{isSubmitting\}/g) || [];
        expect(submitDisabled.length).toBe(0);
      },
    );
  });

  describe('noValidate on form tags', () => {
    const pagesWithFormTag = formPages.filter((p) => p.content.includes('<form'));

    test.each(pagesWithFormTag.map((p) => [p.path.replace(APP_DIR, ''), p.content]))(
      '%s has noValidate on <form> tag',
      (_relPath, content) => {
        // Every <form> should have noValidate to disable browser validation
        const formTags = content.match(/<form[^>]*>/g) || [];
        for (const tag of formTags) {
          expect(tag).toContain('noValidate');
        }
      },
    );
  });

  describe('Dialog-based forms pass error props to inputs', () => {
    const dialogPages: [string, string][] = [
      ['Service Codes', '(dashboard)/dashboard/settings/service-codes/page.tsx'],
      ['Problem Categories', '(dashboard)/dashboard/settings/problem-categories/page.tsx'],
      ['Reference Data', '(dashboard)/dashboard/settings/reference-data/page.tsx'],
      ['Source Triggers', '(dashboard)/dashboard/settings/source-triggers/page.tsx'],
    ];

    test.each(dialogPages)('%s dialog form has at least one error= prop', (label, relativePath) => {
      const filepath = path.join(APP_DIR, relativePath);
      if (!fs.existsSync(filepath)) return; // skip missing files
      const content = fs.readFileSync(filepath, 'utf-8');
      // Dialog forms must pass error props to at least one field inside their <form>
      // Check raw source — prettier may split across lines, so also test a flattened version.
      // The \s* after { handles prettier-inserted whitespace/newlines.
      const flat = content.replace(/\n\s*/g, ' ');
      const hasErrorProp =
        /error=\{\s*formErrors\./.test(content) ||
        /error=\{.*[Ee]rror.*\.message/.test(content) ||
        /error=\{\s*errors\./.test(content) ||
        /error=\{\s*formErrors\./.test(flat);
      if (!hasErrorProp) {
        throw new Error(
          `[GAP-FRM-002] ${label} dialog form missing error= props on inputs. ` +
            `Add error={formErrors.fieldName?.message} to required inputs in the dialog <form>.`,
        );
      }
    });
  });

  describe('RHF forms use onValidationError', () => {
    const rhfForms = formPages.filter(
      (p) => p.content.includes('useForm<') || p.content.includes('useForm('),
    );

    test.each(rhfForms.map((p) => [p.path.replace(APP_DIR, ''), p.content]))(
      '%s passes onValidationError to handleSubmit',
      (_relPath, content) => {
        // RHF forms should use handleSubmit(onSubmit, onValidationError)
        // Some pages alias handleSubmit (e.g. handleSubmitScope) and onValidationError
        // (e.g. onEditValidationError), so match any *ValidationError in a submit call
        expect(content).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
      },
    );
  });
});
