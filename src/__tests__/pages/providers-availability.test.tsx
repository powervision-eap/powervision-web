/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import ProviderAvailabilityPage from '@/app/(dashboard)/dashboard/providers/[id]/availability/page';
import { providersService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'prov-uuid' }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/dashboard/providers/prov-uuid/availability',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  providersService: {
    getById: jest.fn(),
    getAvailabilities: jest.fn(),
    createAvailability: jest.fn(),
    deleteAvailability: jest.fn(),
  },
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn(), error: jest.fn(), success: jest.fn() }),
}));

const mockGetById = (providersService as unknown as { getById: jest.Mock }).getById;
const mockGetAvailabilities = (providersService as unknown as { getAvailabilities: jest.Mock })
  .getAvailabilities;
const mockCreateAvailability = (providersService as unknown as { createAvailability: jest.Mock })
  .createAvailability;
const mockDeleteAvailability = (providersService as unknown as { deleteAvailability: jest.Mock })
  .deleteAvailability;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockProvider = {
  id: 'prov-uuid',
  firstName: 'Dr. Jane',
  lastName: 'Smith',
  email: 'jane.smith@example.com',
  isActive: true,
};

const mockAvailabilities = [
  {
    id: 'av-1',
    providerId: 'prov-uuid',
    dayOfWeek: 1, // Monday
    startTime: '09:00',
    endTime: '17:00',
    isRecurring: true,
    isBlocked: false,
    specificDate: null,
    reason: null,
  },
  {
    id: 'av-2',
    providerId: 'prov-uuid',
    dayOfWeek: 3, // Wednesday
    startTime: '10:00',
    endTime: '15:00',
    isRecurring: true,
    isBlocked: false,
    specificDate: null,
    reason: null,
  },
];

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('ProviderAvailabilityPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateAvailability.mockResolvedValue({ data: { data: {} } });
    mockDeleteAvailability.mockResolvedValue({ data: { data: {} } });
  });

  it('renders loading skeleton while data fetches', () => {
    mockGetById.mockReturnValue(new Promise(() => {}));
    mockGetAvailabilities.mockReturnValue(new Promise(() => {}));

    render(<ProviderAvailabilityPage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders provider name after fetch', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetAvailabilities.mockResolvedValue({ data: { data: [] } });

    render(<ProviderAvailabilityPage />);

    await waitFor(() => expect(screen.getByText('Working Hours')).toBeInTheDocument());
    expect(screen.getAllByText(/Dr\. Jane Smith/).length).toBeGreaterThan(0);
  });

  it('renders existing availability slots with day names', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetAvailabilities.mockResolvedValue({ data: { data: mockAvailabilities } });

    render(<ProviderAvailabilityPage />);

    await waitFor(() => expect(screen.getByText('Monday')).toBeInTheDocument());
    expect(screen.getByText('Wednesday')).toBeInTheDocument();
  });

  it('clicking "Add Slot" button shows the add form', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetAvailabilities.mockResolvedValue({ data: { data: [] } });

    render(<ProviderAvailabilityPage />);

    await waitFor(() => expect(screen.getByText('Working Hours')).toBeInTheDocument());

    // Form should not be visible initially
    expect(screen.queryByText('New Availability Slot')).not.toBeInTheDocument();

    const addBtn = screen.getByRole('button', { name: /\+ add slot/i });
    fireEvent.click(addBtn);

    expect(screen.getByText('New Availability Slot')).toBeInTheDocument();
  });

  it('delete button calls deleteAvailability', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetAvailabilities.mockResolvedValue({ data: { data: mockAvailabilities } });

    render(<ProviderAvailabilityPage />);

    await waitFor(() => expect(screen.getByText('Monday')).toBeInTheDocument());

    const removeButtons = screen.getAllByRole('button', { name: /remove/i });
    expect(removeButtons.length).toBeGreaterThan(0);
    fireEvent.click(removeButtons[0]!);

    await waitFor(() => expect(mockDeleteAvailability).toHaveBeenCalledTimes(1));
    expect(mockDeleteAvailability).toHaveBeenCalledWith('av-1');
  });

  it('renders error state with Try Again button when fetch fails', async () => {
    mockGetById.mockRejectedValue(new Error('Network error'));
    mockGetAvailabilities.mockRejectedValue(new Error('Network error'));
    (getErrorMessage as jest.Mock).mockReturnValue('Network error');

    render(<ProviderAvailabilityPage />);

    await waitFor(() => expect(screen.getByText('Network error')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
