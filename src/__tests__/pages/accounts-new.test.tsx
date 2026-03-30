import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NewAccountPage from '@/app/(dashboard)/dashboard/accounts/new/page';
import { accountsService } from '@/lib/services';

// ── Shared mock state ──────────────────────────────────────────────────────────
// Variables prefixed with 'mock' are exempt from Jest's hoisting-scope restriction
// and can safely be referenced inside jest.mock() factory functions.
const mockPush = jest.fn();
const mockAddToast = jest.fn();
const mockErrorToast = jest.fn();

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => '/dashboard/accounts/new',
  // useSearchParams is required by NewAccountForm (wrapped in Suspense).
  // new URLSearchParams() satisfies ReadonlyURLSearchParams (.has, .getAll, .entries, …)
  // and returns null for any key by default — exercising the "Add Account" path.
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  accountsService: {
    create: jest.fn().mockResolvedValue({ data: { data: { id: 'new-1' } } }),
    list: jest.fn().mockResolvedValue({ data: { data: [] } }),
    checkCompanyCode: jest.fn().mockResolvedValue({ data: { available: true } }),
    // getById is called when preselectedParentId is set; mock it to prevent warnings.
    getById: jest
      .fn()
      .mockResolvedValue({ data: { data: { id: 'parent-1', name: 'Parent Corp' } } }),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockImplementation((category: string) => {
      if (category === 'account_type') {
        return Promise.resolve({
          data: {
            data: [
              { id: '1', value: 'private_company', label: 'Private Company', isActive: true },
              { id: '2', value: 'government_agency', label: 'Government Agency', isActive: true },
            ],
          },
        });
      }
      return Promise.reject(new Error('reference data not needed in unit tests'));
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({
    addToast: mockAddToast,
    success: jest.fn(),
    error: mockErrorToast,
    warning: jest.fn(),
    info: jest.fn(),
  }),
}));

