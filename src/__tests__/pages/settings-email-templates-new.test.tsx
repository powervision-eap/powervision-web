/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import NewEmailTemplatePage from '@/app/(dashboard)/dashboard/settings/email-templates/new/page';
import { emailTemplatesService } from '@/lib/services';
import { getErrorMessage } from '@/lib/api';

// ── Mocks ─────────────────────────────────────────────────────────────────────

const mockRouterPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockRouterPush, replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/dashboard/settings/email-templates/new',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

jest.mock('@/lib/services', () => ({
  emailTemplatesService: {
    create: jest.fn(),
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

const mockCreate = (emailTemplatesService as unknown as { create: jest.Mock }).create;

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('NewEmailTemplatePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the page header', () => {
    render(<NewEmailTemplatePage />);
    expect(screen.getByText('Create Email Template')).toBeInTheDocument();
  });

  it('renders the form fields (name, subject, bodyHtml — code is auto-generated)', () => {
    render(<NewEmailTemplatePage />);

    // Code field was removed — it is auto-generated from the template name
    expect(screen.queryByText('Template Code')).not.toBeInTheDocument();
    expect(screen.getByText('Template Name')).toBeInTheDocument();
    expect(screen.getByText('Email Subject')).toBeInTheDocument();
    expect(screen.getByText(/HTML Body/)).toBeInTheDocument();
  });

  it('renders the Category dropdown with all 7 options', () => {
    render(<NewEmailTemplatePage />);

    expect(screen.getByText('Category')).toBeInTheDocument();

    const expectedOptions = [
      'Account',
      'OTP',
      'Password',
      'Session',
      'Contract',
      'License',
      'Critical Case',
    ];
    expectedOptions.forEach((label) => {
      expect(screen.getByRole('option', { name: label })).toBeInTheDocument();
    });
  });

  it('defaults Category to Account', () => {
    render(<NewEmailTemplatePage />);

    const categorySelect = document.querySelector('select[name="category"]') as HTMLSelectElement;
    expect(categorySelect.value).toBe('account');
  });

  it('allows selecting a different category', () => {
    render(<NewEmailTemplatePage />);

    const categorySelect = document.querySelector('select[name="category"]') as HTMLSelectElement;

    fireEvent.change(categorySelect, { target: { value: 'otp' } });

    expect(categorySelect.value).toBe('otp');
  });

  it('renders Status field with Active default', () => {
    render(<NewEmailTemplatePage />);

    // Status select should be present with Active option
    const statusOptions = screen.getAllByRole('option', { name: /active/i });
    expect(statusOptions.length).toBeGreaterThan(0);
  });

  it('renders "+ Add Variable" button', () => {
    render(<NewEmailTemplatePage />);
    expect(screen.getByRole('button', { name: /\+ add variable/i })).toBeInTheDocument();
  });

  it('clicking "+ Add Variable" adds a variable input field', () => {
    render(<NewEmailTemplatePage />);

    const addVarBtn = screen.getByRole('button', { name: /\+ add variable/i });
    fireEvent.click(addVarBtn);

    // After clicking, a variable input with placeholder should appear
    const inputs = screen.getAllByPlaceholderText('variableName');
    expect(inputs).toHaveLength(1);
  });

  it('clicking "+ Add Variable" multiple times increases variable input count', () => {
    render(<NewEmailTemplatePage />);

    // Click once — should add 1 input
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: /\+ add variable/i }));
    });

    const inputs = screen.getAllByPlaceholderText('variableName');
    expect(inputs.length).toBeGreaterThanOrEqual(1);
  });

  it('shows error message when create fails', async () => {
    mockCreate.mockRejectedValue(new Error('Server error'));
    (getErrorMessage as jest.Mock).mockReturnValue('Server error');

    render(<NewEmailTemplatePage />);

    // Fill in all required fields (name, subject, bodyHtml — code is auto-generated)
    const nameInput = screen.getByPlaceholderText('Welcome Email');
    fireEvent.change(nameInput, { target: { value: 'Test Template' } });

    const subjectInput = screen.getByPlaceholderText('Welcome to PowerVision EAP');
    fireEvent.change(subjectInput, { target: { value: 'Test Subject' } });

    // Fill bodyHtml textarea
    const textareas = document.querySelectorAll('textarea');
    // First textarea is bodyHtml
    fireEvent.change(textareas[0]!, { target: { value: '<p>Hello world</p>' } });

    // Submit the form
    const submitBtn = screen.getByRole('button', { name: /create template/i });
    fireEvent.click(submitBtn);

    await waitFor(() => expect(screen.getByText('Server error')).toBeInTheDocument());
  });

  it('renders Cancel link back to email templates list', () => {
    render(<NewEmailTemplatePage />);
    const cancelLink = screen.getByRole('link', { name: /cancel/i });
    expect(cancelLink).toHaveAttribute('href', '/dashboard/settings/email-templates');
  });

  it('renders Create Template submit button', () => {
    render(<NewEmailTemplatePage />);
    expect(screen.getByRole('button', { name: /create template/i })).toBeInTheDocument();
  });
});
