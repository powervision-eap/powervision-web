/* eslint-disable @typescript-eslint/no-unsafe-assignment -- REASON: jest.Mock types don't carry through factory overrides; explicit casts would add no type safety here */
import React from 'react';
import axios from 'axios';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AccountCustomFieldsTab } from '@/app/(dashboard)/dashboard/accounts/[id]/_components/account-custom-fields-tab';
import { customFieldsService, referenceDataService } from '@/lib/services';

// ── Mock state ──────────────────────────────────────────────────────────────────
const mockAddToast = jest.fn();
const ACCOUNT_ID = 'acct-001';

// ── Module mocks ────────────────────────────────────────────────────────────────

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

jest.mock('axios', () => {
  const mockAxiosInstance = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };
  return {
    __esModule: true,
    default: {
      isAxiosError: jest.fn(),
      create: jest.fn().mockReturnValue(mockAxiosInstance),
    },
  };
});

jest.mock('@/lib/services', () => ({
  customFieldsService: {
    getByAccount: jest.fn(),
    getUsage: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
  referenceDataService: {
    getByCategory: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    archive: jest.fn(),
  },
}));

// ── Typed mocks ─────────────────────────────────────────────────────────────────

const mockGetByAccount = customFieldsService.getByAccount as jest.Mock;
const mockGetUsage = customFieldsService.getUsage as jest.Mock;
const mockCreateField = customFieldsService.create as jest.Mock;
const mockUpdateField = customFieldsService.update as jest.Mock;
const mockGetByCategory = referenceDataService.getByCategory as jest.Mock;
const mockCreateOption = referenceDataService.create as jest.Mock;
const mockUpdateOption = referenceDataService.update as jest.Mock;
const mockRemoveField = customFieldsService.remove as jest.Mock;
const mockArchiveOption = referenceDataService.archive as jest.Mock;
const mockIsAxiosError = axios.isAxiosError as unknown as jest.Mock;

// ── Test data factories ─────────────────────────────────────────────────────────

function makeField(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    id: 'cf-1',
    accountId: ACCOUNT_ID,
    formTarget: 'employee',
    fieldKey: 'cost_center',
    label: 'Cost Center',
    fieldType: 'text' as const,
    isActive: true,
    isSystem: false,
    sortOrder: 1,
    mappedColumn: null,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    ...overrides,
  };
}

function makeOption(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    id: 'opt-1',
    category: 'employee_team',
    value: 'engineering',
    label: 'Engineering',
    description: null,
    sortOrder: 1,
    isActive: true,
    isSystem: false,
    metadata: null,
    accountId: ACCOUNT_ID,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
    ...overrides,
  };
}

// ── Helpers ─────────────────────────────────────────────────────────────────────

function setupEmptyMocks() {
  mockGetByAccount.mockResolvedValue({ data: [] });
  mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
  mockGetByCategory.mockResolvedValue({ data: { data: [] } });
}

function setupWithSelectField(
  options = [makeOption()],
  usage: Record<string, unknown> = { fields: {}, options: {} },
) {
  const selectField = makeField({
    id: 'cf-2',
    fieldKey: 'team',
    label: 'Team',
    fieldType: 'select',
  });
  mockGetByAccount.mockResolvedValue({ data: [selectField] });
  mockGetUsage.mockResolvedValue({ data: usage });
  mockGetByCategory.mockResolvedValue({ data: { data: options } });
}

async function waitForLoaded() {
  await waitFor(() =>
    expect(screen.getByPlaceholderText(/cost center, team/i)).toBeInTheDocument(),
  );
}

function getAddFieldTypeSelect() {
  const addFieldSection = screen.getByText('Add Custom Field').closest('div')!;
  return within(addFieldSection).getByRole('combobox');
}

// ── Tests ───────────────────────────────────────────────────────────────────────

