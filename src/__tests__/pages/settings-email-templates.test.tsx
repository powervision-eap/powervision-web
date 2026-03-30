/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent, within } from '@testing-library/react';
import EmailTemplatesPage from '@/app/(dashboard)/dashboard/settings/email-templates/page';
import { emailTemplatesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

jest.mock('@/lib/services', () => ({
  emailTemplatesService: {
    list: jest.fn(),
  },
}));

jest.mock('@/lib/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
  getErrorMessage: jest.fn((err: unknown) => (err instanceof Error ? err.message : 'An error')),
}));

const mockList = (emailTemplatesService as unknown as { list: jest.Mock }).list;

// ── Fixtures ──────────────────────────────────────────────────────────────────

// code is the backend field: e.g. 'onboarding_welcome', 'security_otp'
// getCategoryFromCode() on the page derives the display label from the first segment.
function makeTemplate(id: string, code: string, isActive = true) {
  return {
    id,
    accountId: null,
    code,
    name: `Template ${id}`,
    subject: `Subject for ${id}`,
    bodyHtml: `<p>Body for ${id}</p>`,
    bodyText: `Body for ${id}`,
    variables: ['user.firstName', 'user.email'],
    isActive,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-02-01T00:00:00Z',
  };
}

const fixtureTemplates = [
  makeTemplate('t1', 'onboarding_welcome', true),
  makeTemplate('t2', 'onboarding_invite', false),
  makeTemplate('t3', 'security_otp', true),
  makeTemplate('t4', 'scheduling_reminder', true),
];

const makeSuccess = (data = fixtureTemplates) => ({
  data: { data },
});

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('EmailTemplatesPage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders loading skeleton while data fetches', () => {
    // Never resolves during this test
    mockList.mockReturnValue(new Promise(() => {}));
    render(<EmailTemplatesPage />);
    // Loading skeleton: pulse divs
    const skeletons = document.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders template list with name, subject, type badge, and status badge', async () => {
    mockList.mockResolvedValue(makeSuccess());
    render(<EmailTemplatesPage />);

    await waitFor(() => expect(screen.getByText('Template t1')).toBeInTheDocument());

    // Names
    expect(screen.getByText('Template t2')).toBeInTheDocument();
    expect(screen.getByText('Template t3')).toBeInTheDocument();

    // Subjects
    expect(screen.getByText('Subject: Subject for t1')).toBeInTheDocument();

    // Category badges derived from code prefix (getCategoryFromCode):
    // 'onboarding_*' → 'Onboarding', 'security_*' → 'Security'
    expect(screen.getAllByText('Onboarding').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Security').length).toBeGreaterThanOrEqual(1);

    // Inactive badge for t2
    expect(screen.getAllByText('Inactive').length).toBeGreaterThanOrEqual(1);
  });

  it('stat cards show correct counts', async () => {
    mockList.mockResolvedValue(makeSuccess());
    render(<EmailTemplatesPage />);

    await waitFor(() => expect(screen.getByText('Template t1')).toBeInTheDocument());

    // Scope each count to its card label sibling to avoid ambiguity
    const totalCard = screen.getByText('Total Templates').parentElement!;
    expect(within(totalCard).getByText('4')).toBeInTheDocument();

    const activeCard = screen.getByText('Active').parentElement!;
    expect(within(activeCard).getByText('3')).toBeInTheDocument();

    // "Inactive" appears as both a card label and a badge — use getAllByText and pick the stat card
    const inactiveLabels = screen.getAllByText('Inactive');
    const inactiveStatLabel = inactiveLabels.find((el) => el.tagName === 'P');
    expect(inactiveStatLabel).toBeDefined();
    const inactiveCard = inactiveStatLabel!.parentElement!;
    expect(within(inactiveCard).getByText('1')).toBeInTheDocument();
  });

  it('category filter buttons filter templates by type', async () => {
    mockList.mockResolvedValue(makeSuccess());
    render(<EmailTemplatesPage />);

    await waitFor(() => expect(screen.getByText('Template t1')).toBeInTheDocument());

    // Click 'Security' filter — derived from 'security_otp' code prefix
    const securityBtn = screen
      .getAllByRole('button')
      .find((b) => b.textContent?.trim() === 'Security');
    expect(securityBtn).toBeDefined();
    fireEvent.click(securityBtn!);

    // Only t3 should be visible
    expect(screen.getByText('Template t3')).toBeInTheDocument();
    expect(screen.queryByText('Template t1')).not.toBeInTheDocument();
  });

  it('each template row has an active "Preview & Edit" link to the edit page', async () => {
    mockList.mockResolvedValue(makeSuccess());
    render(<EmailTemplatesPage />);

    await waitFor(() => expect(screen.getByText('Template t1')).toBeInTheDocument());

    // Each row should have a "Preview & Edit" link (rendered as <a> via Button asChild + Link)
    const editLinks = screen.getAllByRole('link', { name: /preview.*edit/i });
    expect(editLinks.length).toBe(fixtureTemplates.length);

    // Each link should point to the correct edit route
    fixtureTemplates.forEach((t, i) => {
      expect(editLinks[i]).toHaveAttribute(
        'href',
        `/dashboard/settings/email-templates/${t.id}/edit`,
      );
    });
  });

  it('error state renders error message and "Try Again" button', async () => {
    mockList.mockRejectedValue(new Error('Network error'));
    (getErrorMessage as jest.Mock).mockReturnValue('Network error');

    render(<EmailTemplatesPage />);

    await waitFor(() => expect(screen.getByText('Network error')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
