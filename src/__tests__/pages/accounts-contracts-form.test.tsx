/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
/**
 * Tests for the New Contract form on the Contracts page.
 *
 * Covers:
 * - Required-field validation (red borders via aria-invalid + error messages)
 * - Plan Coverage validation surfaces alongside RHF errors on first submit
 * - All controlled fields are captured in the API payload (data-loss regression)
 * - Cancel resets all controlled state
 */
import React from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContractsPage from '@/app/(dashboard)/dashboard/accounts/[id]/contracts/page';

// ── Shared mock state ──────────────────────────────────────────────────────────
const mockAddToast = jest.fn();
const mockErrorToast = jest.fn();

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'acc-1' }),
  usePathname: () => '/dashboard/accounts/acc-1/contracts',
  useRouter: () => ({ push: jest.fn() }),
}));

const mockCreateContract = jest.fn().mockResolvedValue({
  data: {
    data: {
      id: 'cnt-1',
      contractNumber: 'CNT-2026-001',
      programType: 'eap_standard',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      sessionLimit: 0,
      sessionsUsed: 0,
      contractedHeadcount: 100,
      status: 'draft',
      description: null,
      currency: 'PHP',
      rate: 150,
      rateType: 'pepm',
      dependentsIncluded: false,
      postEmploymentDays: 0,
      premiumAccess: false,
      mobilizationFee: null,
      mobilizationFeeNotes: null,
      serviceTypeAllocations: null,
      billingFrequency: 'monthly',
      billingTiming: 'advance',
      postEmploymentSessionsAllowed: null,
      casesCompletionWindowMonths: null,
      isExtension: false,
    },
  },
});

jest.mock('@/lib/services', () => ({
  accountsService: {
    getById: jest.fn().mockResolvedValue({
      data: { data: { id: 'acc-1', name: 'Acme Corp', isActive: true } },
    }),
    getContracts: jest.fn().mockResolvedValue({ data: { data: [] } }),
    getHeadcount: jest.fn().mockResolvedValue({ data: { data: [] } }),
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    createContract: (...args: unknown[]) => mockCreateContract(...args),
  },
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockImplementation((category: string) => {
      if (category === 'eap_plan_type') {
        return Promise.resolve({
          data: {
            data: [
              { value: 'eap_standard', label: 'EAP Standard', isActive: true },
              { value: 'eap_premium', label: 'EAP Premium', isActive: true },
            ],
          },
        });
      }
      // modality
      return Promise.resolve({
        data: {
          data: [
            { value: 'face_to_face', label: 'F2F', isActive: true },
            { value: 'online', label: 'Online', isActive: true },
          ],
        },
      });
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

// ── Helpers ────────────────────────────────────────────────────────────────────

/** Open the "New Contract" form and wait for it to render */
async function openNewContractForm() {
  render(<ContractsPage />);

  // Wait for page to finish loading
  await waitFor(() => {
    expect(screen.getAllByText('Contracts').length).toBeGreaterThan(0);
  });

  // Click "+ New Contract" button
  const newBtn = screen.getByRole('button', { name: /new contract/i });
  await userEvent.click(newBtn);

  // Wait for the form card to appear (CardTitle renders as h3)
  await waitFor(() => {
    expect(screen.getByRole('heading', { name: 'New Contract' })).toBeInTheDocument();
  });
}

/** Returns the new-contract <form> element */
function getForm(): HTMLFormElement {
  const btn = screen.getByRole('button', { name: /create contract/i });
  const form = btn.closest('form');
  expect(form).toBeInTheDocument();
  return form as HTMLFormElement;
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('New Contract form — validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('submitting empty form shows required-field error messages', async () => {
    await openNewContractForm();

    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByText('Contract number is required')).toBeInTheDocument();
      expect(screen.getByText('Plan type is required')).toBeInTheDocument();
      expect(screen.getByText('Start date is required')).toBeInTheDocument();
      expect(screen.getByText('End date is required')).toBeInTheDocument();
    });
  });

  it('submitting empty form sets aria-invalid on required fields', async () => {
    await openNewContractForm();

    fireEvent.submit(getForm());

    await waitFor(() => {
      const contractNumberInput = screen.getByLabelText(/contract number/i);
      expect(contractNumberInput).toHaveAttribute('aria-invalid', 'true');
    });

    // Date inputs
    const startDateInput = screen.getByLabelText(/start date/i);
    const endDateInput = screen.getByLabelText(/end date/i);
    expect(startDateInput).toHaveAttribute('aria-invalid', 'true');
    expect(endDateInput).toHaveAttribute('aria-invalid', 'true');
  });

  it('submitting empty form shows coverage error alongside field errors', async () => {
    await openNewContractForm();

    fireEvent.submit(getForm());

    await waitFor(() => {
      // RHF field errors
      expect(screen.getByText('Contract number is required')).toBeInTheDocument();
      // Coverage error (surfaced by the onContractValidationError wrapper)
      expect(screen.getByText('Select at least one coverage type')).toBeInTheDocument();
    });
  });

  it('submitting empty form shows validation error toast', async () => {
    await openNewContractForm();

    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(mockErrorToast).toHaveBeenCalledWith(
        'Missing required fields',
        'Please fill in all required fields marked with an asterisk.',
      );
    });
  });

  it('submitting empty form does not call createContract API', async () => {
    await openNewContractForm();

    fireEvent.submit(getForm());

    await waitFor(() => {
      expect(screen.getByText('Contract number is required')).toBeInTheDocument();
    });

    expect(mockCreateContract).not.toHaveBeenCalled();
  });
});