describe('AccountCustomFieldsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Loading & error states
  // ═══════════════════════════════════════════════════════════════════════════

  describe('loading & error states', () => {
    it('shows skeleton while loading', () => {
      mockGetByAccount.mockReturnValue(new Promise(() => {})); // never resolves
      mockGetUsage.mockReturnValue(new Promise(() => {}));
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      // The add-field form placeholder only renders after fetch completes
      expect(screen.queryByPlaceholderText(/cost center/i)).not.toBeInTheDocument();
    });

    it('shows error state and Try Again button when fetch fails', async () => {
      mockGetByAccount.mockRejectedValue(new Error('Network error'));
      mockGetUsage.mockRejectedValue(new Error('Network error'));
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText(/network error/i)).toBeInTheDocument());
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Existing field rendering
  // ═══════════════════════════════════════════════════════════════════════════

  describe('existing fields', () => {
    it('renders a text field with type badge', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());
      expect(screen.getByText('Text', { selector: 'span' })).toBeInTheDocument();
    });

    it('renders a select field with Dropdown badge and its options', async () => {
      setupWithSelectField();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Team')).toBeInTheDocument());
      expect(screen.getByText('Dropdown', { selector: 'span' })).toBeInTheDocument();
      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());
    });

    it('shows Inactive badge for inactive fields', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField({ isActive: false })] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Inactive')).toBeInTheDocument());
    });

    it('shows Default badge for system fields', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField({ isSystem: true })] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Default')).toBeInTheDocument());
    });

    it('shows employee count badge when field has usage', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: { cost_center: 5 }, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('5 employees')).toBeInTheDocument());
    });

    it('filters out global options (accountId IS NULL)', async () => {
      const globalOption = makeOption({ accountId: null, label: 'Global' });
      const accountOption = makeOption({ label: 'Account-Scoped' });
      setupWithSelectField([globalOption, accountOption]);

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Account-Scoped')).toBeInTheDocument());
      expect(screen.queryByText('Global')).not.toBeInTheDocument();
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Add Field form
  // ═══════════════════════════════════════════════════════════════════════════

  describe('Add Custom Field form', () => {
    it('renders the add field form', async () => {
      setupEmptyMocks();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      expect(screen.getByPlaceholderText(/cost center, team/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^add field$/i })).toBeInTheDocument();
    });

    it('disables Add Field when Dropdown selected but no pending options', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Region');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');

      expect(screen.getByRole('button', { name: /^add field$/i })).toBeDisabled();
    });

    it('enables Add Field after adding a pending option', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Region');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      await user.type(screen.getByPlaceholderText(/engineering, sales/i), 'North');
      await user.click(screen.getByRole('button', { name: /^add$/i }));

      expect(screen.getByRole('button', { name: /^add field$/i })).not.toBeDisabled();
    });

    it('creates a text field without calling referenceDataService.create', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      mockCreateField.mockResolvedValueOnce({
        data: { id: 'cf-new', fieldKey: 'notes', label: 'Notes', fieldType: 'text' },
      });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Notes');
      await user.click(screen.getByRole('button', { name: /^add field$/i }));

      await waitFor(() => expect(mockCreateField).toHaveBeenCalled());
      expect(mockCreateOption).not.toHaveBeenCalled();
    });

    it('creates a dropdown field with pending options', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      mockCreateField.mockResolvedValueOnce({
        data: {
          data: {
            id: 'cf-new',
            fieldKey: 'region',
            label: 'Region',
            fieldType: 'select',
            accountId: ACCOUNT_ID,
          },
        },
      });
      mockCreateOption.mockResolvedValue({ data: { data: { id: 'opt-new' } } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Region');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'North{Enter}');
      await user.type(optionInput, 'South{Enter}');
      await user.click(screen.getByRole('button', { name: /^add field$/i }));

      await waitFor(() => expect(mockCreateOption).toHaveBeenCalledTimes(2));
      expect(mockCreateOption).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'employee_region', label: 'North', value: 'north' }),
      );
    });

    it('shows success toast with option count', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      mockCreateField.mockResolvedValueOnce({
        data: {
          data: {
            id: 'cf-new',
            fieldKey: 'p',
            label: 'P',
            fieldType: 'select',
            accountId: ACCOUNT_ID,
          },
        },
      });
      mockCreateOption.mockResolvedValue({ data: { data: { id: 'opt-new' } } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'P');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      await user.type(screen.getByPlaceholderText(/engineering, sales/i), 'X{Enter}');
      await user.click(screen.getByRole('button', { name: /^add field$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'success', title: 'Field added' }),
        ),
      );
    });

    it('preserves pending options on add failure', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      mockCreateField.mockRejectedValueOnce(new Error('Server error'));

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Region');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      await user.type(screen.getByPlaceholderText(/engineering, sales/i), 'North{Enter}');
      await user.click(screen.getByRole('button', { name: /^add field$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'error' })),
      );
      // Pending option should still be visible for retry
      expect(screen.getByText('North')).toBeInTheDocument();
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Pending options panel (shared component)
  // ═══════════════════════════════════════════════════════════════════════════

  describe('pending options panel', () => {
    it('adds via Enter key', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      await user.type(screen.getByPlaceholderText(/engineering, sales/i), 'Marketing{Enter}');

      expect(screen.getByText('Marketing')).toBeInTheDocument();
    });

    it('prevents duplicate options', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      const input = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(input, 'Sales{Enter}');
      await user.type(input, 'Sales{Enter}');

      const panel = screen.getByText(/at least 1 required/i).closest('div')!;
      expect(within(panel).getAllByText('Sales')).toHaveLength(1);
    });

    it('removes an option and re-disables Add Field', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Cat');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');
      await user.type(screen.getByPlaceholderText(/engineering, sales/i), 'Only{Enter}');

      expect(screen.getByRole('button', { name: /^add field$/i })).not.toBeDisabled();

      const panel = screen.getByText(/at least 1 required/i).closest('div')!;
      await user.click(within(panel).getByText('Remove'));

      expect(screen.getByRole('button', { name: /^add field$/i })).toBeDisabled();
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Option CRUD — optimistic updates
  // ═══════════════════════════════════════════════════════════════════════════

  describe('option CRUD — optimistic updates', () => {
    it('shows newly added option in the list immediately (optimistic add)', async () => {
      setupWithSelectField([]);
      const user = userEvent.setup();

      const createdOption = makeOption({ id: 'opt-new', value: 'sales', label: 'Sales' });
      mockCreateOption.mockResolvedValueOnce({ data: { data: createdOption } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      const input = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(input, 'Sales');
      await user.click(screen.getByRole('button', { name: /add option/i }));

      await waitFor(() => expect(screen.getByText('Sales')).toBeInTheDocument());
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Option added' }),
      );
    });

    it('removes deleted option from the list immediately (optimistic delete)', async () => {
      jest.spyOn(window, 'confirm').mockReturnValue(true);
      const opt = makeOption();
      setupWithSelectField([opt]);

      mockArchiveOption.mockResolvedValueOnce({});

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());

      // Scope to the option row — the option Remove is inside the options list
      const optionRow = screen.getByText('Engineering').closest<HTMLElement>('div[class*="px-4"]')!;
      await userEvent.click(within(optionRow).getByRole('button', { name: /^remove$/i }));

      await waitFor(() => expect(screen.queryByText('Engineering')).not.toBeInTheDocument());
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success', title: 'Option removed' }),
      );
    });

    it('updates option label in the list immediately (optimistic save)', async () => {
      const opt = makeOption();
      setupWithSelectField([opt]);

      mockUpdateOption.mockResolvedValueOnce({ data: { data: { ...opt, label: 'Design' } } });

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());

      // Scope to the option row to click the correct Edit button
      const optionRow = screen.getByText('Engineering').closest<HTMLElement>('div[class*="px-4"]')!;
      await user.click(within(optionRow).getByRole('button', { name: /^edit$/i }));
      const editInput = screen.getByDisplayValue('Engineering');
      await user.clear(editInput);
      await user.type(editInput, 'Design');
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      await waitFor(() => expect(screen.getByText('Design')).toBeInTheDocument());
      expect(screen.queryByText('Engineering')).not.toBeInTheDocument();
    });

    it('toggles option active state immediately (optimistic toggle)', async () => {
      const opt = makeOption();
      setupWithSelectField([opt], {
        fields: { team: 1 },
        options: { 'employee_team::engineering': 1 },
      });

      mockUpdateOption.mockResolvedValueOnce({ data: { data: { ...opt, isActive: false } } });

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());

      // With usage > 0, Deactivate button shows instead of Remove
      await user.click(screen.getByRole('button', { name: /^deactivate$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'Option deactivated' }),
        ),
      );
    });

    it('clears input after adding option via Enter key', async () => {
      setupWithSelectField([]);
      const user = userEvent.setup();

      mockCreateOption.mockResolvedValueOnce({
        data: { data: makeOption({ id: 'opt-new', value: 'hr', label: 'HR' }) },
      });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      const input = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(input, 'HR{Enter}');

      await waitFor(() => expect(input).toHaveValue(''));
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Validation guards
  // ═══════════════════════════════════════════════════════════════════════════

  describe('validation guards', () => {
    it('shows error toast for special-char-only option label', async () => {
      setupWithSelectField([]);
      const user = userEvent.setup();

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitForLoaded();

      const input = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(input, '###');
      await user.click(screen.getByRole('button', { name: /add option/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'error', title: 'Invalid option' }),
        ),
      );
      expect(mockCreateOption).not.toHaveBeenCalled();
    });

    it('shows error toast when saving option with empty label', async () => {
      const opt = makeOption();
      setupWithSelectField([opt]);

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());

      // Scope to the option row to click the correct Edit button
      const optionRow = screen.getByText('Engineering').closest<HTMLElement>('div[class*="px-4"]')!;
      await user.click(within(optionRow).getByRole('button', { name: /^edit$/i }));
      const editInput = screen.getByDisplayValue('Engineering');
      await user.clear(editInput);
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'error', title: 'Label required' }),
        ),
      );
      expect(mockUpdateOption).not.toHaveBeenCalled();
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // In-use protection
  // ═══════════════════════════════════════════════════════════════════════════

  describe('in-use protection', () => {
    beforeEach(() => {
      jest.spyOn(window, 'confirm').mockReturnValue(true);
    });

    it('hides Remove button for fields with usage > 0', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: { cost_center: 5 }, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      expect(screen.queryByRole('button', { name: /^remove$/i })).not.toBeInTheDocument();
    });

    it('hides Remove button for system fields', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField({ isSystem: true })] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      expect(screen.queryByRole('button', { name: /^remove$/i })).not.toBeInTheDocument();
    });

    it('shows Field In Use toast on 409 field delete', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      mockRemoveField.mockRejectedValueOnce({ response: { status: 409 } });
      mockIsAxiosError.mockReturnValue(true);

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      await userEvent.click(screen.getByRole('button', { name: /^remove$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'error', title: 'Field In Use' }),
        ),
      );
    });

    it('shows Option In Use toast on 409 option delete', async () => {
      jest.spyOn(window, 'confirm').mockReturnValue(true);
      setupWithSelectField([makeOption()], { fields: { team: 3 }, options: {} });
      mockArchiveOption.mockRejectedValueOnce({ response: { status: 409 } });
      mockIsAxiosError.mockReturnValue(true);

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());

      // Scope to the option row
      const optionRow = screen.getByText('Engineering').closest<HTMLElement>('div[class*="px-4"]')!;
      await userEvent.click(within(optionRow).getByRole('button', { name: /^remove$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'error', title: 'Option In Use' }),
        ),
      );
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // Field edit flow
  // ═══════════════════════════════════════════════════════════════════════════

  describe('field edit flow', () => {
    it('shows edit form when Edit is clicked', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      await user.click(screen.getByRole('button', { name: /^edit$/i }));

      expect(screen.getByDisplayValue('Cost Center')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^save$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^cancel$/i })).toBeInTheDocument();
    });

    it('cancels edit and restores view mode', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      await user.click(screen.getByRole('button', { name: /^edit$/i }));
      await user.click(screen.getByRole('button', { name: /^cancel$/i }));

      expect(screen.getByText('Cost Center')).toBeInTheDocument();
      expect(screen.queryByDisplayValue('Cost Center')).not.toBeInTheDocument();
    });

    it('saves field changes and shows success toast', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      mockUpdateField.mockResolvedValueOnce({ data: { data: makeField({ label: 'Department' }) } });

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      await user.click(screen.getByRole('button', { name: /^edit$/i }));
      const input = screen.getByDisplayValue('Cost Center');
      await user.clear(input);
      await user.type(input, 'Department');
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      await waitFor(() =>
        expect(mockUpdateField).toHaveBeenCalledWith(
          'cf-1',
          expect.objectContaining({ label: 'Department' }),
        ),
      );
      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'success', title: 'Field updated' }),
        ),
      );
    });

    it('rejects saving field with empty label', async () => {
      mockGetByAccount.mockResolvedValue({ data: [makeField()] });
      mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
      mockGetByCategory.mockResolvedValue({ data: { data: [] } });

      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);
      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      await user.click(screen.getByRole('button', { name: /^edit$/i }));
      await user.clear(screen.getByDisplayValue('Cost Center'));
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'error', title: 'Label required' }),
        ),
      );
      expect(mockUpdateField).not.toHaveBeenCalled();
    });
  });
});
