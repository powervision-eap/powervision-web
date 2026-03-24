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

  it('renders "Active (App-Level)" status badge', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('Active (App-Level)')).toBeInTheDocument();
  });

  it('renders app-level auth active message', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText(/App-level authentication is active/)).toBeInTheDocument();
  });

  it('renders "Integration Status" section', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('Integration Status')).toBeInTheDocument();
  });

  it('renders "What This Integration Enables" section', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText('What This Integration Enables')).toBeInTheDocument();
  });

  it('renders "Connected" button in disabled state', () => {
    render(<OutlookIntegrationPage />);
    const connectedBtn = screen.getByRole('button', { name: /connected/i });
    expect(connectedBtn).toBeDisabled();
  });

  it('renders "Back to Integrations" link pointing to /dashboard/settings/integrations', () => {
    render(<OutlookIntegrationPage />);
    const backLink = screen.getByRole('link', { name: /back to integrations/i });
    expect(backLink).toBeInTheDocument();
    expect(backLink).toHaveAttribute('href', '/dashboard/settings/integrations');
  });

  it('shows calendar conflict detection as active (checkmark)', () => {
    render(<OutlookIntegrationPage />);
    expect(screen.getByText(/Read calendar to detect conflicts.*active/i)).toBeInTheDocument();
  });
});
