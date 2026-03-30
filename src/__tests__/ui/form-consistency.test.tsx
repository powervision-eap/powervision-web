/**
 * Form Consistency Tests — Sprint 1 & Sprint 2
 *
 * Verifies that ALL form-related UI components follow the PowerVision
 * design system rules:
 *
 * CHECKLIST (itemised):
 * ─────────────────────────────────────────────────────────────────────
 * [FC-01] Input fields use bg-white (form inputs need white bg to contrast with ivory cards)
 * [FC-02] Input fields render required asterisk (*) when required=true
 * [FC-03] Input fields display error message when error prop is set
 * [FC-04] Input fields set aria-invalid="true" when error prop is set
 * [FC-05] Input fields use border-danger-400 (error variant) when error is set
 * [FC-06] Select triggers use bg-white (form inputs need white bg to contrast with ivory cards)
 * [FC-07] Textarea uses bg-white (form inputs need white bg to contrast with ivory cards)
 * [FC-08] NativeSelect uses bg-white (form inputs need white bg to contrast with ivory cards)
 * [FC-09] PhoneInput uses bg-white (form inputs need white bg to contrast with ivory cards)
 * [FC-10] scrollToFirstError finds aria-invalid elements
 * [FC-11] scrollToFirstError falls back to :invalid native elements
 * [FC-12] useFormValidation shows standardised error toast
 * [FC-13] Input default background is ivory in all states (default, error, success)
 * [FC-14] Textarea sets aria-invalid when error prop is set
 * [FC-15] NativeSelect sets aria-invalid when error prop is set
 * [FC-16] All form inputs use noValidate on the form element
 * [FC-17] Cards/containers keep bg-ivory (not changed to bg-white)
 * ─────────────────────────────────────────────────────────────────────
 *
 * Sprint 1 forms: Login, Forgot Password, Reset Password, Set Password,
 *                 Invite User, Change Password, Profile, Roles
 * Sprint 2 forms: Accounts (new/edit), Contracts (new/edit), POCs,
 *                 Providers (new/edit), Sessions Log, Program Scope,
 *                 Headcount, Service Codes, Problem Categories,
 *                 Reference Data, Source Triggers
 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */

import React from 'react';
import { render, screen, act } from '@testing-library/react';
// ─── UI Components ───────────────────────────────────────────────────
import { Input, Label } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NativeSelectField } from '@/components/ui/native-select';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';

// ─── Hooks ───────────────────────────────────────────────────────────
import { useFormValidation } from '@/hooks/use-form-validation';
import { useScrollToError } from '@/hooks/use-scroll-to-error';

// ─── Source code scanning imports ────────────────────────────────────
import fs from 'fs';
import path from 'path';

// ─── Mock toast store ────────────────────────────────────────────────
const mockAddToast = jest.fn();
jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({
    addToast: mockAddToast,
    error: (title: string, message: string) => {
      mockAddToast({ type: 'error', title, message });
    },
  }),
}));

