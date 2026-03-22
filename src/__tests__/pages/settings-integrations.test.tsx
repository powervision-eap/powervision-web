/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import React from 'react';
import { render, screen } from '@testing-library/react';
import IntegrationsPage from '@/app/(dashboard)/dashboard/settings/integrations/page';

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('IntegrationsPage', () => {
  it('renders the "Integrations" page header', () => {
    render(<IntegrationsPage />);
    // "Integrations" appears in both page header and breadcrumb
    expect(screen.getAllByText('Integrations').length).toBeGreaterThan(0);
  });

  it('renders the Microsoft Outlook card name', () => {
    render(<IntegrationsPage />);
    expect(screen.getByText('Microsoft Outlook')).toBeInTheDocument();
  });

  it('renders the Microsoft Outlook card description', () => {
    render(<IntegrationsPage />);
    expect(screen.getByText(/Connect your Microsoft 365 account/)).toBeInTheDocument();
  });

  it('renders "Not Connected" status badge', () => {
    render(<IntegrationsPage />);
    expect(screen.getByText('Not Connected')).toBeInTheDocument();
  });

  it('renders a "Configure" link pointing to the Outlook integration page', () => {
    render(<IntegrationsPage />);
    const configureLink = screen.getByRole('link', { name: /configure/i });
    expect(configureLink).toBeInTheDocument();
    expect(configureLink).toHaveAttribute('href', '/dashboard/settings/integrations/outlook');
  });
});
