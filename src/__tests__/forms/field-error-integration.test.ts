/**
 * Field-Error Integration Tests
 *
 * Statically verifies that the 8 migrated forms follow the RHF + zodResolver
 * pattern: inline errors from formState.errors, onValidationError on failed
 * submit, and reset() called in closeDialog / onSuccess.
 *
 * No rendering — source analysis only (same approach as form-consistency.test.ts).
 */

import * as fs from 'fs';
import * as path from 'path';

const APP_DIR = path.resolve(__dirname, '../../app');

function readPage(rel: string): string {
  return fs.readFileSync(path.join(APP_DIR, rel), 'utf-8');
}

// ── Full-page forms ────────────────────────────────────────────────────────────

describe('Providers Edit — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/providers/[id]/edit/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with zodResolver', () => {
    expect(src).toMatch(/useForm<EditProviderFormData>/);
    expect(src).toContain('zodResolver(editProviderFormSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
    expect(src).toContain('onValidationError()');
  });

  it('wires license errors from formErrors', () => {
    expect(src).toMatch(/formErrors\.licenses/);
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit pattern for form submit', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });

  it('uses useFieldArray for licenses', () => {
    expect(src).toContain('useFieldArray');
    expect(src).toContain("name: 'licenses'");
  });

  it('uses useFieldArray for educations and certifications', () => {
    expect(src).toContain("name: 'educations'");
    expect(src).toContain("name: 'certifications'");
  });
});

describe('Providers Sessions Log — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/providers/sessions/log/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with sessionLogFormSchema', () => {
    expect(src).toMatch(/useForm<SessionLogFormData>/);
    expect(src).toContain('zodResolver(sessionLogFormSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('wires error for sessionDate', () => {
    expect(src).toMatch(/formErrors\.sessionDate/);
  });

  it('wires error for sessionTime', () => {
    expect(src).toMatch(/formErrors\.sessionTime/);
  });

  it('wires error for sessionMode', () => {
    expect(src).toMatch(/formErrors\.sessionMode/);
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('shows caseIdError banner when no case selected', () => {
    expect(src).toContain('caseIdError');
    expect(src).toMatch(/caseIdError &&/);
  });

  it('uses handleSubmit pattern for form submit', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });
});

// ── Settings dialog forms ──────────────────────────────────────────────────────

describe('Settings Service Codes dialog — RHF pattern', () => {
  const src = readPage('(dashboard)/dashboard/settings/service-codes/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with serviceCodeSchema', () => {
    expect(src).toMatch(/useForm<ServiceCodeFormData>/);
    expect(src).toContain('zodResolver(serviceCodeSchema)');
  });

  it('wires name error from formErrors', () => {
    expect(src).toMatch(/formErrors\.name/);
  });

  it('wires category error from formErrors', () => {
    expect(src).toMatch(/formErrors\.category/);
  });

  it('calls reset() in closeDialog', () => {
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('reset()');
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit pattern for form submit', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });
});

describe('Settings Problem Categories dialog — RHF pattern', () => {
  const src = readPage('(dashboard)/dashboard/settings/problem-categories/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with problemCategorySchema', () => {
    expect(src).toMatch(/useForm<ProblemCategoryFormData>/);
    expect(src).toContain('zodResolver(problemCategorySchema)');
  });

  it('wires name error from formErrors', () => {
    expect(src).toMatch(/formErrors\.name/);
  });

  it('calls reset() in closeDialog', () => {
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('reset()');
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit pattern for form submit', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });
});

describe('Settings Reference Data dialog — RHF pattern', () => {
  const src = readPage('(dashboard)/dashboard/settings/reference-data/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with referenceItemSchema', () => {
    expect(src).toMatch(/useForm<ReferenceItemFormData>/);
    expect(src).toContain('zodResolver(referenceItemSchema)');
  });

  it('wires category error from formErrors', () => {
    expect(src).toMatch(/formErrors\.categoryName/);
  });

  it('wires label error from formErrors', () => {
    expect(src).toMatch(/formErrors\.label/);
  });

  it('calls reset() in closeDialog', () => {
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('reset()');
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });
});

describe('Critical Cases Assess page — RHF pattern', () => {
  const src = readPage('(dashboard)/dashboard/critical-cases/[id]/assess/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with riskScreeningSchema', () => {
    expect(src).toMatch(/useForm<RiskScreeningFormData>/);
    expect(src).toContain('zodResolver(riskScreeningSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('wires error for screeningNotes', () => {
    expect(src).toMatch(/formErrors\.screeningNotes/);
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit pattern for form submit', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });

  it('sends resolutionNotes (not notes) to review service call', () => {
    expect(src).toContain('resolutionNotes: data.screeningNotes');
    expect(src).not.toMatch(/notes: screeningNotes/);
  });
});

describe('Settings Source Triggers dialog — RHF pattern', () => {
  const src = readPage('(dashboard)/dashboard/settings/source-triggers/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm with sourceTriggerSchema', () => {
    expect(src).toMatch(/useForm<SourceTriggerFormData>/);
    expect(src).toContain('zodResolver(sourceTriggerSchema)');
  });

  it('wires name error from formErrors', () => {
    expect(src).toMatch(/formErrors\.name/);
  });

  it('calls reset() in closeDialog', () => {
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('reset()');
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit pattern for form submit', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });
});

// ── Sprint 3 full-page forms ────────────────────────────────────────────────────

describe('Employees Edit — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/employees/[id]/edit/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm<EmployeeInput> with zodResolver(employeeSchema)', () => {
    expect(src).toMatch(/useForm<EmployeeInput>/);
    expect(src).toContain('zodResolver(employeeSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit with onValidationError', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });
});

describe('Providers Availability — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/providers/[id]/availability/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm<WorkingHoursInput> with zodResolver(workingHoursSchema)', () => {
    expect(src).toMatch(/useForm<WorkingHoursInput>/);
    expect(src).toContain('zodResolver(workingHoursSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit with onValidationError', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });

  it('uses watch for isBlocked', () => {
    expect(src).toContain("watch('isBlocked')");
  });

  it('uses watch for isRecurring', () => {
    expect(src).toContain("watch('isRecurring')");
  });
});

describe('Providers Assignments — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/providers/[id]/assignments/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm<ServiceAssignmentInput> with zodResolver(serviceAssignmentSchema)', () => {
    expect(src).toMatch(/useForm<ServiceAssignmentInput>/);
    expect(src).toContain('zodResolver(serviceAssignmentSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit with onValidationError', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });
});

describe('Email Templates New — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/settings/email-templates/new/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm<EmailTemplateEditInput> with zodResolver(emailTemplateEditSchema)', () => {
    expect(src).toMatch(/useForm<EmailTemplateEditInput>/);
    expect(src).toContain('zodResolver(emailTemplateEditSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit with onValidationError', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });

  it('uses useFieldArray for variables', () => {
    expect(src).toContain('useFieldArray');
    expect(src).toContain("name: 'variables'");
  });
});

describe('Email Templates Edit — RHF + zodResolver pattern', () => {
  const src = readPage('(dashboard)/dashboard/settings/email-templates/[id]/edit/page.tsx');

  it('imports zodResolver', () => {
    expect(src).toContain("from '@hookform/resolvers/zod'");
  });

  it('uses useForm<EmailTemplateEditInput> with zodResolver(emailTemplateEditSchema)', () => {
    expect(src).toMatch(/useForm<EmailTemplateEditInput>/);
    expect(src).toContain('zodResolver(emailTemplateEditSchema)');
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('uses handleSubmit with onValidationError', () => {
    expect(src).toMatch(/handleSubmit[^(]*\([^)]*[Vv]alidationError/);
  });

  it('uses useFieldArray for variables', () => {
    expect(src).toContain('useFieldArray');
    expect(src).toContain("name: 'variables'");
  });

  it('watches bodyHtml', () => {
    expect(src).toContain("watch('bodyHtml')");
  });
});
