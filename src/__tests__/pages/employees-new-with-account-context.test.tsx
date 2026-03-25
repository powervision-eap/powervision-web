import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NewEmployeePage from '@/app/(dashboard)/dashboard/employees/new/page';
import { employeesService, accountsService } from '@/lib/services';

// ── Shared mock state ──────────────────────────────────────────────────────────
const mockPush = jest.fn();
const mockAddToast = jest.fn();

const mockAccountId = 'acct-123';
const mockAccountName = 'Acme Corp';
const mockCompanyCode = 'ACME-001';

const ACCOUNT_ID = mockAccountId;
const ACCOUNT_NAME = mockAccountName;

let mockSearchParamsGet: jest.Mock = jest.fn().mockReturnValue(null);

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => '/dashboard/employees/new',
  useSearchParams: () => ({
    get: (key: string): string | null => mockSearchParamsGet(key) as string | null,
  }),
}));

jest.mock('@/lib/services', () => ({
  employeesService: {
    create: jest.fn().mockResolvedValue({ data: { data: { id: 'emp-1' } } }),
  },
  accountsService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          { id: 'acct-100', name: 'Company A', companyCode: 'COMP-A' },
          { id: 'acct-200', name: 'Company B', companyCode: 'COMP-B' },
        ],
      },
    }),
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acct-123', name: 'Acme Corp', companyCode: 'ACME-001' } },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

jest.mock('@/hooks/use-form-validation', () => ({
  useFormValidation: () => ({ formRef: { current: null }, onValidationError: jest.fn() }),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ user: { id: 'user-1', isHrPoc: false } }),
}));

// ── Typed mock references ──────────────────────────────────────────────────────
const mockCreate = (employeesService as unknown as { create: jest.Mock }).create;
const mockGetById = (accountsService as unknown as { getById: jest.Mock }).getById;
const mockList = (accountsService as unknown as { list: jest.Mock }).list;

