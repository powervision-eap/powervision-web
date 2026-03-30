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
  EMAIL_TEMPLATE_CATEGORIES: [
    'account',
    'otp',
    'password',
    'session',
    'contract',
    'license',
    'critical_case',
  ],
  EMAIL_TEMPLATE_CATEGORY_LABELS: {
    account: 'Account',
    otp: 'OTP',
    password: 'Password',
    session: 'Session',
    contract: 'Contract',
    license: 'License',
    critical_case: 'Critical Case',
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

/**
 * Mock the MailyEditor component so we don't load TipTap / @maily-to/core in tests.
 * Renders a test-friendly div that exposes the variables prop for assertions.
 */
let capturedMailyProps: {
  variables?: string[];
  defaultValue?: Record<string, unknown> | null;
} = {};

jest.mock('@/components/email-templates', () => ({
  MailyEditor: (props: {
    variables?: string[];
    defaultValue?: Record<string, unknown> | null;
    onChange: (json: Record<string, unknown>) => void;
  }) => {
    capturedMailyProps = { variables: props.variables, defaultValue: props.defaultValue };
    return (
      <div data-testid="maily-editor">
        {(props.variables ?? []).map((v: string) => (
          <span key={v} data-testid={`maily-var-${v}`}>
            {`{{${v}}}`}
          </span>
        ))}
      </div>
    );
  },
}));

const mockGetById = (emailTemplatesService as unknown as { getById: jest.Mock }).getById;
const mockUpdate = (emailTemplatesService as unknown as { update: jest.Mock }).update;
const mockPreview = (emailTemplatesService as unknown as { preview: jest.Mock }).preview;

// ── Fixtures ──────────────────────────────────────────────────────────────────

/** Legacy template — no designJson, uses raw HTML textarea */
const mockLegacyTemplate = {
  id: 'tpl-uuid',
  category: 'account',
  code: 'welcome_email',
  name: 'Welcome Email',
  subject: 'Welcome to PowerVision EAP',
  bodyHtml: '<p>Hello {{firstName}},</p><p>Welcome to our platform.</p>',
  bodyText: 'Hello, welcome.',
  variables: ['firstName', 'lastName'],
  designJson: null,
  isActive: true,
  accountId: null,
  headerHtml: null,
  footerHtml: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-02-01T00:00:00Z',
};

/** Maily template — has designJson, uses the visual drag-and-drop editor */
const mockMailyTemplate = {
  ...mockLegacyTemplate,
  id: 'tpl-maily-uuid',
  code: 'ACCOUNT_LOCKED',
  name: 'Account Locked',
  subject: 'Your Account Has Been Locked',
  bodyHtml: '<p>Hi, your account has been locked.</p>',
  variables: ['firstName', 'lockDuration', 'supportEmail'],
  designJson: {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'Hi, your account has been locked.' }],
      },
    ],
  },
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('EditEmailTemplatePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedMailyProps = {};
    mockUpdate.mockResolvedValue({ data: { data: mockLegacyTemplate } });
    mockPreview.mockResolvedValue({ data: { data: { html: '<p>Rendered preview</p>' } } });
  });

  // ── Loading & error states ────────────────────────────────────────────────

  it('renders loading skeleton while data fetches', () => {
    mockGetById.mockReturnValue(new Promise(() => {}));

    render(<EditEmailTemplatePage />);
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders the page header after data loads', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());
  });

  it('renders error state when fetch fails', async () => {
    mockGetById.mockRejectedValue(new Error('Template not found'));
    (getErrorMessage as jest.Mock).mockReturnValue('Template not found');

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Template not found')).toBeInTheDocument());
  });

  // ── Legacy HTML template path ─────────────────────────────────────────────

  it('populates form with fetched template data', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    expect(screen.getByDisplayValue('Welcome Email')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Welcome to PowerVision EAP')).toBeInTheDocument();
  });

  it('renders HTML textarea for legacy templates (no designJson)', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    // Legacy path shows HTML Body label and textarea
    expect(screen.getByText(/HTML Body/)).toBeInTheDocument();
    // Maily editor should NOT be rendered
    expect(screen.queryByTestId('maily-editor')).not.toBeInTheDocument();
  });

  it('renders detected variables from bodyHtml for legacy templates', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    // The auto-detect effect should find {{firstName}} in the body HTML
    await waitFor(() => {
      expect(screen.getByText('{{firstName}}')).toBeInTheDocument();
    });
  });

  // ── Maily visual editor path ──────────────────────────────────────────────

  it('renders Maily editor for templates with designJson', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockMailyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    // Maily editor should be rendered
    expect(screen.getByTestId('maily-editor')).toBeInTheDocument();
    // HTML textarea label should NOT be present
    expect(screen.queryByText(/HTML Body/)).not.toBeInTheDocument();
  });

  it('passes form-declared variables (not detectedVars) to the Maily editor', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockMailyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByTestId('maily-editor')).toBeInTheDocument());

    // The MailyEditor should receive the form's declared variables:
    // ['firstName', 'lockDuration', 'supportEmail'] — from the template, not from bodyHtml regex
    expect(capturedMailyProps.variables).toEqual(['firstName', 'lockDuration', 'supportEmail']);

    // Each variable should render as a pill inside the mocked editor
    expect(screen.getByTestId('maily-var-firstName')).toBeInTheDocument();
    expect(screen.getByTestId('maily-var-lockDuration')).toBeInTheDocument();
    expect(screen.getByTestId('maily-var-supportEmail')).toBeInTheDocument();
  });

  it('passes designJson as defaultValue to the Maily editor', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockMailyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByTestId('maily-editor')).toBeInTheDocument());

    // The editor should receive the TipTap JSON document
    expect(capturedMailyProps.defaultValue).toEqual(mockMailyTemplate.designJson);
  });

  it('does NOT pass bodyHtml-regex variables to the Maily editor', async () => {
    // The bodyHtml contains "{{firstName}}" but designJson variables are
    // stored in TipTap JSON nodes. The Maily editor should receive the form's
    // declared variables list, not the regex-detected ones from bodyHtml.
    const templateWithMismatch = {
      ...mockMailyTemplate,
      // bodyHtml mentions {{otpCode}} but form variables don't include it
      bodyHtml: '<p>Your code is {{otpCode}}</p>',
      variables: ['firstName', 'lockDuration'],
    };
    mockGetById.mockResolvedValue({ data: { data: templateWithMismatch } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByTestId('maily-editor')).toBeInTheDocument());

    // Should have form variables, NOT regex-detected 'otpCode' from bodyHtml
    expect(capturedMailyProps.variables).toEqual(['firstName', 'lockDuration']);
    expect(screen.queryByTestId('maily-var-otpCode')).not.toBeInTheDocument();
  });

  // ── Shared controls ───────────────────────────────────────────────────────

  it('renders the Render Preview button', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /render preview/i })).toBeInTheDocument();
  });

  it('renders Save Changes submit button', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });

  it('renders Cancel link back to email templates list', async () => {
    mockGetById.mockResolvedValue({ data: { data: mockLegacyTemplate } });

    render(<EditEmailTemplatePage />);

    await waitFor(() => expect(screen.getByText('Edit Email Template')).toBeInTheDocument());

    const cancelLink = screen.getByRole('link', { name: /cancel/i });
    expect(cancelLink).toHaveAttribute('href', '/dashboard/settings/email-templates');
  });
});
