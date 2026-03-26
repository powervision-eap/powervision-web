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
const mockGetByCategory = referenceDataService.getByCategory as jest.Mock;
const mockCreateOption = referenceDataService.create as jest.Mock;
const mockRemoveField = customFieldsService.remove as jest.Mock;
const mockArchiveOption = referenceDataService.archive as jest.Mock;
const mockIsAxiosError = axios.isAxiosError as unknown as jest.Mock;

// ── Helpers ─────────────────────────────────────────────────────────────────────

/** Default: empty fields, empty usage */
function setupEmptyMocks() {
  mockGetByAccount.mockResolvedValue({ data: [] });
  mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
  mockGetByCategory.mockResolvedValue({ data: { data: [] } });
}

/** With one existing text field */
function setupWithTextField() {
  const textField = {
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
  };
  mockGetByAccount.mockResolvedValue({ data: [textField] });
  mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
  mockGetByCategory.mockResolvedValue({ data: { data: [] } });
}

/** With one existing select field with options */
function setupWithSelectField() {
  const selectField = {
    id: 'cf-2',
    accountId: ACCOUNT_ID,
    formTarget: 'employee',
    fieldKey: 'team',
    label: 'Team',
    fieldType: 'select' as const,
    isActive: true,
    isSystem: false,
    sortOrder: 1,
    mappedColumn: null,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  };
  mockGetByAccount.mockResolvedValue({ data: [selectField] });
  mockGetUsage.mockResolvedValue({ data: { fields: {}, options: {} } });
  mockGetByCategory.mockResolvedValue({
    data: {
      data: [
        {
          id: 'opt-1',
          category: 'employee_team',
          value: 'engineering',
          label: 'Engineering',
          isActive: true,
          isSystem: false,
          accountId: ACCOUNT_ID,
          sortOrder: 1,
        },
      ],
    },
  });
}

/** With one existing text field that has employee data (usage count > 0) */
function setupWithFieldInUse() {
  const field = {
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
  };
  mockGetByAccount.mockResolvedValue({ data: [field] });
  mockGetUsage.mockResolvedValue({ data: { fields: { cost_center: 5 }, options: {} } });
  mockGetByCategory.mockResolvedValue({ data: { data: [] } });
}

/** Wait for loading to finish — the "Add Custom Field" form placeholder only renders after fetch */
async function waitForLoaded() {
  await waitFor(() =>
    expect(screen.getByPlaceholderText(/cost center, team/i)).toBeInTheDocument(),
  );
}

/** Get the Type <select> inside the "Add Custom Field" card (bottom dashed card) */
function getAddFieldTypeSelect() {
  // The "Add Custom Field" section has the text "Type" as a label
  const addFieldSection = screen.getByText('Add Custom Field').closest('div')!;
  return within(addFieldSection).getByRole('combobox');
}

// ── Tests ───────────────────────────────────────────────────────────────────────

