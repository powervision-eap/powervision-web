/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import EditEmailTemplatePage from '@/app/(dashboard)/dashboard/settings/email-templates/[id]/edit/page';
import { emailTemplatesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockRouterPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockRouterPush, replace: jest.fn(), back: jest.fn() }),
  useParams: () => ({ id: 'tpl-uuid' }),
  usePathname: () => '/dashboard/settings/email-templates/tpl-uuid/edit',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/lib/services', () => ({
  emailTemplatesService: {
    getById: jest.fn(),
    update: jest.fn(),
    preview: jest.fn(),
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

const mockGetById = (emailTemplatesService as unknown as { getById: jest.Mock }).getById;
const mockUpdate = (emailTemplatesService as unknown as { update: jest.Mock }).update;
const mockPreview = (emailTemplatesService as unknown as { preview: jest.Mock }).preview;

// ── Fixtures ──────────────────────────────────────────────────────────────────

const mockTemplate = {
  id: 'tpl-uuid',
  code: 'welcome_email',
  name: 'Welcome Email',
  subject: 'Welcome to PowerVision EAP',
  bodyHtml: '<p>Hello {{firstName}},</p><p>Welcome to our platform.</p>',
  bodyText: 'Hello, welcome.',
  variables: ['firstName', 'lastName'],
  isActive: true,
  accountId: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-02-01T00:00:00Z',
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('EditEmailTemplatePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdate.mockResolvedValue({ data: { data: mockTemplate } });
    mockPreview.mockResolvedValue({ data: { data: { html: '<p>Rendered preview</p>' } } });
  });

  it('renders loading skeleton while data fetches', () => {
    mockGetById.mockReturnValue(new Promise(() => {}));

    render(<EditEmailTemplatePage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders the page header after data loads', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());
  });

  it('populates form with fetched template data', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    // Code field is no longer editable (auto-generated) — not rendered as an input
    expect(screen.queryByDisplayValue('welcome_email')).not.toBeInTheDocument();

    // Template name should be populated
    expect(screen.getByDisplayValue('Welcome Email')).toBeInTheDocument();

    // Subject should be populated
    expect(screen.getByDisplayValue('Welcome to PowerVision EAP')).toBeInTheDocument();
  });

  it('renders detected variables from bodyHtml', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    // The auto-detect effect should find {{firstName}} in the body HTML
    await waitFor(() => {
      expect(screen.getByText('{{firstName}}')).toBeInTheDocument();
    });
  });

  it('renders the Render Preview button', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /render preview/i })).toBeInTheDocument();
  });

  it('renders Save Changes submit button', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });

  it('renders error state when fetch fails', async () => {
    mockGetById.mockRejectedValue(new Error('Template not found'));
    (getErrorMessage as jest.Mock).mockReturnValue('Template not found');

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Template not found')).toBeInTheDocument());
  });

  it('renders Cancel link back to email templates list', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    const cancelLink = screen.getByRole('link', { name: /cancel/i });
    expect(cancelLink).toHaveAttribute('href', '/dashboard/settings/email-templates');
  });
});
