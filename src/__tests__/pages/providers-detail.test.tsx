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
  },
  sessionsService: {
    getByProvider: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  serviceCodesService: {
    list: jest.fn().mockResolvedValue({ data: { data: [], meta: { total: 0 } } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

// FullCalendar + PVCalendar mocks (jsdom can't render FC's complex DOM)
jest.mock('@fullcalendar/react', () => ({ __esModule: true, default: () => null }));
jest.mock('@fullcalendar/daygrid', () => ({ __esModule: true, default: {} }));
jest.mock('@fullcalendar/timegrid', () => ({ __esModule: true, default: {} }));
jest.mock('@fullcalendar/interaction', () => ({ __esModule: true, default: {} }));
jest.mock('@/components/ui/fullcalendar-overrides.css', () => ({}), { virtual: true });
jest.mock('@/components/ui/calendar-view', () => ({
  PVCalendar: (props: { legendItems?: { key: string; label: string }[] }) => (
    <div data-testid="pv-calendar">
      {props.legendItems?.map((item: { key: string; label: string }) => (
        <span key={item.key}>{item.label}</span>
      ))}
    </div>
  ),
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
  providerTypeValue: 'eap_counselor',
  providerStatus: 'full_time',
  personnelId: 'EMP-001',
  team: 'Clinical A',
  specializations: ['anxiety'],
  specializationNotes: 'CBT specialist',
  languages: ['english'],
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

  // ── Employment Details ────────────────────────────────────────────────────────

  it('displays Employment Details fields', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Employment Details')).toBeInTheDocument();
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

  it('renders all overview card sections (full-time — no Service Types)', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      const sections = [
        'Personal Information',
        'Employment Details',
        'Licenses',
        'Educational Background',
        'Certifications',
        'Specializations & Languages',
      ];
      for (const section of sections) {
        expect(screen.getByText(section)).toBeInTheDocument();
      }
      // Service Types hidden for full-time providers
      expect(screen.queryByText('Service Types')).not.toBeInTheDocument();
    });
  });

  it('shows Service Types section for part-time providers', async () => {
    mockGetById.mockResolvedValue({
      data: {
        data: { ...TEST_PROVIDER, providerStatus: 'part_time', serviceTypes: ['sc-001'] },
      },
    });
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Service Types')).toBeInTheDocument();
    });
  });

  it('shows Service Types section for consultant providers', async () => {
    mockGetById.mockResolvedValue({
      data: {
        data: { ...TEST_PROVIDER, providerStatus: 'consultant', serviceTypes: ['sc-002'] },
      },
    });
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByText('Service Types')).toBeInTheDocument();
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

  it('shows calendar with working hours info when Calendar tab is clicked', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Calendar' }).click();

    await waitFor(() => {
      expect(screen.getByText(/2 working days configured/)).toBeInTheDocument();
      expect(screen.getByText(/1 blocked date/)).toBeInTheDocument();
    });
  });

  it('shows availability summary badges on Calendar tab', async () => {
    render(<ProviderDetailPage />);
    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'Jane Doe' })).toBeInTheDocument();
    });

    screen.getByRole('button', { name: 'Calendar' }).click();

    await waitFor(() => {
      expect(screen.getByText(/2 Working Days/)).toBeInTheDocument();
      expect(screen.getByText(/1 Blocked Date/)).toBeInTheDocument();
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