describe('AccountCustomFieldsTab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ─── Add Field form — type selection ────────────────────────────────────────

  describe('Add Custom Field form', () => {
    it('renders the add field form with name, type, and add button', async () => {
      setupEmptyMocks();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      expect(screen.getByPlaceholderText(/cost center, team/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^add field$/i })).toBeInTheDocument();
    });

    it('does NOT show dropdown options panel when Text type is selected', async () => {
      setupEmptyMocks();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      expect(screen.queryByText(/at least 1 required/i)).not.toBeInTheDocument();
    });

    it('shows dropdown options panel when Dropdown type is selected', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      await user.selectOptions(getAddFieldTypeSelect(), 'select');

      expect(screen.getByText(/at least 1 required/i)).toBeInTheDocument();
    });

    it('hides dropdown options panel when switching back to Text', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      const typeSelect = getAddFieldTypeSelect();
      await user.selectOptions(typeSelect, 'select');
      expect(screen.getByText(/at least 1 required/i)).toBeInTheDocument();

      // Switch back to Text
      await user.selectOptions(typeSelect, 'text');
      expect(screen.queryByText(/at least 1 required/i)).not.toBeInTheDocument();
    });
  });

  // ─── Dropdown: Add Field button disabled without options ────────────────────

  describe('Dropdown type — option requirement', () => {
    it('disables Add Field button when Dropdown is selected but no options added', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Region');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');

      expect(screen.getByRole('button', { name: /^add field$/i })).toBeDisabled();
    });

    it('enables Add Field button after adding at least one option', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Region');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');

      // Add an option
      await user.type(screen.getByPlaceholderText(/engineering, sales/i), 'North');
      await user.click(screen.getByRole('button', { name: /^add$/i }));

      expect(screen.getByRole('button', { name: /^add field$/i })).not.toBeDisabled();
    });

    it('enables Add Field button for Text type even without options', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Notes');

      expect(screen.getByRole('button', { name: /^add field$/i })).not.toBeDisabled();
    });
  });

  // ─── Inline option management ──────────────────────────────────────────────

  describe('inline option management', () => {
    async function switchToDropdown(user: ReturnType<typeof userEvent.setup>) {
      await user.selectOptions(getAddFieldTypeSelect(), 'select');
    }

    it('adds an option via the Add button', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();
      await switchToDropdown(user);

      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'Sales');
      await user.click(screen.getByRole('button', { name: /^add$/i }));

      expect(screen.getByText('Sales')).toBeInTheDocument();
      expect(optionInput).toHaveValue('');
    });

    it('adds an option via Enter key', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();
      await switchToDropdown(user);

      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'Marketing{Enter}');

      expect(screen.getByText('Marketing')).toBeInTheDocument();
      expect(optionInput).toHaveValue('');
    });

    it('prevents duplicate options', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();
      await switchToDropdown(user);

      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'Sales{Enter}');
      await user.type(optionInput, 'Sales{Enter}');

      // Should only appear once in the pending list (not in the select dropdown)
      const optionsPanel = screen.getByText(/at least 1 required/i).closest('div')!;
      const salesItems = within(optionsPanel).getAllByText('Sales');
      expect(salesItems).toHaveLength(1);
    });

    it('removes an option from the pending list', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();
      await switchToDropdown(user);

      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'Alpha{Enter}');
      await user.type(optionInput, 'Beta{Enter}');

      expect(screen.getByText('Alpha')).toBeInTheDocument();
      expect(screen.getByText('Beta')).toBeInTheDocument();

      // Remove "Alpha" — the Remove buttons are inside the pending list
      const optionsPanel = screen.getByText(/at least 1 required/i).closest('div')!;
      const removeButtons = within(optionsPanel).getAllByText('Remove');
      await user.click(removeButtons[0]!);

      expect(screen.queryByText('Alpha')).not.toBeInTheDocument();
      expect(screen.getByText('Beta')).toBeInTheDocument();
    });

    it('re-disables Add Field button when all options are removed', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Category');
      await switchToDropdown(user);

      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'Only Option{Enter}');

      const addFieldBtn = screen.getByRole('button', { name: /^add field$/i });
      expect(addFieldBtn).not.toBeDisabled();

      // Remove the only option
      const optionsPanel = screen.getByText(/at least 1 required/i).closest('div')!;
      await user.click(within(optionsPanel).getByText('Remove'));

      expect(addFieldBtn).toBeDisabled();
    });
  });

  // ─── Create field + options API call ───────────────────────────────────────

  describe('creating a dropdown field with options', () => {
    it('calls customFieldsService.create then referenceDataService.create for each option', async () => {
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

      await waitFor(() =>
        expect(mockCreateField).toHaveBeenCalledWith({
          accountId: ACCOUNT_ID,
          label: 'Region',
          fieldType: 'select',
          formTarget: 'employee',
        }),
      );

      await waitFor(() => expect(mockCreateOption).toHaveBeenCalledTimes(2));
      expect(mockCreateOption).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'employee_region',
          label: 'North',
          value: 'north',
          accountId: ACCOUNT_ID,
          isActive: true,
        }),
      );
      expect(mockCreateOption).toHaveBeenCalledWith(
        expect.objectContaining({
          category: 'employee_region',
          label: 'South',
          value: 'south',
          accountId: ACCOUNT_ID,
          isActive: true,
        }),
      );
    });

    it('shows success toast with option count after creating dropdown field', async () => {
      setupEmptyMocks();
      const user = userEvent.setup();

      mockCreateField.mockResolvedValueOnce({
        data: {
          data: {
            id: 'cf-new',
            fieldKey: 'priority',
            label: 'Priority',
            fieldType: 'select',
            accountId: ACCOUNT_ID,
          },
        },
      });
      mockCreateOption.mockResolvedValue({ data: { data: { id: 'opt-new' } } });

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitForLoaded();

      await user.type(screen.getByPlaceholderText(/cost center, team/i), 'Priority');
      await user.selectOptions(getAddFieldTypeSelect(), 'select');

      const optionInput = screen.getByPlaceholderText(/engineering, sales/i);
      await user.type(optionInput, 'High{Enter}');
      await user.type(optionInput, 'Medium{Enter}');
      await user.type(optionInput, 'Low{Enter}');

      await user.click(screen.getByRole('button', { name: /^add field$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'success',
            title: 'Field added',
            message: expect.stringContaining('3 options'),
          }),
        ),
      );
    });

    it('does NOT call referenceDataService.create when creating a Text field', async () => {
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
  });

  // ─── Existing field rendering ──────────────────────────────────────────────

  describe('existing fields', () => {
    it('renders an existing text field with type badge', async () => {
      setupWithTextField();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());
      // "Text" badge (span, not the <option> element inside the add-field select)
      expect(screen.getByText('Text', { selector: 'span' })).toBeInTheDocument();
    });

    it('renders an existing select field with type badge and its options', async () => {
      setupWithSelectField();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Team')).toBeInTheDocument());
      // "Dropdown" badge
      expect(screen.getByText('Dropdown', { selector: 'span' })).toBeInTheDocument();

      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());
    });
  });

  // ─── In-use protection ─────────────────────────────────────────────────────

  describe('in-use protection', () => {
    beforeEach(() => {
      jest.spyOn(window, 'confirm').mockReturnValue(true);
    });

    it('hides Remove button for field when usage count > 0', async () => {
      setupWithFieldInUse();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      expect(screen.queryByRole('button', { name: /^remove$/i })).not.toBeInTheDocument();
    });

    it('shows Remove button for field when usage count is 0 and not system', async () => {
      setupWithTextField();
      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      expect(screen.getByRole('button', { name: /^remove$/i })).toBeInTheDocument();
    });

    it("shows 'Field In Use' toast when field deletion returns 409", async () => {
      setupWithTextField();
      const user = userEvent.setup();
      mockRemoveField.mockRejectedValueOnce({ response: { status: 409 } });
      mockIsAxiosError.mockReturnValue(true);

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Cost Center')).toBeInTheDocument());

      await user.click(screen.getByRole('button', { name: /^remove$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'error',
            title: 'Field In Use',
          }),
        ),
      );
    });

    it("shows 'Option In Use' toast when option deletion returns 409", async () => {
      // Field has usage > 0 (Remove hidden) so only the option Remove button is visible
      const selectField = {
        id: 'cf-2',
        accountId: ACCOUNT_ID,
        formTarget: 'employee',
        fieldKey: 'team',
        label: 'Team',
        fieldType: 'select' as const,
        isActive: true,
        isSystem: false,
        sortOrder: 1,
        mappedColumn: null,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };
      mockGetByAccount.mockResolvedValue({ data: [selectField] });
      mockGetUsage.mockResolvedValue({ data: { fields: { team: 3 }, options: {} } });
      mockGetByCategory.mockResolvedValue({
        data: {
          data: [
            {
              id: 'opt-1',
              category: 'employee_team',
              value: 'engineering',
              label: 'Engineering',
              isActive: true,
              isSystem: false,
              accountId: ACCOUNT_ID,
              sortOrder: 1,
            },
          ],
        },
      });

      const user = userEvent.setup();
      mockArchiveOption.mockRejectedValueOnce({ response: { status: 409 } });
      mockIsAxiosError.mockReturnValue(true);

      render(<AccountCustomFieldsTab accountId={ACCOUNT_ID} />);

      await waitFor(() => expect(screen.getByText('Engineering')).toBeInTheDocument());

      await user.click(screen.getByRole('button', { name: /^remove$/i }));

      await waitFor(() =>
        expect(mockAddToast).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'error',
            title: 'Option In Use',
          }),
        ),
      );
    });
  });
});
