/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { render, screen } from '@testing-library/react';

let mockPathname = '/dashboard';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, ...props }: any) => <a {...props}>{children}</a>,
}));

jest.mock('@/components/ui/tooltip', () => ({
  SimpleTooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import {
  NavLink,
  NavGroup,
  Breadcrumbs,
  MobileNav,
  navLinkVariants,
} from '@/components/ui/nav-link';

describe('NavLink', () => {
  beforeEach(() => {
    mockPathname = '/dashboard';
  });

  it('renders a link with the correct href', () => {
    render(<NavLink href="/dashboard">Dashboard</NavLink>);
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toHaveAttribute('href', '/dashboard');
  });

  it('sets data-active when pathname matches', () => {
    mockPathname = '/dashboard';
    render(<NavLink href="/dashboard">Dashboard</NavLink>);
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toHaveAttribute('data-active', 'true');
  });

  it('sets data-active for startsWith match by default', () => {
    mockPathname = '/dashboard/settings';
    render(<NavLink href="/dashboard">Dashboard</NavLink>);
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toHaveAttribute('data-active', 'true');
  });

  it('does not set data-active when pathname does not match', () => {
    mockPathname = '/accounts';
    render(<NavLink href="/dashboard">Dashboard</NavLink>);
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toHaveAttribute('data-active', 'false');
  });

  it('activeOnExact only matches exact path', () => {
    mockPathname = '/dashboard/settings';
    render(
      <NavLink href="/dashboard" activeOnExact>
        Dashboard
      </NavLink>,
    );
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toHaveAttribute('data-active', 'false');
  });

  it('activeOnExact matches when path is exact', () => {
    mockPathname = '/dashboard';
    render(
      <NavLink href="/dashboard" activeOnExact>
        Dashboard
      </NavLink>,
    );
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toHaveAttribute('data-active', 'true');
  });

  it('renders icon when provided', () => {
    const icon = <span data-testid="nav-icon">Icon</span>;
    render(
      <NavLink href="/dashboard" icon={icon}>
        Dashboard
      </NavLink>,
    );
    expect(screen.getByTestId('nav-icon')).toBeInTheDocument();
  });

  it('renders with sidebar variant by default', () => {
    render(<NavLink href="/dashboard">Dashboard</NavLink>);
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toBeInTheDocument();
  });

  it('renders with tab variant', () => {
    render(
      <NavLink href="/settings" variant="tab">
        Settings
      </NavLink>,
    );
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument();
  });

  it('renders with pill variant', () => {
    render(
      <NavLink href="/profile" variant="pill">
        Profile
      </NavLink>,
    );
    expect(screen.getByRole('link', { name: /profile/i })).toBeInTheDocument();
  });

  it('handles UrlObject href', () => {
    render(<NavLink href={{ pathname: '/settings', query: { tab: 'profile' } }}>Settings</NavLink>);
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument();
  });

  it('handles UrlObject href without pathname', () => {
    render(<NavLink href={{ query: { tab: 'profile' } }}>Settings</NavLink>);
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument();
  });

  it('renders icon with active styles when link is active', () => {
    mockPathname = '/dashboard';
    const icon = <span data-testid="icon">🏠</span>;
    const { container } = render(
      <NavLink href="/dashboard" icon={icon}>
        Dashboard
      </NavLink>,
    );
    // Icon wrapper has text-primary-600 when active
    const iconWrapper = container.querySelector('.text-primary-600');
    expect(iconWrapper).toBeInTheDocument();
  });

  it('renders icon with inactive styles when link is not active', () => {
    mockPathname = '/accounts';
    const icon = <span data-testid="icon">🏠</span>;
    const { container } = render(
      <NavLink href="/dashboard" icon={icon}>
        Dashboard
      </NavLink>,
    );
    // Icon wrapper has text-secondary-400 when inactive
    const iconWrapper = container.querySelector('.text-secondary-400');
    expect(iconWrapper).toBeInTheDocument();
  });

  it('merges custom className', () => {
    render(
      <NavLink href="/test" className="custom-nav">
        Test
      </NavLink>,
    );
    const link = screen.getByRole('link', { name: /test/i });
    expect(link).toHaveClass('custom-nav');
  });

  it('renders as a non-clickable div with pointer-events-none when disabled and sprintLabel provided', () => {
    render(
      <NavLink href="/dashboard/cases" disabled sprintLabel="Coming Soon · Sprint 2">
        Cases
      </NavLink>,
    );

    // Should render a div, not a link — query by role confirms no <a> element exists
    expect(screen.queryByRole('link', { name: /cases/i })).not.toBeInTheDocument();

    // The container element should carry pointer-events-none and data-active="false"
    const container = screen.getByText('Cases').closest('[data-active]');
    expect(container).toBeInTheDocument();
    expect(container?.tagName).toBe('DIV');
    expect(container).toHaveAttribute('data-active', 'false');
    expect(container).toHaveClass('pointer-events-none');
  });

  it('renders as a link when disabled but NO sprintLabel (falls through to enabled rendering)', () => {
    render(
      <NavLink href="/dashboard" disabled>
        Dashboard
      </NavLink>,
    );

    // No sprintLabel → renders as a regular link
    const link = screen.getByRole('link', { name: /dashboard/i });
    expect(link).toBeInTheDocument();
  });

  it('applies text-secondary-300 to icon when disabled and sprintLabel provided', () => {
    const { container } = render(
      <NavLink href="/test" disabled sprintLabel="Sprint 2" icon={<span data-testid="icon" />}>
        Cases
      </NavLink>,
    );
    // Disabled+sprintLabel renders a non-interactive div — icon wrapper should carry
    // the muted text-secondary-300 colour class (branch previously uncovered).
    const iconWrapper = container.querySelector('.text-secondary-300');
    expect(iconWrapper).toBeInTheDocument();
    expect(iconWrapper).toContainElement(screen.getByTestId('icon'));
  });
});

describe('Exports', () => {
  it('exports navLinkVariants function', () => {
    expect(typeof navLinkVariants).toBe('function');
  });
});

describe('NavGroup', () => {
  it('renders children', () => {
    render(
      <NavGroup>
        <NavLink href="/a">Link A</NavLink>
        <NavLink href="/b">Link B</NavLink>
      </NavGroup>,
    );
    expect(screen.getByText('Link A')).toBeInTheDocument();
    expect(screen.getByText('Link B')).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(
      <NavGroup label="Main Menu">
        <NavLink href="/a">Link A</NavLink>
      </NavGroup>,
    );
    expect(screen.getByText('Main Menu')).toBeInTheDocument();
  });

  it('renders without label', () => {
    render(
      <NavGroup>
        <NavLink href="/a">Link A</NavLink>
      </NavGroup>,
    );
    expect(screen.getByText('Link A')).toBeInTheDocument();
  });
});

describe('Breadcrumbs', () => {
  it('renders breadcrumb items', () => {
    const items = [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Settings' },
    ];
    render(<Breadcrumbs items={items} />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('renders separators between items', () => {
    const items = [
      { label: 'Home', href: '/' },
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Settings' },
    ];
    const { container } = render(<Breadcrumbs items={items} />);
    // Separators should exist between items (2 separators for 3 items)
    const separators = container.querySelectorAll('[aria-hidden="true"]');
    expect(separators.length).toBeGreaterThanOrEqual(2);
  });

  it('renders with custom separator', () => {
    const items = [{ label: 'Home', href: '/' }, { label: 'Settings' }];
    render(<Breadcrumbs items={items} separator=">" />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });
});

describe('MobileNav', () => {
  it('renders children', () => {
    render(
      <MobileNav>
        <NavLink href="/dashboard">Dashboard</NavLink>
      </MobileNav>,
    );
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });
});