// ── Helper: fill the simplified form ───────────────────────────────────────────
async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox', { name: /first name/i }), 'John');
  await user.type(screen.getByRole('textbox', { name: /last name/i }), 'Doe');
  await user.type(screen.getByRole('textbox', { name: /email/i }), 'john.doe@acme.com');
  fireEvent.input(screen.getByLabelText(/hire date/i), { target: { value: '2024-01-15' } });
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('NewEmployeePage — simplified quick-registration form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParamsGet = jest.fn().mockReturnValue(null);
  });

  // ─── Form structure ────────────────────────────────────────────────────────

  describe('simplified form fields', () => {
    it('shows only required fields: first name, last name, email, hire date', async () => {
      render(<NewEmployeePage />);

      await waitFor(() => expect(mockList).toHaveBeenCalled());

      // Required fields present
      expect(screen.getByRole('textbox', { name: /first name/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /last name/i })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /email/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/hire date/i)).toBeInTheDocument();

      // Account present
      expect(screen.getByRole('combobox', { name: /account/i })).toBeInTheDocument();
      // Company Code shown as display field
      expect(screen.getByText(/company code/i)).toBeInTheDocument();

      // Employee ID removed — employee fills it in after signing in
      expect(screen.queryByRole('textbox', { name: /employee id/i })).not.toBeInTheDocument();

      // Old fields NOT present (simplified form)
      expect(screen.queryByLabelText(/phone/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/date of birth/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/gender/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/job title/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/^status/i)).not.toBeInTheDocument();
      // Emergency Contact card/section header should not exist (the helper text mentions it — that's OK)
      expect(screen.queryByText(/^Emergency Contact/)).not.toBeInTheDocument();
    });

    it('does not render Employee ID field (employee fills it in after login)', async () => {
      render(<NewEmployeePage />);

      await waitFor(() => expect(mockList).toHaveBeenCalled());

      expect(screen.queryByRole('textbox', { name: /employee id/i })).not.toBeInTheDocument();
    });
  });

  // ─── Account context via ?accountId ────────────────────────────────────────

  describe('account context via ?accountId query param', () => {
    it('disables and pre-populates the account field when accountId param is present', async () => {
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));
      expect(mockList).not.toHaveBeenCalled();

      const accountSelect = await screen.findByRole('combobox', { name: /account/i });
      expect(accountSelect).toBeDisabled();

      expect(screen.getAllByText(ACCOUNT_NAME).length).toBeGreaterThan(0);
      expect(screen.getByText('Pre-selected from account page')).toBeInTheDocument();
    });

    it('shows company code auto-populated from pre-selected account', async () => {
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      // Company Code is a disabled display input — find by its value
      await waitFor(() => expect(screen.getByDisplayValue(mockCompanyCode)).toBeInTheDocument());
      expect(screen.getByDisplayValue(mockCompanyCode)).toBeDisabled();
    });

    it('enables the account field and loads all accounts when no accountId param', async () => {
      render(<NewEmployeePage />);

      await waitFor(() => expect(mockList).toHaveBeenCalledWith({ limit: 100 }));
      expect(mockGetById).not.toHaveBeenCalled();

      const accountSelect = await screen.findByRole('combobox', { name: /account/i });
      expect(accountSelect).not.toBeDisabled();

      expect(screen.getByText('Company A')).toBeInTheDocument();
      expect(screen.getByText('Company B')).toBeInTheDocument();

      expect(screen.queryByText('Pre-selected from account page')).not.toBeInTheDocument();
    });
  });

  // ─── Form submission ──────────────────────────────────────────────────────

  describe('form submission', () => {
    it('submits only the simplified fields (no employeeNumber — backend auto-generates)', async () => {
      const user = userEvent.setup();
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);
      mockCreate.mockResolvedValueOnce({ data: { data: { id: 'emp-new' } } });

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      await fillRequiredFields(user);

      await user.click(screen.getByRole('button', { name: /add employee/i }));

      await waitFor(() =>
        expect(mockCreate).toHaveBeenCalledWith(
          expect.objectContaining({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@acme.com',
            hireDate: '2024-01-15',
            accountId: ACCOUNT_ID,
          }),
        ),
      );
    });

    it('shows "Welcome email auto-queued!" toast on success', async () => {
      const user = userEvent.setup();
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      await fillRequiredFields(user);
      await user.click(screen.getByRole('button', { name: /add employee/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'success',
            title: 'Welcome email auto-queued!',
          }),
        ),
      );
    });

    it('redirects to account detail page after submit when accountId is present', async () => {
      const user = userEvent.setup();
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      await fillRequiredFields(user);
      await user.click(screen.getByRole('button', { name: /add employee/i }));

      await waitFor(() =>
        expect(mockPush).toHaveBeenCalledWith(`/dashboard/accounts/${ACCOUNT_ID}`),
      );
    });

    it('redirects to employees list after submit when no accountId param', async () => {
      const user = userEvent.setup();

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockList).toHaveBeenCalled());

      await fillRequiredFields(user);

      const accountSelect = screen.getByRole('combobox', { name: /account/i });
      await user.selectOptions(accountSelect, 'acct-100');

      await user.click(screen.getByRole('button', { name: /add employee/i }));

      await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard/employees'));
    });

    it('shows API error message on failure', async () => {
      const user = userEvent.setup();
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);
      // getErrorMessage falls through to Error.message for non-Axios errors
      mockCreate.mockRejectedValueOnce(new Error('Email already registered'));

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      await fillRequiredFields(user);
      await user.click(screen.getByRole('button', { name: /add employee/i }));

      await waitFor(() =>
        expect(screen.getByText(/email already registered/i)).toBeInTheDocument(),
      );
    });
  });

  // ─── Breadcrumbs ──────────────────────────────────────────────────────────

  describe('breadcrumbs', () => {
    it('shows account-scoped breadcrumbs when accountId param is present', async () => {
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      expect(screen.getByRole('link', { name: 'Accounts' })).toHaveAttribute(
        'href',
        '/dashboard/accounts',
      );

      const accountLink = screen.getByRole('link', { name: ACCOUNT_NAME });
      expect(accountLink).toHaveAttribute('href', `/dashboard/accounts/${ACCOUNT_ID}`);
    });

    it('shows generic account breadcrumb while account name is loading', () => {
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);
      mockGetById.mockReturnValueOnce(new Promise(() => {}));

      render(<NewEmployeePage />);

      expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute(
        'href',
        `/dashboard/accounts/${ACCOUNT_ID}`,
      );
    });

    it('shows employees-list breadcrumb when no accountId param', async () => {
      render(<NewEmployeePage />);

      await waitFor(() => expect(mockList).toHaveBeenCalled());

      expect(screen.getByRole('link', { name: 'Employees' })).toHaveAttribute(
        'href',
        '/dashboard/employees',
      );
    });
  });

  // ─── Cancel navigation ────────────────────────────────────────────────────

  describe('cancel navigation', () => {
    it('Cancel link points to account detail page when accountId is present', async () => {
      mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

      render(<NewEmployeePage />);

      await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

      const cancelLink = screen.getByRole('link', { name: /cancel/i });
      expect(cancelLink).toHaveAttribute('href', `/dashboard/accounts/${ACCOUNT_ID}`);
    });

    it('Cancel link points to employees list when no accountId param', async () => {
      render(<NewEmployeePage />);

      await waitFor(() => expect(mockList).toHaveBeenCalled());

      const cancelLink = screen.getByRole('link', { name: /cancel/i });
      expect(cancelLink).toHaveAttribute('href', '/dashboard/employees');
    });
  });
});
