/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires, @typescript-eslint/require-await */
import React from 'react';
import { render, screen, act } from '@testing-library/react';
import BrandingSettingsPage from '@/app/(dashboard)/dashboard/settings/branding/page';

jest.mock('@/lib/services', () => ({
  accountsService: {
    list: jest.fn().mockResolvedValue({ data: { data: [] } }),
    updateBrandColor: jest.fn().mockResolvedValue({ data: { data: {} } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

// Retrieve the mock reference after jest.mock() has run
const { accountsService: mockAccountsService } = require('@/lib/services') as {
  accountsService: { list: jest.Mock; updateBrandColor: jest.Mock };
};

const renderPage = async () => {
  let result: ReturnType<typeof render>;
  await act(async () => {
    result = render(<BrandingSettingsPage />);
  });
  return result!;
};

describe('BrandingSettingsPage', () => {
  beforeEach(() => {
    mockAccountsService.list.mockClear();
    mockAccountsService.list.mockResolvedValue({ data: { data: [] } });
  });

  it('renders page header with title', async () => {
    await renderPage();
    expect(screen.getByText('Branding Settings')).toBeInTheDocument();
  });

  it('does NOT render "Coming Soon" banner (Sprint 2 functional)', async () => {
    await renderPage();
    expect(screen.queryByText('Coming Soon')).not.toBeInTheDocument();
  });

  it('renders color picker input', async () => {
    await renderPage();
    const colorInputs = screen.getAllByDisplayValue(/#[0-9a-fA-F]+/i);
    expect(colorInputs.length).toBeGreaterThan(0);
  });

  it('renders color inputs as enabled (functional in Sprint 2)', async () => {
    await renderPage();
    const colorInputs = screen.getAllByDisplayValue(/#[0-9a-fA-F]+/i);
    colorInputs.forEach((input) => {
      expect(input).not.toBeDisabled();
    });
  });

  it('renders Save Color button', async () => {
    await renderPage();
    expect(screen.getByRole('button', { name: /save color/i })).toBeInTheDocument();
  });

  it('renders "Back to Settings" link pointing to /dashboard/settings', async () => {
    await renderPage();
    const link = screen.getByRole('link', { name: /back to settings/i });
    expect(link).toHaveAttribute('href', '/dashboard/settings');
  });

  it('renders preview section with primary and outline buttons', async () => {
    await renderPage();
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Primary Button')).toBeInTheDocument();
    expect(screen.getByText('Outline Button')).toBeInTheDocument();
  });

  it('fetches account list on mount', async () => {
    await renderPage();
    expect(mockAccountsService.list).toHaveBeenCalledWith({ limit: 100 });
  });

  it('pre-selects first account and sets its brand color when accounts are returned', async () => {
    mockAccountsService.list.mockResolvedValueOnce({
      data: {
        data: [
          { id: 'acc-1', name: 'Acme Corp', brandColor: '#FF0000' },
          { id: 'acc-2', name: 'Beta Inc', brandColor: '#00FF00' },
        ],
      },
    });
    await renderPage();
    // The account selector should show both options
    expect(screen.getByText('Acme Corp')).toBeInTheDocument();
    expect(screen.getByText('Beta Inc')).toBeInTheDocument();
    // Color inputs should reflect the first account's brand color
    const colorInputs = screen.getAllByDisplayValue('#FF0000');
    expect(colorInputs.length).toBeGreaterThan(0);
  });
});
