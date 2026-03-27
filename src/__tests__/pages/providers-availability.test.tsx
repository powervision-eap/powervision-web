/* eslint-disable @typescript-eslint/no-unsafe-return */
import { render, screen, waitFor, fireEvent } from '@testing-library/react';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'provider-uuid' }),
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboard/providers/provider-uuid/availability',
}));

// Mock services
const mockGetById = jest.fn();
const mockGetAvailabilities = jest.fn();
const mockCreateAvailability = jest.fn();
const mockDeleteAvailability = jest.fn();

jest.mock('@/lib/services', () => ({
  providersService: {
    getById: (...args: unknown[]) => mockGetById(...args),
    getAvailabilities: (...args: unknown[]) => mockGetAvailabilities(...args),
    createAvailability: (...args: unknown[]) => mockCreateAvailability(...args),
    deleteAvailability: (...args: unknown[]) => mockDeleteAvailability(...args),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

jest.mock('@/hooks/usePermission', () => ({
  useModulePermissions: () => ({
    canCreate: true,
    canRead: true,
    canUpdate: true,
    canDelete: true,
  }),
}));

jest.mock('@/stores/auth-store', () => ({
  useAuthStore: () => ({ user: { id: 'user-1', firstName: 'Test', lastName: 'User' } }),
}));

import ProviderAvailabilityPage from '@/app/(dashboard)/dashboard/providers/[id]/availability/page';

const mockProvider = {
  id: 'provider-uuid',
  firstName: 'Jane',
  lastName: 'Doe',
};

const mockAvailabilities = [
  {
    id: 'slot-1',
    providerId: 'provider-uuid',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '17:00',
    isRecurring: true,
    isBlocked: false,
    specificDate: null,
    reason: null,
  },
  {
    id: 'blocked-1',
    providerId: 'provider-uuid',
    dayOfWeek: null,
    startTime: '00:00',
    endTime: '23:59',
    isRecurring: false,
    isBlocked: true,
    specificDate: '2026-04-15',
    reason: 'Training Day',
  },
];

describe('ProviderAvailabilityPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetById.mockResolvedValue({ data: { data: mockProvider } });
    mockGetAvailabilities.mockResolvedValue({ data: { data: mockAvailabilities } });
  });

  it('renders loading skeleton while data fetches', () => {
    mockGetById.mockReturnValue(new Promise(() => {}));
    mockGetAvailabilities.mockReturnValue(new Promise(() => {}));
    render(<ProviderAvailabilityPage />);
    expect(document.querySelector('.animate-pulse')).toBeTruthy();
  });

  it('renders weekly schedule heading and Save button after fetch', async () => {
    render(<ProviderAvailabilityPage />);
    await waitFor(() => {
      expect(screen.getByText('Weekly Schedule')).toBeInTheDocument();
      expect(screen.getByText('Save Schedule')).toBeInTheDocument();
    });
  });

  it('renders day checkboxes for the weekly schedule', async () => {
    render(<ProviderAvailabilityPage />);
    await waitFor(() => {
      expect(screen.getByText('Mon')).toBeInTheDocument();
      expect(screen.getByText('Tue')).toBeInTheDocument();
      expect(screen.getByText('Fri')).toBeInTheDocument();
      expect(screen.getByText('Sun')).toBeInTheDocument();
    });
  });

  it('shows blocked dates section with existing blocked date', async () => {
    render(<ProviderAvailabilityPage />);
    await waitFor(() => {
      expect(screen.getByText(/Training Day/)).toBeInTheDocument();
    });
  });

  it('clicking "Block Date" shows the blocked date form', async () => {
    render(<ProviderAvailabilityPage />);
    await waitFor(() => {
      expect(screen.getByText('Working Hours')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('+ Block Date'));
    expect(screen.getByPlaceholderText(/Holiday, training/)).toBeInTheDocument();
  });

  it('renders error state with Try Again button when fetch fails', async () => {
    mockGetById.mockRejectedValue(new Error('Network error'));
    render(<ProviderAvailabilityPage />);
    await waitFor(() => {
      expect(screen.getByText(/Network error/)).toBeInTheDocument();
      expect(screen.getByText('Try Again')).toBeInTheDocument();
    });
  });

  it('has a Save Schedule button', async () => {
    render(<ProviderAvailabilityPage />);
    await waitFor(() => {
      expect(screen.getByText('Save Schedule')).toBeInTheDocument();
    });
  });
});
