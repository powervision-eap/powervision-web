/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ProviderDetailPage from '@/app/(dashboard)/dashboard/providers/[id]/page';
import { providersService } from '@/lib/services';
import type { Provider } from '@/lib/services';

// ── Module mocks ───────────────────────────────────────────────────────────────

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'prov-uuid' }),
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/dashboard/providers/prov-uuid',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  providersService: {
    getById: jest.fn(),
    getAvailabilities: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 'avail-1',
            providerId: 'prov-uuid',
            dayOfWeek: 1,
            startTime: '09:00',
            endTime: '17:00',
            isRecurring: true,
            specificDate: null,
            isBlocked: false,
            reason: null,
          },
          {
            id: 'avail-2',
            providerId: 'prov-uuid',
            dayOfWeek: 2,
            startTime: '10:00',
            endTime: '18:00',
            isRecurring: true,
            specificDate: null,
            isBlocked: false,
            reason: null,
          },
          {
            id: 'avail-blocked',
            providerId: 'prov-uuid',
            dayOfWeek: null,
            startTime: '00:00',
            endTime: '23:59',
            isRecurring: false,
            specificDate: '2024-12-25',
            isBlocked: true,
            reason: 'Christmas',
          },
        ],
      },
    }),
    getServiceAssignments: jest.fn().mockResolvedValue({
      data: {
        data: [
          {
            id: 'assign-1',
            providerId: 'prov-uuid',
            accountId: 'acct-1',
            serviceCodeId: null,
            isPrimary: false,
            startDate: '2024-03-25',
            endDate: null,
            isActive: true,
            createdAt: '2024-03-25T00:00:00Z',
            updatedAt: '2024-03-25T00:00:00Z',
          },
          {
            id: 'assign-2',
            providerId: 'prov-uuid',
            accountId: 'acct-2',
            serviceCodeId: null,
            isPrimary: true,
            startDate: '2024-03-25',
            endDate: null,
            isActive: true,
            createdAt: '2024-03-25T00:00:00Z',
            updatedAt: '2024-03-25T00:00:00Z',
          },
        ],
      },
    }),
  },
  sessionsService: {
    getByProvider: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  accountsService: {
    list: jest.fn().mockResolvedValue({
      data: {
        data: [
          { id: 'acct-1', name: 'Test Company' },
          { id: 'acct-2', name: 'Acme Corp' },
        ],
      },
    }),
  },
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

jest.mock('@/hooks', () => ({
  useReferenceLabels: () => ({ resolve: (v: string) => v }),
}));

// ── Typed mocks ────────────────────────────────────────────────────────────────

const mockGetById = (providersService as unknown as { getById: jest.Mock }).getById;

// ── Fixtures ───────────────────────────────────────────────────────────────────

const TEST_PROVIDER: Provider = {
  id: 'prov-uuid',
  userId: 'user-uuid',
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  title: 'dr',
  phone: '+639171234567',
  workPhone: '+639179876543',
  licenseNumber: 'LIC-001',
  licenseTypeValue: 'psychologist',
  licenses: [
    { licenseNumber: 'LIC-001', licenseType: 'psychologist', licenseExpiration: '2027-06-01' },
  ],
  providerTypeValue: 'full_time',
  providerStatus: 'active',
  personnelId: 'EMP-001',
  team: 'Clinical A',
  specializations: ['anxiety'],
  specializationNotes: 'CBT specialist',
  languages: ['english'],
  dialects: ['tagalog'],
  sessionModes: ['face_to_face'],
  serviceTypes: [],
  bio: 'Experienced psychologist',
  startDate: '2024-01-15',
  endDate: null,
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-06-01T00:00:00Z',
  location: null,
  activities: null,
  educations: [
    { degree: 'MS Psychology', institution: 'UP', fieldOfStudy: 'Clinical', yearGraduated: '2018' },
  ],
  certifications: [
    {
      certificationName: 'Licensed Psychologist',
      issuingOrganization: 'PRC',
      certificationNumber: 'PRC-001',
      issueDate: '2020-01-01',
      expiryDate: '2025-01-01',
    },
  ],
};

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('ProviderDetailPage — overview tab', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetById.mockResolvedValue({ data: { data: TEST_PROVIDER } });
  });

  it('renders provider name in the page header', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      // Name appears in both breadcrumb and h1
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });
  });

  // ── Title display ────────────────────────────────────────────────────────────

  it('displays "Dr." when title is "dr"', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Dr.')).toBeInTheDocument();
    });
  });

  it('displays "Mr." when title is "mr"', async () => {
    mockGetById.mockResolvedValue({
      data: { data: { ...TEST_PROVIDER, title: 'mr' } },
    });
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Mr.')).toBeInTheDocument();
    });
  });

  it('displays "—" when title is null', async () => {
    mockGetById.mockResolvedValue({
      data: { data: { ...TEST_PROVIDER, title: null } },
    });
    render(<ProviderDetailPage />);
    await waitFor(() => {
      // The "Title" label text + "—" value
      const titleLabel = screen.getByText('Title');
      expect(titleLabel).toBeInTheDocument();
      // "—" appears within the same parent
      const parent = titleLabel.closest('div')!;
      expect(parent.textContent).toContain('—');
    });
  });

  // ── Personal Information ─────────────────────────────────────────────────────

  it('displays all Personal Information fields', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Title')).toBeInTheDocument();
      expect(screen.getByText('First Name')).toBeInTheDocument();
      expect(screen.getByText('Last Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Personal / Mobile Phone')).toBeInTheDocument();
      expect(screen.getByText('Work Phone')).toBeInTheDocument();
    });
  });

  // ── Professional Information ─────────────────────────────────────────────────

  it('displays Professional Information fields', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Provider Type')).toBeInTheDocument();
      expect(screen.getByText('Provider Status')).toBeInTheDocument();
      expect(screen.getByText('Personnel ID')).toBeInTheDocument();
      expect(screen.getByText('Team')).toBeInTheDocument();
      expect(screen.getByText('EMP-001')).toBeInTheDocument();
      expect(screen.getByText('Clinical A')).toBeInTheDocument();
    });
  });

  // ── Licenses ─────────────────────────────────────────────────────────────────

  it('displays license data', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('License Number')).toBeInTheDocument();
      expect(screen.getByText('LIC-001')).toBeInTheDocument();
    });
  });

  // ── Certifications ───────────────────────────────────────────────────────────

  it('displays certification data', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Certification Name')).toBeInTheDocument();
      expect(screen.getByText('Licensed Psychologist')).toBeInTheDocument();
      expect(screen.getByText('PRC')).toBeInTheDocument();
    });
  });

  // ── Education ────────────────────────────────────────────────────────────────

  it('displays education data', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Degree / Credential')).toBeInTheDocument();
      expect(screen.getByText('MS Psychology')).toBeInTheDocument();
      expect(screen.getByText('UP')).toBeInTheDocument();
    });
  });

  // ── Start / End Date ─────────────────────────────────────────────────────────

  it('displays Start Date and End Date in Location & Availability', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Start Date')).toBeInTheDocument();
      expect(screen.getByText('End Date')).toBeInTheDocument();
    });
  });

  // ── Bio ──────────────────────────────────────────────────────────────────────

  it('displays bio text', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Experienced psychologist')).toBeInTheDocument();
    });
  });

  // ── All overview sections present ────────────────────────────────────────────

  it('renders all overview card sections', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      const sections = [
        'Personal Information',
        'Professional Information',
        'Licenses',
        'Certifications',
        'Educational Background',
        'Specialties',
        'Service Types',
        'Bio',
      ];
      for (const section of sections) {
        expect(screen.getByText(section)).toBeInTheDocument();
      }
    });
  });

  // ── Edit button links correctly ──────────────────────────────────────────────

  it('Edit Provider button links to edit page', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      const editLink = screen.getByRole('link', { name: /edit provider/i });
      expect(editLink).toHaveAttribute('href', '/dashboard/providers/prov-uuid/edit');
    });
  });

  // ── Working Hours tab ─────────────────────────────────────────────────────────

  it('shows weekly schedule when Working Hours tab is clicked', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Working Hours' }).click();

    await waitFor(() => {
      expect(screen.getByText('Weekly Schedule')).toBeInTheDocument();
      expect(screen.getByText('2 working days configured')).toBeInTheDocument();
    });
  });

  it('shows day names with times for enabled days', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Working Hours' }).click();

    await waitFor(() => {
      // Mon has 09:00-17:00, Tue has 10:00-18:00
      expect(screen.getByText(/09:00 — 17:00/)).toBeInTheDocument();
      expect(screen.getByText(/10:00 — 18:00/)).toBeInTheDocument();
      // Sun should be "Day off"
      expect(screen.getAllByText('Day off').length).toBeGreaterThanOrEqual(1);
    });
  });

  it('shows blocked dates section', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Working Hours' }).click();

    await waitFor(() => {
      expect(screen.getByText('Blocked Dates (1)')).toBeInTheDocument();
      expect(screen.getByText('Blocked')).toBeInTheDocument();
      expect(screen.getByText(/Christmas/)).toBeInTheDocument();
    });
  });

  it('shows Manage Working Hours link', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Working Hours' }).click();

    await waitFor(() => {
      const link = screen.getByRole('link', { name: /manage working hours/i });
      expect(link).toHaveAttribute('href', '/dashboard/providers/prov-uuid/availability');
    });
  });

  // ── Assignments tab ───────────────────────────────────────────────────────────

  it('shows assignment table with account names when Assignments tab is clicked', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    // Click the Assignments tab
    const assignmentsTab = screen.getByRole('button', { name: 'Assignments' });
    assignmentsTab.click();

    await waitFor(() => {
      expect(screen.getByText('Service Assignments (2)')).toBeInTheDocument();
      expect(screen.getByText('Test Company')).toBeInTheDocument();
      expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    });
  });

  it('shows Manage Assignments link on Assignments tab', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Assignments' }).click();

    await waitFor(() => {
      const manageLink = screen.getByRole('link', { name: /manage assignments/i });
      expect(manageLink).toHaveAttribute('href', '/dashboard/providers/prov-uuid/assignments');
    });
  });

  it('shows Primary badge for primary assignments', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Assignments' }).click();

    await waitFor(() => {
      // "Primary" appears as table header AND as a badge — expect both
      expect(screen.getAllByText('Primary').length).toBeGreaterThanOrEqual(2);
    });
  });

  it('shows empty state when no assignments exist', async () => {
    const mockGetAssignments = (providersService as unknown as { getServiceAssignments: jest.Mock })
      .getServiceAssignments;
    mockGetAssignments.mockResolvedValueOnce({ data: { data: [] } });

    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Assignments' }).click();

    await waitFor(() => {
      expect(screen.getByText(/no service assignments yet/i)).toBeInTheDocument();
    });
  });

  // ── Error state ──────────────────────────────────────────────────────────────

  it('shows error message when API fails', async () => {
    mockGetById.mockRejectedValue(new Error('Network error'));
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });
  });
});
