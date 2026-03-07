/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import BrandingSettingsPage from '@/app/(dashboard)/dashboard/settings/branding/page';

jest.mock('@/lib/services', () => ({
  accountsService: {
    updateBrandColor: jest.fn().mockResolvedValue({ data: { data: {} } }),
  },
}));

jest.mock('@/stores/ui-store', () => ({
  useToast: () => ({ addToast: jest.fn() }),
}));

describe('BrandingSettingsPage', () => {
  it('renders page header with title', () => {
    render(<BrandingSettingsPage />);
    expect(screen.getByText('Branding Settings')).toBeInTheDocument();
  });

  it('does NOT render "Coming Soon" banner (Sprint 2 functional)', () => {
    render(<BrandingSettingsPage />);
    expect(screen.queryByText('Coming Soon')).not.toBeInTheDocument();
  });

  it('renders color picker input', () => {
    render(<BrandingSettingsPage />);
    const colorInputs = screen.getAllByDisplayValue(/#[0-9a-fA-F]+/i);
    expect(colorInputs.length).toBeGreaterThan(0);
  });

  it('renders color inputs as enabled (functional in Sprint 2)', () => {
    render(<BrandingSettingsPage />);
    const colorInputs = screen.getAllByDisplayValue(/#[0-9a-fA-F]+/i);
    colorInputs.forEach((input) => {
      expect(input).not.toBeDisabled();
    });
  });

  it('renders Save Color button', () => {
    render(<BrandingSettingsPage />);
    expect(screen.getByRole('button', { name: /save color/i })).toBeInTheDocument();
  });

  it('renders "Back to Settings" link pointing to /dashboard/settings', () => {
    render(<BrandingSettingsPage />);
    const link = screen.getByRole('link', { name: /back to settings/i });
    expect(link).toHaveAttribute('href', '/dashboard/settings');
  });

  it('renders preview section with primary and outline buttons', () => {
    render(<BrandingSettingsPage />);
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Primary Button')).toBeInTheDocument();
    expect(screen.getByText('Outline Button')).toBeInTheDocument();
  });
});