describe('New Contract form — controlled fields saved in API payload', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('submits rate, rateType, description, billing, premiumAccess to API', async () => {
    await openNewContractForm();

    const form = getForm();

    // Fill required fields
    await userEvent.type(screen.getByLabelText(/contract number/i), 'CNT-2026-001');
    // Plan Type — select the option
    const planSelect = within(form).getByLabelText(/plan type/i);
    fireEvent.change(planSelect, { target: { value: 'eap_standard' } });
    // Dates
    fireEvent.change(screen.getByLabelText(/start date/i), {
      target: { value: '2026-01-01' },
    });
    fireEvent.change(screen.getByLabelText(/end date/i), {
      target: { value: '2026-12-31' },
    });

    // Fill the controlled optional fields that were previously lost
    const rateInput = screen.getByLabelText(/rate per employee/i);
    await userEvent.type(rateInput, '150');

    // Description
    const descriptionInput = screen.getByPlaceholderText(/contract description/i);
    await userEvent.type(descriptionInput, 'Test contract description');

    // Billing Frequency
    const billingFreqSelect = within(form).getByLabelText(/billing frequency/i);
    fireEvent.change(billingFreqSelect, { target: { value: 'monthly' } });

    // Billing Timing
    const billingTimingSelect = within(form).getByLabelText(/billing timing/i);
    fireEvent.change(billingTimingSelect, { target: { value: 'advance' } });

    // Plan Coverage — click Employees
    const employeesBtn = screen.getByRole('button', { name: /^employees active/i });
    await userEvent.click(employeesBtn);

    // Submit
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockCreateContract).toHaveBeenCalledTimes(1);
    });

    const payload = mockCreateContract.mock.calls[0][1];

    // Previously lost fields — now captured from controlled state
    expect(payload.rate).toBe(150);
    expect(payload.rateType).toBe('pepm');
    expect(payload.description).toBe('Test contract description');
    expect(payload.billingFrequency).toBe('monthly');
    expect(payload.billingTiming).toBe('advance');
    expect(payload.premiumAccess).toBe(false);

    // Required fields still work
    expect(payload.contractNumber).toBe('CNT-2026-001');
    expect(payload.programType).toBe('eap_standard');
    expect(payload.startDate).toBe('2026-01-01');
    expect(payload.endDate).toBe('2026-12-31');
  });

  it('submits flat rate type correctly', async () => {
    await openNewContractForm();

    const form = getForm();

    // Fill required fields
    await userEvent.type(screen.getByLabelText(/contract number/i), 'CNT-FLAT-001');
    const planSelect = within(form).getByLabelText(/plan type/i);
    fireEvent.change(planSelect, { target: { value: 'eap_standard' } });
    fireEvent.change(screen.getByLabelText(/start date/i), {
      target: { value: '2026-01-01' },
    });
    fireEvent.change(screen.getByLabelText(/end date/i), {
      target: { value: '2026-12-31' },
    });

    // Select flat rate type
    const flatBtn = screen.getByRole('button', { name: /monthly flat fee/i });
    await userEvent.click(flatBtn);

    // Enter flat rate amount
    const monthlyInput = screen.getByLabelText(/monthly amount/i);
    await userEvent.type(monthlyInput, '25000');

    // Plan Coverage
    const employeesBtn = screen.getByRole('button', { name: /^employees active/i });
    await userEvent.click(employeesBtn);

    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockCreateContract).toHaveBeenCalledTimes(1);
    });

    const payload = mockCreateContract.mock.calls[0][1];
    expect(payload.rate).toBe(25000);
    expect(payload.rateType).toBe('monthly_fee');
  });

  it('submits null for empty optional fields (not undefined)', async () => {
    await openNewContractForm();

    const form = getForm();

    // Fill only required fields — leave all optional fields empty
    await userEvent.type(screen.getByLabelText(/contract number/i), 'CNT-MIN-001');
    const planSelect = within(form).getByLabelText(/plan type/i);
    fireEvent.change(planSelect, { target: { value: 'eap_standard' } });
    fireEvent.change(screen.getByLabelText(/start date/i), {
      target: { value: '2026-06-01' },
    });
    fireEvent.change(screen.getByLabelText(/end date/i), {
      target: { value: '2026-12-31' },
    });

    // Plan Coverage
    const employeesBtn = screen.getByRole('button', { name: /^employees active/i });
    await userEvent.click(employeesBtn);

    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockCreateContract).toHaveBeenCalledTimes(1);
    });

    const payload = mockCreateContract.mock.calls[0][1];
    // Empty optional fields should be null, not undefined
    expect(payload.rate).toBeNull();
    expect(payload.description).toBeNull();
    expect(payload.billingFrequency).toBeNull();
    expect(payload.billingTiming).toBeNull();
    expect(payload.postEmploymentSessionsAllowed).toBeNull();
    expect(payload.casesCompletionWindowMonths).toBeNull();
    expect(payload.premiumAccess).toBe(false);
    // rateType always has a value (defaults to 'pepm')
    expect(payload.rateType).toBe('pepm');
  });
});

