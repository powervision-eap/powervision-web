/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import EditProviderPage from '@/app/(dashboard)/dashboard/providers/[id]/edit/page';
import { providersService } from '@/lib/services';

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'prov-uuid' }),
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboard/providers/prov-uuid/edit',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  providersService: {
    getById: jest.fn(),
    update: jest.fn(),
  },
  usersService: {
    getById: jest.fn().mockResolvedValue({ data: { data: { roleEntity: { name: 'Provider' } } } }),
    listProviderUsers: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
  referenceDataService: {
    getByCategory: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn(), error: jest.fn() }),
}));

jest.mock('@/hooks/use-form-validation', () => ({
  useFormValidation: () => ({ formRef: { current: null }, onValidationError: jest.fn() }),
}));

jest.mock('@/hooks', () => ({
  useReferenceLabels: () => ({ resolve: (v: string) => v }),
  useModulePermissions: () => ({
    canCreate: true,
    canRead: true,
    canUpdate: true,
    canDelete: true,
  }),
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

// ── Typed mocks ────────────────────────────────────────────────────────────────

const mockGetById = (providersService as unknown as { getById: jest.Mock }).getById;

const TEST_PROVIDER = {
  id: 'prov-uuid',
  userId: 'user-uuid',
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  title: 'dr',
  phone: null,
  workPhone: null,
  licenseNumber: null,
  licenseTypeValue: null,
  licenses: [],
  providerTypeValue: 'full_time',
  providerStatus: 'active',
  personnelId: 'EMP-001',
  team: 'Team A',
  specializations: [],
  specializationNotes: null,
  languages: [],
  dialects: [],
  sessionModes: [],
  serviceTypes: [],
  bio: null,
  startDate: '2024-01-15',
  endDate: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-06-01T00:00:00Z',
  location: null,
  activities: null,
  educations: [],
  certifications: [],
};

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('EditProviderPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetById.mockResolvedValue({ data: { data: TEST_PROVIDER } });
  });

  it('shows loading skeleton while fetching provider', () => {
    mockGetById.mockReturnValue(new Promise(() => {})); // never resolves
    render(<EditProviderPage />);
    // Skeleton divs are present
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders page header with "Edit Provider" after loading', async () => {
    render(<EditProviderPage />);
    await waitFor(() => {
      expect(screen.getAllByText('Edit Provider').length).toBeGreaterThan(0);
    });
  });

  it('renders breadcrumbs with provider name and Providers link', async () => {
    render(<EditProviderPage />);
    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Providers' })).toHaveAttribute(
        'href',
        '/dashboard/providers',
      );
      expect(screen.getByRole('link', { name: 'Jane Doe' })).toHaveAttribute(
        'href',
        '/dashboard/providers/prov-uuid',
      );
    });
  });

  it('renders the ProviderForm in edit mode (no User Account card)', async () => {
    render(<EditProviderPage />);
    await waitFor(() => {
      // Edit mode: no User Account card
      expect(screen.queryByText('User Account')).not.toBeInTheDocument();
      // Edit mode: "Save Changes" submit button
      expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
    });
  });

  it('pre-fills title from provider data', async () => {
    render(<EditProviderPage />);
    await waitFor(() => {
      expect(screen.getByLabelText('Title')).toHaveValue('dr');
    });
  });

  it('pre-fills start date from provider data', async () => {
    render(<EditProviderPage />);
    await waitFor(() => {
      expect(screen.getByLabelText('Start Date')).toHaveValue('2024-01-15');
    });
  });

  it('shows error state when API fails', async () => {
    mockGetById.mockRejectedValue(new Error('Provider not found'));
    render(<EditProviderPage />);
    await waitFor(() => {
      expect(screen.getByText('Provider not found')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });
  });
});
