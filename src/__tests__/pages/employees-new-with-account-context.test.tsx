import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NewEmployeePage from '@/app/(dashboard)/dashboard/employees/new/page';
import { employeesService, accountsService } from '@/lib/services';

// ── Shared mock state ──────────────────────────────────────────────────────────
// Variables prefixed with 'mock' are exempt from Jest's hoisting-scope restriction.
const mockPush = jest.fn();
const mockAddToast = jest.fn();

// Use mock-prefixed names so they are safe inside jest.mock() factories
const mockAccountId = 'acct-123';
const mockAccountName = 'Acme Corp';

// Kept as plain consts for readability in test assertions
const ACCOUNT_ID = mockAccountId;
const ACCOUNT_NAME = mockAccountName;

// Mutable so individual tests can change what searchParams returns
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
          { id: 'acct-100', name: 'Company A' },
          { id: 'acct-200', name: 'Company B' },
        ],
      },
    }),
    // Inline literals — jest.mock factories are hoisted before any const declarations
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acct-123', name: 'Acme Corp' } },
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

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('NewEmployeePage — account context via ?accountId query param', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSearchParamsGet = jest.fn().mockReturnValue(null);
  });

  // (a) When ?accountId is present, the account field is disabled and pre-populated
  it('disables and pre-populates the account field when accountId param is present', async () => {
    mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

    render(<NewEmployeePage />);

    // getById should be called (not list)
    await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));
    expect(mockList).not.toHaveBeenCalled();

    // The select should be disabled
    const accountSelect = await screen.findByRole('combobox', { name: /account/i });
    expect(accountSelect).toBeDisabled();

    // The account name option should be present (may appear in both option and breadcrumb)
    expect(screen.getAllByText(ACCOUNT_NAME).length).toBeGreaterThan(0);

    // Hint text is shown
    expect(screen.getByText('Pre-selected from account page')).toBeInTheDocument();
  });

  // (b) When no accountId param, the account field is enabled and loads all accounts
  it('enables the account field and loads all accounts when no accountId param', async () => {
    // mockSearchParamsGet returns null by default (set in beforeEach)
    render(<NewEmployeePage />);

    await waitFor(() => expect(mockList).toHaveBeenCalledWith({ limit: 100 }));
    expect(mockGetById).not.toHaveBeenCalled();

    const accountSelect = await screen.findByRole('combobox', { name: /account/i });
    expect(accountSelect).not.toBeDisabled();

    expect(screen.getByText('Company A')).toBeInTheDocument();
    expect(screen.getByText('Company B')).toBeInTheDocument();

    // No hint shown
    expect(screen.queryByText('Pre-selected from account page')).not.toBeInTheDocument();
  });

  // (c) Form submits with the locked accountId value
  it('submits with the preselected accountId even though the field is disabled', async () => {
    const user = userEvent.setup();
    mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);
    mockCreate.mockResolvedValueOnce({ data: { data: { id: 'emp-new' } } });

    render(<NewEmployeePage />);

    // Wait for account to load (avoid findByText — ACCOUNT_NAME appears in both breadcrumb + option)
    await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

    // Fill in required fields (use index 0 for Email — there is a second Email in Emergency Contact)
    await user.type(screen.getByRole('textbox', { name: /first name/i }), 'John');
    await user.type(screen.getByRole('textbox', { name: /last name/i }), 'Doe');
    await user.type(screen.getAllByRole('textbox', { name: /email/i })[0]!, 'john.doe@acme.com');
    await user.type(screen.getByRole('textbox', { name: /employee id/i }), 'EMP-001');
    fireEvent.input(screen.getByLabelText(/hire date/i), { target: { value: '2024-01-15' } });

    await user.click(screen.getByRole('button', { name: /add employee/i }));

    await waitFor(() =>
      expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ accountId: ACCOUNT_ID })),
    );
  });

  // (d) Breadcrumbs show account-scoped path when accountId is present
  it('shows account-scoped breadcrumbs when accountId param is present', async () => {
    mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

    render(<NewEmployeePage />);

    // Wait for getById to resolve, then check breadcrumbs
    await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

    // Accounts root breadcrumb
    expect(screen.getByRole('link', { name: 'Accounts' })).toHaveAttribute(
      'href',
      '/dashboard/accounts',
    );

    // Account detail breadcrumb (uses account name once loaded)
    const accountLink = screen.getByRole('link', { name: ACCOUNT_NAME });
    expect(accountLink).toHaveAttribute('href', `/dashboard/accounts/${ACCOUNT_ID}`);
  });

  it('shows generic account breadcrumb while account name is loading', () => {
    mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);
    // Delay the response so we catch the loading state
    mockGetById.mockReturnValueOnce(new Promise(() => {}));

    render(<NewEmployeePage />);

    // While loading, shows fallback "Account" label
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

  // (e) Cancel and post-submit redirect go to account detail page when accountId is present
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

  it('redirects to account detail page after successful submit when accountId is present', async () => {
    const user = userEvent.setup();
    mockSearchParamsGet = jest.fn().mockReturnValue(ACCOUNT_ID);

    render(<NewEmployeePage />);

    await waitFor(() => expect(mockGetById).toHaveBeenCalledWith(ACCOUNT_ID));

    await user.type(screen.getByRole('textbox', { name: /first name/i }), 'Jane');
    await user.type(screen.getByRole('textbox', { name: /last name/i }), 'Smith');
    await user.type(screen.getAllByRole('textbox', { name: /email/i })[0]!, 'jane@acme.com');
    await user.type(screen.getByRole('textbox', { name: /employee id/i }), 'EMP-002');
    fireEvent.input(screen.getByLabelText(/hire date/i), { target: { value: '2024-01-15' } });

    await user.click(screen.getByRole('button', { name: /add employee/i }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(`/dashboard/accounts/${ACCOUNT_ID}`));
  });

  it('redirects to employees list after successful submit when no accountId param', async () => {
    const user = userEvent.setup();

    render(<NewEmployeePage />);

    await waitFor(() => expect(mockList).toHaveBeenCalled());

    await user.type(screen.getByRole('textbox', { name: /first name/i }), 'Bob');
    await user.type(screen.getByRole('textbox', { name: /last name/i }), 'Jones');
    await user.type(screen.getAllByRole('textbox', { name: /email/i })[0]!, 'bob@company.com');
    await user.type(screen.getByRole('textbox', { name: /employee id/i }), 'EMP-003');
    fireEvent.input(screen.getByLabelText(/hire date/i), { target: { value: '2024-01-15' } });

    // Need to select an account since the field is not preselected
    const accountSelect = screen.getByRole('combobox', { name: /account/i });
    await user.selectOptions(accountSelect, 'acct-100');

    await user.click(screen.getByRole('button', { name: /add employee/i }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/dashboard/employees'));
  });
});
