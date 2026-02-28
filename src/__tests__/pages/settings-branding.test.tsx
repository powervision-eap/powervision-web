/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { render, screen } from '@testing-library/react';
import BrandingSettingsPage from '@/app/(dashboard)/dashboard/settings/branding/page';

describe('BrandingSettingsPage', () => {
  it('renders "Coming Soon" banner with badge', () => {
    render(<BrandingSettingsPage />);
    expect(screen.getByText('Coming Soon')).toBeInTheDocument();
    expect(screen.getByText(/read-only previews/i)).toBeInTheDocument();
  });

  it('renders all input fields in disabled state', () => {
    render(<BrandingSettingsPage />);

    // Color pickers
    const colorInputs = screen.getAllByDisplayValue(/#[0-9a-fA-F]+/);
    colorInputs.forEach((input) => {
      expect(input).toBeDisabled();
    });

    // Text inputs (Portal Title, Support Email, Support Phone)
    expect(screen.getByDisplayValue('PowerVision EAP Portal')).toBeDisabled();
    expect(screen.getByDisplayValue('support@powervision.com')).toBeDisabled();
    expect(screen.getByDisplayValue('1-800-EAP-HELP')).toBeDisabled();
  });

  it('renders textarea with welcome message in disabled state', () => {
    render(<BrandingSettingsPage />);
    const textarea = screen.getByPlaceholderText(/welcome message displayed/i);
    expect(textarea).toBeDisabled();
  });

  it('renders "Back to Settings" link pointing to /dashboard/settings', () => {
    render(<BrandingSettingsPage />);
    const link = screen.getByRole('link', { name: /back to settings/i });
    expect(link).toHaveAttribute('href', '/dashboard/settings');
  });

  it('renders read-only preview section with primary and outline buttons', () => {
    render(<BrandingSettingsPage />);
    expect(screen.getByText('Preview')).toBeInTheDocument();
    expect(screen.getByText('Primary Button')).toBeInTheDocument();
    expect(screen.getByText('Outline Button')).toBeInTheDocument();
  });

  it('renders the account-specific branding toggle in disabled state', () => {
    render(<BrandingSettingsPage />);
    const toggle = screen.getByRole('checkbox');
    expect(toggle).toBeDisabled();
  });
});