// ── Typed mock references ──────────────────────────────────────────────────────
// clearAllMocks() clears call history only — mockResolvedValue implementations persist.
// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
const mockCreate = (accountsService as unknown as { create: jest.Mock }).create;
const mockCheckCompanyCode = (accountsService as unknown as { checkCompanyCode: jest.Mock })
  .checkCompanyCode;

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('NewAccountPage', () => {
  beforeEach(() => {
    // Clear call history between tests; mockResolvedValue implementations are preserved.
    jest.clearAllMocks();
    // Restore default: code is available (overridden in the "duplicate" test).
    mockCheckCompanyCode.mockResolvedValue({ data: { available: true } });
  });

  // ── Smoke tests ──────────────────────────────────────────────────────────────

  it('renders page header with "Add Account"', async () => {
    render(<NewAccountPage />);
    // 'Add Account' appears in both the h1 and the breadcrumb
    await waitFor(() => {
      expect(screen.getAllByText('Add Account').length).toBeGreaterThan(0);
      // useSearchParams().get() returns null → preselectedParentId is falsy → getById is never called.
      expect(accountsService.getById).not.toHaveBeenCalled();
    });
  });

  it('renders company name input (required)', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.getByLabelText(/company name/i)).toBeInTheDocument();
    });
  });

  it('renders submit button', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    });
  });

  it('renders cancel link pointing to /dashboard/accounts', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      const cancelLink = screen.getByRole('link', { name: /cancel/i });
      expect(cancelLink).toHaveAttribute('href', '/dashboard/accounts');
    });
  });

  it('renders all form sections', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.getByText('Company Information')).toBeInTheDocument();
      expect(screen.getByText('Company Address')).toBeInTheDocument();
      expect(screen.queryByText('Primary Contact (HR POC)')).not.toBeInTheDocument();
      // Billing section removed from create form — managed via Billing tab on detail page
      expect(screen.queryByText('Billing Information')).not.toBeInTheDocument();
    });
  });

  it('does not render dead-code billing fields', async () => {
    render(<NewAccountPage />);
    await waitFor(() => {
      expect(screen.queryByLabelText(/billing contact/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/billing email/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/payment terms/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/invoice frequency/i)).not.toBeInTheDocument();
    });
  });

  // ── Submit-validation helpers ─────────────────────────────────────────────────

  /** Returns the account creation form, asserting it is present in the document. */
  function getForm(): HTMLElement {
    const form = screen.getByRole('button', { name: /create account/i }).closest('form');
    expect(form).toBeInTheDocument();
    return form!;
  }

  // ── Submit-validation tests ───────────────────────────────────────────────────
  // All three tests use the proven fireEvent.submit(form) pattern established in
  // users-invite.test.tsx:138. fireEvent.click(button) is NOT used — it does not
  // reliably trigger RHF's handleSubmit through JSDOM's synthetic event system.

  it('submitting empty form shows validation error toast', async () => {
    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company name/i)).toBeInTheDocument());

    fireEvent.submit(getForm());

    await waitFor(() => {
      // useFormValidation.onValidationError() calls useToast().error()
      expect(mockErrorToast).toHaveBeenCalledWith(
        'Missing required fields',
        'Please fill in all required fields marked with an asterisk.',
      );
    });
  });

  it('submitting empty form scrolls to first error field', async () => {
    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company name/i)).toBeInTheDocument());

    fireEvent.submit(getForm());

    await waitFor(() => {
      // scrollIntoView is mocked globally in jest.setup.ts
      expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
    });
  });

  it('submitting empty form shows required field errors', async () => {
    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company name/i)).toBeInTheDocument());

    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByText('Account name must be at least 2 characters')).toBeInTheDocument();
      expect(screen.getByText('Company code is required')).toBeInTheDocument();
      expect(screen.getByText('Account type is required')).toBeInTheDocument();
      expect(screen.getByText('Start date is required')).toBeInTheDocument();
      expect(screen.getByText('Street address is required')).toBeInTheDocument();
    });
  });

  it('submitting empty form does not call accountsService.create', async () => {
    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company name/i)).toBeInTheDocument());

    fireEvent.submit(getForm());

    // Wait for RHF validation to run (errors appear in DOM), then assert no API call.
    await waitFor(() => {
      expect(screen.getByText('Account name must be at least 2 characters')).toBeInTheDocument();
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  // ── Company code uniqueness check ──────────────────────────────────────────

  it('shows "Available" hint when company code is unique', async () => {
    (
      accountsService as unknown as { checkCompanyCode: jest.Mock }
    ).checkCompanyCode.mockResolvedValue({
      data: { available: true },
    });

    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company code/i)).toBeInTheDocument());

    const codeInput = screen.getByLabelText(/company code/i);
    await userEvent.clear(codeInput);
    await userEvent.type(codeInput, 'UNIQUE-CODE');

    await waitFor(() => {
      expect(screen.getByText('✓ Available')).toBeInTheDocument();
    });
  });

  it('shows duplicate warning with account name when code is taken', async () => {
    (
      accountsService as unknown as { checkCompanyCode: jest.Mock }
    ).checkCompanyCode.mockResolvedValue({
      data: { available: false, existingAccountName: 'Existing Corp' },
    });

    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company code/i)).toBeInTheDocument());

    const codeInput = screen.getByLabelText(/company code/i);
    await userEvent.clear(codeInput);
    await userEvent.type(codeInput, 'TAKEN-CODE');

    await waitFor(() => {
      expect(screen.getByText(/already used by/i)).toBeInTheDocument();
      expect(screen.getByText('Existing Corp')).toBeInTheDocument();
    });
  });

  // ── Valid form submission ─────────────────────────────────────────────────

  it('submitting valid form calls API with correct payload and navigates', async () => {
    render(<NewAccountPage />);
    await waitFor(() => expect(screen.getByLabelText(/company name/i)).toBeInTheDocument());

    await userEvent.type(screen.getByLabelText(/company name/i), 'Acme Corp');
    // Company code is auto-filled from name — clear it first, then type the desired value.
    const codeInput = screen.getByLabelText(/company code/i);
    await userEvent.clear(codeInput);
    await userEvent.type(codeInput, 'ACME-001');
    // Wait for account type options to load, then select one.
    await waitFor(() => expect(screen.getByText('Private Company')).toBeInTheDocument());
    await userEvent.selectOptions(screen.getByLabelText(/account type/i), 'private_company');
    // Date inputs in JSDOM require fireEvent.change — userEvent.type does not work reliably.
    fireEvent.change(screen.getByLabelText(/start date/i), {
      target: { value: '2024-01-01' },
    });
    await userEvent.type(screen.getByLabelText(/street address/i), '123 Shaw Blvd');

    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Acme Corp',
          companyCode: 'ACME-001',
          inceptionDate: '2024-01-01',
          address: '123 Shaw Blvd',
        }),
      );
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'success',
          title: 'Account created',
          message: 'The new account has been created successfully.',
        }),
      );
      expect(mockPush).toHaveBeenCalledWith('/dashboard/accounts');
    });
  });
});