describe('New Contract form — cancel resets all state', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('cancel button clears all form fields', async () => {
    await openNewContractForm();

    // Fill some fields
    await userEvent.type(screen.getByLabelText(/contract number/i), 'CNT-CANCEL');
    const rateInput = screen.getByLabelText(/rate per employee/i);
    await userEvent.type(rateInput, '999');
    const descInput = screen.getByPlaceholderText(/contract description/i);
    await userEvent.type(descInput, 'Will be cancelled');

    // Click Cancel
    const cancelBtn = screen.getByRole('button', { name: /cancel/i });
    await userEvent.click(cancelBtn);

    // Form should be hidden (CardTitle h3 gone)
    expect(screen.queryByRole('heading', { name: 'New Contract' })).not.toBeInTheDocument();

    // Re-open — fields should be reset
    const newBtn = screen.getByRole('button', { name: /new contract/i });
    await userEvent.click(newBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'New Contract' })).toBeInTheDocument();
    });

    // Rate input should be empty (not '999')
    const rateInputAfter = screen.getByLabelText(/rate per employee/i);
    expect(rateInputAfter).toHaveValue(null);

    // Description should be empty
    const descAfter = screen.getByPlaceholderText(/contract description/i);
    expect(descAfter).toHaveValue('');
  });
});