// ─── Helper: render a hook in a test component ──────────────────────
function HookRenderer({
  hook,
  onResult,
}: {
  hook: () => Record<string, unknown>;
  onResult: (result: Record<string, unknown>) => void;
}) {
  const result = hook();
  React.useEffect(() => {
    onResult(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

// =====================================================================
// SECTION 1: Input Component — [FC-01] through [FC-05], [FC-13]
// =====================================================================
describe('[FC-01–05, FC-13] Input component', () => {
  afterEach(() => jest.clearAllMocks());

  it('[FC-01] renders with bg-white background by default', () => {
    render(<Input name="test" placeholder="Test" />);
    const input = screen.getByPlaceholderText('Test');
    expect(input.className).toContain('bg-white');
    expect(input.className).not.toContain('bg-ivory');
  });

  it('[FC-13] uses bg-white in error state', () => {
    render(<Input name="test" placeholder="Test" error="Required" />);
    const input = screen.getByPlaceholderText('Test');
    expect(input.className).toContain('bg-white');
    expect(input.className).not.toContain('bg-ivory');
  });

  it('[FC-13] uses bg-white in success state', () => {
    render(<Input name="test" placeholder="Test" variant="success" />);
    const input = screen.getByPlaceholderText('Test');
    expect(input.className).toContain('bg-white');
    expect(input.className).not.toContain('bg-ivory');
  });

  it('[FC-02] renders required asterisk (*) when required=true and label is set', () => {
    render(<Input name="test" label="Email" required />);
    const asterisk = document.querySelector('.text-danger-500');
    expect(asterisk).toBeInTheDocument();
    expect(asterisk?.textContent).toBe('*');
  });

  it('[FC-02] does NOT render asterisk when required is not set', () => {
    render(<Input name="test" label="Optional" />);
    const asterisk = document.querySelector('.text-danger-500');
    expect(asterisk).toBeNull();
  });

  it('[FC-03] displays error message when error prop is set', () => {
    render(<Input name="test" error="First name is required" />);
    expect(screen.getByText('First name is required')).toBeInTheDocument();
  });

  it('[FC-03] does NOT display error when error prop is undefined', () => {
    render(<Input name="test" placeholder="Test" />);
    expect(screen.queryByText(/is required/i)).toBeNull();
  });

  it('[FC-04] sets aria-invalid="true" when error is set', () => {
    render(<Input name="test" placeholder="Test" error="Error!" />);
    const input = screen.getByPlaceholderText('Test');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('[FC-04] does NOT set aria-invalid when no error', () => {
    render(<Input name="test" placeholder="Test" />);
    const input = screen.getByPlaceholderText('Test');
    expect(input).not.toHaveAttribute('aria-invalid');
  });

  it('[FC-05] uses error variant border when error is set', () => {
    render(<Input name="test" placeholder="Test" error="Error!" />);
    const input = screen.getByPlaceholderText('Test');
    expect(input.className).toContain('border-danger-400');
  });
});

// =====================================================================
// SECTION 2: Select Component — [FC-06]
// =====================================================================
describe('[FC-06] Select trigger', () => {
  it('renders with bg-white background', () => {
    render(
      <Select>
        <SelectTrigger data-testid="select-trigger">
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">A</SelectItem>
        </SelectContent>
      </Select>,
    );
    const trigger = screen.getByTestId('select-trigger');
    expect(trigger.className).toContain('bg-white');
    expect(trigger.className).not.toContain('bg-ivory');
  });
});

// =====================================================================
// SECTION 3: Textarea — [FC-07], [FC-14]
// =====================================================================
describe('[FC-07, FC-14] Textarea component', () => {
  it('[FC-07] renders with bg-white background', () => {
    render(<Textarea name="notes" placeholder="Notes" />);
    const textarea = screen.getByPlaceholderText('Notes');
    expect(textarea.className).toContain('bg-white');
    expect(textarea.className).not.toContain('bg-ivory');
  });

  it('[FC-07] keeps bg-white in error state', () => {
    render(<Textarea name="notes" placeholder="Notes" error="Required" />);
    const textarea = screen.getByPlaceholderText('Notes');
    expect(textarea.className).toContain('bg-white');
    expect(textarea.className).not.toContain('bg-ivory');
  });

  it('[FC-14] sets aria-invalid when error is set', () => {
    render(<Textarea name="notes" placeholder="Notes" error="Required" />);
    const textarea = screen.getByPlaceholderText('Notes');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('[FC-14] does NOT set aria-invalid when no error', () => {
    render(<Textarea name="notes" placeholder="Notes" />);
    const textarea = screen.getByPlaceholderText('Notes');
    expect(textarea).not.toHaveAttribute('aria-invalid');
  });
});

// =====================================================================
// SECTION 4: NativeSelect — [FC-08], [FC-15]
// =====================================================================
describe('[FC-08, FC-15] NativeSelect component', () => {
  it('[FC-08] renders with bg-white background', () => {
    const { container } = render(
      <NativeSelectField name="role" label="Role" required>
        <option value="">Select</option>
        <option value="admin">Admin</option>
      </NativeSelectField>,
    );
    const select = container.querySelector('select');
    expect(select?.className).toContain('bg-white');
    expect(select?.className).not.toContain('bg-ivory');
  });

  it('[FC-15] sets aria-invalid when error is set', () => {
    const { container } = render(
      <NativeSelectField name="role" label="Role" error="Required" required>
        <option value="">Select</option>
      </NativeSelectField>,
    );
    const select = container.querySelector('select');
    expect(select).toHaveAttribute('aria-invalid', 'true');
  });

  it('[FC-15] does NOT set aria-invalid when no error', () => {
    const { container } = render(
      <NativeSelectField name="role" label="Role" required>
        <option value="">Select</option>
      </NativeSelectField>,
    );
    const select = container.querySelector('select');
    expect(select).not.toHaveAttribute('aria-invalid');
  });
});

// =====================================================================
// SECTION 5: scrollToFirstError — [FC-10], [FC-11]
// =====================================================================
describe('[FC-10, FC-11] scrollToFirstError', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // scrollIntoView is not implemented in jsdom
    Element.prototype.scrollIntoView = jest.fn();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('[FC-10] finds and scrolls to aria-invalid element', () => {
    let hookResult: ReturnType<typeof useScrollToError> | null = null;

    render(
      <>
        <HookRenderer
          hook={useScrollToError}
          onResult={(r) => {
            hookResult = r as ReturnType<typeof useScrollToError>;
          }}
        />
      </>,
    );

    // Manually create a form with an aria-invalid input
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.setAttribute('aria-invalid', 'true');
    input.name = 'email';
    const wrapper = document.createElement('div');
    wrapper.className = 'w-full';
    wrapper.appendChild(input);
    form.appendChild(wrapper);
    document.body.appendChild(form);

    // Wire formRef
    Object.defineProperty(hookResult!.formRef, 'current', {
      value: form,
      writable: true,
    });

    act(() => {
      hookResult!.scrollToFirstError();
      jest.advanceTimersByTime(100);
    });

    expect(input.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });

    document.body.removeChild(form);
  });

  it('[FC-11] falls back to :invalid native elements when no aria-invalid found', () => {
    let hookResult: ReturnType<typeof useScrollToError> | null = null;

    render(
      <HookRenderer
        hook={useScrollToError}
        onResult={(r) => {
          hookResult = r as ReturnType<typeof useScrollToError>;
        }}
      />,
    );

    // Create form with a required but empty native input (no aria-invalid)
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.required = true;
    input.name = 'firstName';
    input.value = ''; // empty → :invalid
    form.appendChild(input);
    document.body.appendChild(form);

    Object.defineProperty(hookResult!.formRef, 'current', {
      value: form,
      writable: true,
    });

    act(() => {
      hookResult!.scrollToFirstError();
      jest.advanceTimersByTime(100);
    });

    expect(input.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center',
    });

    document.body.removeChild(form);
  });
});

// =====================================================================
// SECTION 6: useFormValidation — [FC-12]
// =====================================================================
describe('[FC-12] useFormValidation', () => {
  it('shows standardised error toast with correct message', () => {
    let hookResult: ReturnType<typeof useFormValidation> | null = null;

    render(
      <HookRenderer
        hook={useFormValidation}
        onResult={(r) => {
          hookResult = r as ReturnType<typeof useFormValidation>;
        }}
      />,
    );

    act(() => {
      hookResult!.onValidationError();
    });

    expect(mockAddToast).toHaveBeenCalledWith({
      type: 'error',
      title: 'Missing required fields',
      message: 'Please fill in all required fields marked with an asterisk.',
    });
  });
});

// =====================================================================
// SECTION 7: Source Code Scanning — [FC-01, FC-06–09, FC-17]
//
// These tests scan the actual source files to enforce that form
// input components use bg-white (form inputs need white bg to contrast with ivory cards).
// =====================================================================
describe('Source code scanning — bg-white required in form inputs', () => {
  const uiDir = path.resolve(__dirname, '../../components/ui');

  // Helper: read file and return lines matching a pattern
  const grepFile = (filename: string, pattern: RegExp): string[] => {
    const filepath = path.join(uiDir, filename);
    if (!fs.existsSync(filepath)) return [];
    const content = fs.readFileSync(filepath, 'utf-8');
    return content.split('\n').filter((line) => pattern.test(line));
  };

  it('[FC-01] input.tsx base class uses bg-white for form inputs', () => {
    const whiteLines = grepFile('input.tsx', /bg-white/);
    // Form inputs MUST use bg-white to contrast against ivory cards/page
    expect(whiteLines.length).toBeGreaterThan(0);
    const ivoryLines = grepFile('input.tsx', /bg-ivory/);
    expect(ivoryLines).toHaveLength(0);
  });

  it('[FC-06] select.tsx trigger class uses bg-white for form inputs', () => {
    const content = fs.readFileSync(path.join(uiDir, 'select.tsx'), 'utf-8');
    // The selectTriggerVariants base class should have bg-white
    const triggerMatch = content.match(/selectTriggerVariants[\s\S]*?cva\(\s*['"]([^'"]+)['"]/);
    expect(triggerMatch?.[1]).toContain('bg-white');
    expect(triggerMatch?.[1]).not.toContain('bg-ivory');
  });

  it('[FC-07] textarea.tsx base class uses bg-white for form inputs', () => {
    const whiteLines = grepFile('textarea.tsx', /bg-white/);
    expect(whiteLines.length).toBeGreaterThan(0);
    const ivoryLines = grepFile('textarea.tsx', /bg-ivory/);
    expect(ivoryLines).toHaveLength(0);
  });

  it('[FC-08] native-select.tsx base class uses bg-white for form inputs', () => {
    const whiteLines = grepFile('native-select.tsx', /bg-white/);
    expect(whiteLines.length).toBeGreaterThan(0);
    const ivoryLines = grepFile('native-select.tsx', /bg-ivory/);
    expect(ivoryLines).toHaveLength(0);
  });

  it('[FC-09] phone-input.tsx input element uses bg-white for form inputs', () => {
    const whiteLines = grepFile('phone-input.tsx', /bg-white/);
    expect(whiteLines.length).toBeGreaterThan(0);
    const ivoryLines = grepFile('phone-input.tsx', /bg-ivory/);
    expect(ivoryLines).toHaveLength(0);
  });

  it('[FC-17] card.tsx correctly keeps bg-ivory for containers', () => {
    const ivoryLines = grepFile('card.tsx', /bg-ivory/);
    // Cards SHOULD use bg-ivory — this is correct design system usage
    expect(ivoryLines.length).toBeGreaterThan(0);
  });
});

// =====================================================================
// SECTION 8: Sprint 1–3 Form Pages — no bg-ivory on inline input elements
//
// Scans every form page source file to verify that no inline input
// elements use bg-ivory (the violation). Form inputs MUST use bg-white
// to contrast against ivory cards/containers.
// Cards, radio buttons, tabs, toggles, dialogs, and display spans are excluded.
// =====================================================================
describe('Sprint 1 & 2 form pages — no bg-ivory on inline input elements', () => {
  const appDir = path.resolve(__dirname, '../../app');

  /**
   * Returns lines from a file that have bg-ivory on what looks like
   * an input element (has border-2 + px-N + text-sm, or is a textarea,
   * input, select element with bg-ivory).
   * Excludes: Card, dialog, table, tab, badge, toggle, switch, display spans, containers
   */
  const findIvoryInputLines = (filepath: string): string[] => {
    if (!fs.existsSync(filepath)) return [];
    const content = fs.readFileSync(filepath, 'utf-8');
    return content.split('\n').filter((line) => {
      if (!line.includes('bg-ivory')) return false;
      // Skip known non-input patterns
      if (/Card|card\.tsx|CardContent|CardHeader/i.test(line)) return false;
      if (/dialog|Dialog|shadow-2xl|backdrop/i.test(line)) return false;
      if (/divide|badge|toast|tabs|table|toggle|switch|nav/i.test(line)) return false;
      if (/after:bg-ivory|bg-ivory\/|data-\[state/.test(line)) return false;
      if (/rounded-full bg-ivory.*shadow/.test(line)) return false; // toggle thumb
      if (/<span.*bg-ivory/.test(line)) return false; // display spans
      if (/rounded-2xl.*bg-ivory.*p-[456]/.test(line)) return false; // dialog/modal containers
      if (/dropdown|popover|Popover|z-50.*overflow.*bg-ivory/i.test(line)) return false; // dropdown panels
      if (/flex-1 overflow-hidden bg-ivory/.test(line)) return false; // layout overflow container
      if (/hover:border-secondary-300'\)$/.test(line.trim())) return false; // display container
      // Check if it looks like an input element
      const isInputLike =
        /border-2.*bg-ivory.*px-[2-4].*text-sm/.test(line) ||
        /cursor-text.*bg-ivory/.test(line) ||
        /overflow-hidden.*rounded.*border.*bg-ivory.*transition/.test(line) ||
        /<input.*bg-ivory/.test(line) ||
        /<select.*bg-ivory/.test(line) ||
        /<textarea.*bg-ivory/.test(line) ||
        /font-mono.*bg-ivory.*focus:/.test(line);
      return isInputLike;
    });
  };

  // ── Sprint 1 Forms ──
  const sprint1Forms: [string, string][] = [
    ['Login', '(auth)/login/page.tsx'],
    ['Forgot Password', '(auth)/forgot-password/page.tsx'],
    ['Reset Password', '(auth)/reset-password/page.tsx'],
    ['Set Password', '(auth)/set-password/page.tsx'],
    ['Invite User', '(dashboard)/dashboard/users/invite/page.tsx'],
    ['Change Password', '(dashboard)/dashboard/settings/change-password/page.tsx'],
    ['Profile', '(dashboard)/dashboard/settings/profile/page.tsx'],
    ['Roles', '(dashboard)/dashboard/settings/roles/page.tsx'],
  ];

  // ── Sprint 2 Forms ──
  const sprint2Forms: [string, string][] = [
    ['Accounts — New', '(dashboard)/dashboard/accounts/new/page.tsx'],
    ['Accounts — Edit', '(dashboard)/dashboard/accounts/[id]/edit/page.tsx'],
    ['Accounts — Detail', '(dashboard)/dashboard/accounts/[id]/page.tsx'],
    ['Accounts — Contracts', '(dashboard)/dashboard/accounts/[id]/contracts/page.tsx'],
    [
      'Accounts — Contract Edit',
      '(dashboard)/dashboard/accounts/[id]/contracts/[contractId]/edit/page.tsx',
    ],
    ['Accounts — POCs', '(dashboard)/dashboard/accounts/[id]/pocs/page.tsx'],
    ['Accounts — Program Scope', '(dashboard)/dashboard/accounts/[id]/program-scope/page.tsx'],
    ['Accounts — Headcount', '(dashboard)/dashboard/accounts/[id]/headcount/page.tsx'],
    ['Providers — New', '(dashboard)/dashboard/providers/new/page.tsx'],
    ['Providers — Edit', '(dashboard)/dashboard/providers/[id]/edit/page.tsx'],
    ['Providers — Sessions Log', '(dashboard)/dashboard/providers/sessions/log/page.tsx'],
    ['Settings — Service Codes', '(dashboard)/dashboard/settings/service-codes/page.tsx'],
    ['Settings — Problem Categories', '(dashboard)/dashboard/settings/problem-categories/page.tsx'],
    ['Settings — Reference Data', '(dashboard)/dashboard/settings/reference-data/page.tsx'],
    ['Settings — Source Triggers', '(dashboard)/dashboard/settings/source-triggers/page.tsx'],
    ['Users List (edit dialog)', '(dashboard)/dashboard/users/page.tsx'],
  ];

  // ── Sprint 3 Forms ──
  const sprint3Forms: [string, string][] = [
    ['Case Notes', '(dashboard)/dashboard/providers/cases/[id]/notes/page.tsx'],
    ['Critical Case Assess', '(dashboard)/dashboard/critical-cases/[id]/assess/page.tsx'],
    ['Hotline Search', '(dashboard)/dashboard/hotline/search/page.tsx'],
    ['Outlook Integration', '(dashboard)/dashboard/settings/integrations/outlook/page.tsx'],
  ];

  describe('Sprint 1', () => {
    it.each(sprint1Forms)('%s — no bg-ivory on inline input elements', (_label, relativePath) => {
      const filepath = path.join(appDir, relativePath);
      const violations = findIvoryInputLines(filepath);
      expect(violations).toHaveLength(0);
    });
  });

  describe('Sprint 2', () => {
    it.each(sprint2Forms)('%s — no bg-ivory on inline input elements', (_label, relativePath) => {
      const filepath = path.join(appDir, relativePath);
      const violations = findIvoryInputLines(filepath);
      if (violations.length > 0) {
        // Print the violation lines for easy debugging
        const detail = violations.map((l) => l.trim().slice(0, 120)).join('\n  ');
        throw new Error(`Found ${violations.length} bg-white input line(s):\n  ${detail}`);
      }
    });
  });

  describe('Sprint 3', () => {
    it.each(sprint3Forms)('%s — no bg-ivory on inline input elements', (_label, relativePath) => {
      const filepath = path.join(appDir, relativePath);
      const violations = findIvoryInputLines(filepath);
      if (violations.length > 0) {
        const detail = violations.map((l) => l.trim().slice(0, 120)).join('\n  ');
        throw new Error(`Found ${violations.length} bg-white input line(s):\n  ${detail}`);
      }
    });
  });
});

// =====================================================================
// SECTION 9: Sprint 1 & 2 Form Pages — useFormValidation wiring
//
// Ensures every form page that has required fields also uses
// useFormValidation for scroll-to-first-error + error toast.
// =====================================================================
describe('Sprint 1 & 2 form pages — useFormValidation wiring', () => {
  const appDir = path.resolve(__dirname, '../../app');

  const allForms: [string, string][] = [
    // Sprint 1
    ['Login', '(auth)/login/page.tsx'],
    ['Forgot Password', '(auth)/forgot-password/page.tsx'],
    ['Reset Password', '(auth)/reset-password/page.tsx'],
    ['Set Password', '(auth)/set-password/page.tsx'],
    ['Invite User', '(dashboard)/dashboard/users/invite/page.tsx'],
    ['Change Password', '(dashboard)/dashboard/settings/change-password/page.tsx'],
    // Sprint 2
    ['Accounts — New', '(dashboard)/dashboard/accounts/new/page.tsx'],
    ['Accounts — Edit', '(dashboard)/dashboard/accounts/[id]/edit/page.tsx'],
    ['Accounts — Contracts', '(dashboard)/dashboard/accounts/[id]/contracts/page.tsx'],
    [
      'Accounts — Contract Edit',
      '(dashboard)/dashboard/accounts/[id]/contracts/[contractId]/edit/page.tsx',
    ],
    ['Accounts — POCs', '(dashboard)/dashboard/accounts/[id]/pocs/page.tsx'],
    ['Accounts — Program Scope', '(dashboard)/dashboard/accounts/[id]/program-scope/page.tsx'],
    ['Accounts — Headcount', '(dashboard)/dashboard/accounts/[id]/headcount/page.tsx'],
    ['Providers — New', '(dashboard)/dashboard/providers/new/page.tsx'],
    ['Providers — Edit', '(dashboard)/dashboard/providers/[id]/edit/page.tsx'],
    ['Providers — Sessions Log', '(dashboard)/dashboard/providers/sessions/log/page.tsx'],
    ['Users List (edit dialog)', '(dashboard)/dashboard/users/page.tsx'],
    // Sprint 3
    ['Case Notes', '(dashboard)/dashboard/providers/cases/[id]/notes/page.tsx'],
    ['Critical Case Assess', '(dashboard)/dashboard/critical-cases/[id]/assess/page.tsx'],
    ['Hotline Search', '(dashboard)/dashboard/hotline/search/page.tsx'],
    // Outlook Integration page is intentionally excluded — it is now a read-only status
    // page with no user-facing form (app-level auth replaced the OAuth config form in S3).
  ];

  // Pages that delegate their form to a shared component file.
  // The test checks the component file instead of the page file.
  const sharedFormComponents: Record<string, string> = {
    '(dashboard)/dashboard/providers/new/page.tsx': path.join(
      appDir,
      '..',
      '..',
      'components',
      'providers',
      'ProviderProfile.tsx',
    ),
    '(dashboard)/dashboard/providers/[id]/edit/page.tsx': path.join(
      appDir,
      '..',
      '..',
      'components',
      'providers',
      'ProviderProfile.tsx',
    ),
  };

  it.each(allForms)('%s — imports useFormValidation', (_label, relativePath) => {
    const overridePath = sharedFormComponents[relativePath];
    const filepath = overridePath ?? path.join(appDir, relativePath);
    if (!fs.existsSync(filepath)) return; // skip if file doesn't exist
    const content = fs.readFileSync(filepath, 'utf-8');
    // Must import and use useFormValidation
    expect(content).toContain('useFormValidation');
  });

  it.each(allForms)('%s — uses noValidate on form element', (_label, relativePath) => {
    const overridePath = sharedFormComponents[relativePath];
    const filepath = overridePath ?? path.join(appDir, relativePath);
    if (!fs.existsSync(filepath)) return;
    const content = fs.readFileSync(filepath, 'utf-8');
    if (content.includes('<form')) {
      expect(content).toContain('noValidate');
    }
  });
});

// =====================================================================
// SECTION 10: Label component — required asterisk
// =====================================================================
describe('Label component', () => {
  it('renders children text correctly', () => {
    render(<Label>Email Address</Label>);
    expect(screen.getByText('Email Address')).toBeInTheDocument();
  });
});
