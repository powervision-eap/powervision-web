/**
 * Field-Error Integration Tests
 *
 * Statically verifies that the 5 fixed forms follow the submitted-state +
 * computed-errors pattern so every required field shows a red inline error,
 * scrolls to the first error, and shows the standard "Missing required fields"
 * toast on submit.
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

describe('Providers Edit — submitted state + computed errors', () => {
  const src = readPage('(dashboard)/dashboard/providers/[id]/edit/page.tsx');

  it('declares submitted state', () => {
    expect(src).toMatch(/const \[submitted, setSubmitted\] = useState\(false\)/);
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
    expect(src).toContain('onValidationError()');
  });

  it('sets submitted=true in handleSubmit before validation check', () => {
    // setSubmitted(true) must appear before the hasErrors/onValidationError block
    const submitIdx = src.indexOf('setSubmitted(true)');
    const errorIdx = src.indexOf('onValidationError()');
    expect(submitIdx).toBeGreaterThan(-1);
    expect(errorIdx).toBeGreaterThan(-1);
    expect(submitIdx).toBeLessThan(errorIdx);
  });

  it('wires providerTypeError to the provider_type ReferenceSelect', () => {
    expect(src).toContain('providerTypeError');
    expect(src).toMatch(/error=\{providerTypeError\}/);
  });

  it('wires licenseNumberError to the License Number Input', () => {
    expect(src).toContain('licenseNumberError');
    expect(src).toMatch(/error=\{index === 0 \? licenseNumberError/);
  });

  it('wires licenseTypeError to the License Type ReferenceSelect', () => {
    expect(src).toContain('licenseTypeError');
    expect(src).toMatch(/error=\{index === 0 \? licenseTypeError/);
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('gates providerTypeError with submitted && pattern', () => {
    // Errors must only activate after the user hits submit (submitted && guard)
    expect(src).toMatch(/submitted && !providerType/);
  });
});

describe('Providers Sessions Log — submitted state + computed errors', () => {
  const src = readPage('(dashboard)/dashboard/providers/sessions/log/page.tsx');

  it('declares submitted state', () => {
    expect(src).toMatch(/const \[submitted, setSubmitted\] = useState\(false\)/);
  });

  it('uses onValidationError (not scrollToFirstError) for failed submit', () => {
    expect(src).toContain('onValidationError');
    expect(src).not.toContain('scrollToFirstError');
  });

  it('sets submitted=true in handleSubmit before validation', () => {
    const submitIdx = src.indexOf('setSubmitted(true)');
    const errorIdx = src.indexOf('onValidationError()');
    expect(submitIdx).toBeGreaterThan(-1);
    expect(errorIdx).toBeGreaterThan(-1);
    expect(submitIdx).toBeLessThan(errorIdx);
  });

  it('shows caseIdError banner', () => {
    expect(src).toContain('caseIdError');
    expect(src).toMatch(/caseIdError &&/);
  });

  it('wires sessionDateError to Session Date Input', () => {
    expect(src).toContain('sessionDateError');
    expect(src).toMatch(/error=\{sessionDateError\}/);
  });

  it('wires sessionTimeError to Session Time Input', () => {
    expect(src).toContain('sessionTimeError');
    expect(src).toMatch(/error=\{sessionTimeError\}/);
  });

  it('wires sessionModeError to Modality ReferenceSelect', () => {
    expect(src).toContain('sessionModeError');
    expect(src).toMatch(/error=\{sessionModeError\}/);
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('gates session errors with submitted && pattern', () => {
    // All session field errors must be conditional on submitted state
    expect(src).toMatch(/submitted && !sessionDate/);
    expect(src).toMatch(/submitted && !sessionTime/);
    expect(src).toMatch(/submitted && !sessionMode/);
  });
});

// ── Settings dialog forms ──────────────────────────────────────────────────────

describe('Settings Service Codes dialog — dialogSubmitted state', () => {
  const src = readPage('(dashboard)/dashboard/settings/service-codes/page.tsx');

  it('declares dialogSubmitted state', () => {
    expect(src).toMatch(/const \[dialogSubmitted, setDialogSubmitted\] = useState\(false\)/);
  });

  it('sets dialogSubmitted(true) in handleSubmit before isFormValid check', () => {
    const setIdx = src.indexOf('setDialogSubmitted(true)');
    const checkIdx = src.indexOf('if (!isFormValid)');
    expect(setIdx).toBeGreaterThan(-1);
    expect(checkIdx).toBeGreaterThan(-1);
    expect(setIdx).toBeLessThan(checkIdx);
  });

  it('resets dialogSubmitted in closeDialog', () => {
    // setDialogSubmitted(false) must appear inside closeDialog
    expect(src).toContain('setDialogSubmitted(false)');
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('setDialogSubmitted(false)');
  });

  it('wires nameError to Name Input (includes duplicate check)', () => {
    expect(src).toContain('nameError');
    expect(src).toMatch(/error=\{nameError\}/);
  });

  it('wires categoryError to Category NativeSelectField', () => {
    expect(src).toContain('categoryError');
    expect(src).toMatch(/error=\{categoryError\}/);
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('gates nameError and categoryError with dialogSubmitted && pattern', () => {
    // Errors must only activate after dialog submit (dialogSubmitted && guard)
    expect(src).toMatch(/dialogSubmitted && !formName/);
    expect(src).toMatch(/dialogSubmitted && !formCategory/);
  });
});

describe('Settings Problem Categories dialog — dialogSubmitted state', () => {
  const src = readPage('(dashboard)/dashboard/settings/problem-categories/page.tsx');

  it('declares dialogSubmitted state', () => {
    expect(src).toMatch(/const \[dialogSubmitted, setDialogSubmitted\] = useState\(false\)/);
  });

  it('sets dialogSubmitted(true) in handleSubmit before isFormValid check', () => {
    const setIdx = src.indexOf('setDialogSubmitted(true)');
    const checkIdx = src.indexOf('if (!isFormValid)');
    expect(setIdx).toBeGreaterThan(-1);
    expect(checkIdx).toBeGreaterThan(-1);
    expect(setIdx).toBeLessThan(checkIdx);
  });

  it('resets dialogSubmitted in closeDialog', () => {
    expect(src).toContain('setDialogSubmitted(false)');
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('setDialogSubmitted(false)');
  });

  it('wires nameError to Name Input (includes duplicate check)', () => {
    expect(src).toContain('nameError');
    expect(src).toMatch(/error=\{nameError\}/);
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });
});

describe('Settings Reference Data dialog — dialogSubmitted state', () => {
  const src = readPage('(dashboard)/dashboard/settings/reference-data/page.tsx');

  it('declares dialogSubmitted state', () => {
    expect(src).toMatch(/const \[dialogSubmitted, setDialogSubmitted\] = useState\(false\)/);
  });

  it('sets dialogSubmitted(true) in handleSubmit before isFormValid check', () => {
    const setIdx = src.indexOf('setDialogSubmitted(true)');
    const checkIdx = src.indexOf('if (!isFormValid)');
    expect(setIdx).toBeGreaterThan(-1);
    expect(checkIdx).toBeGreaterThan(-1);
    expect(setIdx).toBeLessThan(checkIdx);
  });

  it('resets dialogSubmitted in closeDialog', () => {
    expect(src).toContain('setDialogSubmitted(false)');
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('setDialogSubmitted(false)');
  });

  it('wires categoryError to Category Input', () => {
    expect(src).toContain('categoryError');
    expect(src).toMatch(/error=\{categoryError\}/);
  });

  it('wires labelError to Name/Label Input', () => {
    expect(src).toContain('labelError');
    expect(src).toMatch(/error=\{labelError\}/);
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });
});

describe('Critical Cases Assess page — submitted state + computed errors', () => {
  const src = readPage('(dashboard)/dashboard/critical-cases/[id]/assess/page.tsx');

  it('declares submitted state', () => {
    expect(src).toMatch(/const \[submitted, setSubmitted\] = useState\(false\)/);
  });

  it('calls onValidationError on failed submit', () => {
    expect(src).toContain('onValidationError');
    expect(src).toContain('onValidationError()');
  });

  it('sets submitted=true in handleSubmit before validation check', () => {
    const submitIdx = src.indexOf('setSubmitted(true)');
    const errorIdx = src.indexOf('onValidationError()');
    expect(submitIdx).toBeGreaterThan(-1);
    expect(errorIdx).toBeGreaterThan(-1);
    expect(submitIdx).toBeLessThan(errorIdx);
  });

  it('declares notesError computed from submitted && !screeningNotes.trim()', () => {
    expect(src).toMatch(/submitted && !screeningNotes\.trim\(\)/);
  });

  it('wires notesError to Screening Notes Textarea', () => {
    expect(src).toContain('notesError');
    expect(src).toMatch(/error=\{notesError\}/);
  });

  it('has formRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });

  it('sends resolutionNotes (not notes) to review service call', () => {
    expect(src).toContain('resolutionNotes: screeningNotes');
    expect(src).not.toMatch(/notes: screeningNotes/);
  });
});

describe('Settings Source Triggers dialog — dialogSubmitted state', () => {
  const src = readPage('(dashboard)/dashboard/settings/source-triggers/page.tsx');

  it('declares dialogSubmitted state', () => {
    expect(src).toMatch(/const \[dialogSubmitted, setDialogSubmitted\] = useState\(false\)/);
  });

  it('sets dialogSubmitted(true) in handleSubmit before isFormValid check', () => {
    const setIdx = src.indexOf('setDialogSubmitted(true)');
    const checkIdx = src.indexOf('if (!isFormValid)');
    expect(setIdx).toBeGreaterThan(-1);
    expect(checkIdx).toBeGreaterThan(-1);
    expect(setIdx).toBeLessThan(checkIdx);
  });

  it('resets dialogSubmitted in closeDialog', () => {
    expect(src).toContain('setDialogSubmitted(false)');
    const closeDialogBody = src.slice(
      src.indexOf('const closeDialog'),
      src.indexOf('const closeDialog') + 200,
    );
    expect(closeDialogBody).toContain('setDialogSubmitted(false)');
  });

  it('wires nameError to Name Input (includes duplicate check)', () => {
    expect(src).toContain('nameError');
    expect(src).toMatch(/error=\{nameError\}/);
  });

  it('has dialogFormRef attached to <form>', () => {
    expect(src).toMatch(/ref=\{.*[Ff]orm[Rr]ef/);
  });
});
