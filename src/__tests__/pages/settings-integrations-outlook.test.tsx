/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { render, screen } from '@testing-library/react';
import OutlookIntegrationPage from '@/app/(dashboard)/dashboard/settings/integrations/outlook/page';

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('OutlookIntegrationPage', () => {
  it('renders the page header "Microsoft Outlook Integration"', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('Microsoft Outlook Integration')).toBeInTheDocument();
  });

  it('renders the "Coming Soon" warning banner', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText(/Coming Soon/)).toBeInTheDocument();
  });

  it('renders Application (Client) ID input field', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('Application (Client) ID')).toBeInTheDocument();
  });

  it('renders Directory (Tenant) ID input field', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('Directory (Tenant) ID')).toBeInTheDocument();
  });

  it('renders Redirect URI input field', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('Redirect URI')).toBeInTheDocument();
  });

  it('renders the "Connect to Microsoft Outlook" button', () => {
    render(<OutlookIntegrationPage />);
    expect(
      screen.getByRole('button', { name: /connect to microsoft outlook/i }),
    ).toBeInTheDocument();
  });

  it('"Connect to Microsoft Outlook" button is disabled', () => {
    render(<OutlookIntegrationPage />);
    const connectBtn = screen.getByRole('button', { name: /connect to microsoft outlook/i });
    expect(connectBtn).toBeDisabled();
  });

  it('renders "Back to Integrations" link pointing to /dashboard/settings/integrations', () => {
    render(<OutlookIntegrationPage />);
    const backLink = screen.getByRole('link', { name: /back to integrations/i });
    expect(backLink).toBeInTheDocument();
    expect(backLink).toHaveAttribute('href', '/dashboard/settings/integrations');
  });
});
