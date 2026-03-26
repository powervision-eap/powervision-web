/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ServiceCodesPage from '@/app/(dashboard)/dashboard/settings/service-codes/page';

// IMPORTANT: MOCK_SERVICE_CODES must live inside the factory to avoid TDZ errors
// (jest.mock is hoisted but const declarations are not).
jest.mock('@/lib/services', () => ({
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: '1',
            code: 'individual_counseling',
            name: 'Individual Counseling',
            description: 'One-on-one session',
            category: 'individual',
            isActive: true,
            requestProcessorEmail: null,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
          {
            id: '2',
            code: 'eap_orientation',
            name: 'EAP Orientation',
            description: 'Intro to EAP services',
            category: 'organizational',
            isActive: false,
            requestProcessorEmail: null,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        ],
        meta: { total: 2 },
      },
    }),
    create: jest.fn(),
    update: jest.fn(),
  },
}));

jest.mock('@/lib/services/reference-data', () => ({
  referenceDataService: {
    getByCategory: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 'cat-1',
            value: 'individual',
            label: 'Individual',
            category: 'service_code_category',
            isActive: true,
          },
          {
            id: 'cat-2',
            value: 'organizational',
            label: 'Organizational',
            category: 'service_code_category',
            isActive: true,
          },
        ],
      },
    }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('ServiceCodesPage', () => {
  // ── Loading / error states ────────────────────────────────────────────────

  it('renders skeleton loading state initially', () => {
    render(<ServiceCodesPage />);
    expect(document.querySelectorAll('.animate-pulse').length).toBeGreaterThan(0);
  });

  it('renders page header and add button after loading', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      expect(screen.getAllByText('Service Types').length).toBeGreaterThan(0);
      expect(screen.getByText(/add service type/i)).toBeInTheDocument();
    });
  });

  // ── Table ─────────────────────────────────────────────────────────────────

  it('renders service type rows', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      expect(screen.getByText('Individual Counseling')).toBeInTheDocument();
      expect(screen.getByText('EAP Orientation')).toBeInTheDocument();
    });
  });

  it('renders category badges correctly', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      // Multiple "Individual" elements exist (badge + category filter option) — use getAllByText
      expect(screen.getAllByText('Individual').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Organizational').length).toBeGreaterThan(0);
    });
  });

  it('renders active status indicators correctly', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      // Active/Inactive are aria-labels on the inline toggle checkboxes
      expect(screen.getByLabelText('Active')).toBeInTheDocument();
      expect(screen.getByLabelText('Inactive')).toBeInTheDocument();
    });
  });

  it('does NOT render an Archive button', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => {
      expect(screen.queryByText(/archive/i)).not.toBeInTheDocument();
    });
  });

  it('renders empty state when no results', async () => {
    const { serviceCodesService } = jest.requireMock('@/lib/services');
    (serviceCodesService.list as jest.Mock).mockResolvedValueOnce({
      data: { data: [], meta: { total: 0 } },
    });
    render(<ServiceCodesPage />);
    await waitFor(() => {
      expect(screen.getByText(/no service types found/i)).toBeInTheDocument();
    });
  });

  // ── Search ────────────────────────────────────────────────────────────────

  it('filters rows by name search', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => screen.getByText('Individual Counseling'));

    fireEvent.change(screen.getByPlaceholderText(/search by name/i), {
      target: { value: 'orientation' },
    });

    expect(screen.queryByText('Individual Counseling')).not.toBeInTheDocument();
    expect(screen.getByText('EAP Orientation')).toBeInTheDocument();
  });

  // ── Add dialog ────────────────────────────────────────────────────────────

  it('opens Add Service Type dialog on button click', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => screen.getByText(/add service type/i));

    fireEvent.click(screen.getByText(/add service type/i));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Add Service Type')).toBeInTheDocument();
  });

  it('shows duplicate name error in the dialog', async () => {
    const user = userEvent.setup();
    render(<ServiceCodesPage />);
    await waitFor(() => screen.getByText(/add service type/i));

    fireEvent.click(screen.getByText(/add service type/i));

    // Scope to dialog — Name input is the first textbox inside the dialog
    const dialog = screen.getByRole('dialog');
    const nameInput = within(dialog).getAllByRole('textbox')[0]!;
    await user.type(nameInput, 'Individual Counseling'); // already exists

    await waitFor(() => {
      expect(screen.getByText(/a service type with this name already exists/i)).toBeInTheDocument();
    });
  });

  it('dialog contains Active checkbox', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => screen.getByText(/add service type/i));

    fireEvent.click(screen.getByText(/add service type/i));

    // Scope to dialog to avoid matching the table row's aria-label checkboxes
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).queryByRole('checkbox', { name: /billable/i })).not.toBeInTheDocument();
    expect(within(dialog).getByRole('checkbox', { name: /active/i })).toBeInTheDocument();
  });

  // ── Edit dialog ───────────────────────────────────────────────────────────

  it('populates edit dialog with existing values', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => screen.getAllByText(/^Edit$/));

    // Table is sorted alphabetically: EAP Orientation [0], Individual Counseling [1]
    const [firstEdit] = screen.getAllByText(/^Edit$/);
    fireEvent.click(firstEdit!);

    await waitFor(() => {
      // First sorted row is EAP Orientation
      expect(screen.getByDisplayValue('EAP Orientation')).toBeInTheDocument();
    });
  });

  it('Active checkbox reflects isActive=false for inactive service type', async () => {
    render(<ServiceCodesPage />);
    await waitFor(() => screen.getAllByText(/^Edit$/));

    // EAP Orientation (index 0, sorted) has isActive: false
    const editButtons = screen.getAllByText(/^Edit$/);
    fireEvent.click(editButtons[0]!);

    await waitFor(() => {
      const dialog = screen.getByRole('dialog');
      const activeCheckbox = within(dialog).getByRole('checkbox', { name: /active/i });
      expect(activeCheckbox).not.toBeChecked();
    });
  });

  // ===========================================================================
  // ITEM 24 — 'Billable' option is fully removed from Service Types
  // ===========================================================================

  describe('Item 24 — No Billable option', () => {
    it('table has no Billable column header', async () => {
      render(<ServiceCodesPage />);
      await waitFor(() => screen.getByText('Individual Counseling'));

      expect(screen.queryByRole('columnheader', { name: /billable/i })).not.toBeInTheDocument();
      // Confirm real columns rendered so we know the table is present
      expect(screen.getByRole('columnheader', { name: /^name$/i })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: /^category$/i })).toBeInTheDocument();
      expect(screen.getByRole('columnheader', { name: /^active$/i })).toBeInTheDocument();
    });

    it('Add dialog has no Billable checkbox', async () => {
      render(<ServiceCodesPage />);
      await waitFor(() => screen.getByText(/add service type/i));

      fireEvent.click(screen.getByText(/add service type/i));

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).queryByRole('checkbox', { name: /billable/i })).not.toBeInTheDocument();
    });

    it('Add dialog has exactly one checkbox (Active) — no Billable', async () => {
      render(<ServiceCodesPage />);
      await waitFor(() => screen.getByText(/add service type/i));

      fireEvent.click(screen.getByText(/add service type/i));

      const dialog = screen.getByRole('dialog');
      const allCheckboxes = within(dialog).getAllByRole('checkbox');
      expect(allCheckboxes).toHaveLength(1);
      expect(within(dialog).getByRole('checkbox', { name: /active/i })).toBeInTheDocument();
    });

    it('Edit dialog has no Billable checkbox', async () => {
      render(<ServiceCodesPage />);
      await waitFor(() => screen.getAllByText(/^Edit$/));

      const [firstEdit] = screen.getAllByText(/^Edit$/);
      fireEvent.click(firstEdit!);

      const dialog = screen.getByRole('dialog');
      expect(within(dialog).queryByRole('checkbox', { name: /billable/i })).not.toBeInTheDocument();
    });

    it('Edit dialog has exactly one checkbox (Active) — no Billable', async () => {
      render(<ServiceCodesPage />);
      await waitFor(() => screen.getAllByText(/^Edit$/));

      const [firstEdit] = screen.getAllByText(/^Edit$/);
      fireEvent.click(firstEdit!);

      const dialog = screen.getByRole('dialog');
      const allCheckboxes = within(dialog).getAllByRole('checkbox');
      expect(allCheckboxes).toHaveLength(1);
      expect(within(dialog).getByRole('checkbox', { name: /active/i })).toBeInTheDocument();
    });

    it('create API call does not include isBillable in the payload', async () => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment
      const user = userEvent.setup();
      const { serviceCodesService: scsMock } = jest.requireMock('@/lib/services') as unknown as {
        serviceCodesService: { create: jest.Mock };
      };
      scsMock.create.mockResolvedValueOnce({
        data: {
          data: {
            id: 'new-sc',
            code: 'new_code',
            name: 'New Code',
            category: 'individual',
            isActive: true,
            createdAt: '2026-01-01T00:00:00Z',
            updatedAt: '2026-01-01T00:00:00Z',
          },
        },
      });

      render(<ServiceCodesPage />);
      await waitFor(() => screen.getByText(/add service type/i));
      fireEvent.click(screen.getByText(/add service type/i));

      const dialog = screen.getByRole('dialog');
      const nameInput = within(dialog).getAllByRole('textbox')[0]!;
      await user.type(nameInput, 'New Code');

      const categorySelect = within(dialog).getByRole('combobox');
      await user.selectOptions(categorySelect, 'individual');

      await user.click(within(dialog).getByRole('button', { name: /create/i }));

      await waitFor(() => expect(scsMock.create).toHaveBeenCalled());

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      const payload: Record<string, unknown> = scsMock.create.mock.calls[0][0];
      expect(payload).not.toHaveProperty('isBillable');
      expect(payload).not.toHaveProperty('is_billable');
      expect(payload).not.toHaveProperty('billable');
    });
  });
});
