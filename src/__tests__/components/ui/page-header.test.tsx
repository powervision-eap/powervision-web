import { render, screen } from '@testing-library/react';
import {
  PageHeader,
  PageSection,
  EmptyState,
  StatCard,
} from '@/components/ui/page-header';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, ...props }: any) => <a {...props}>{children}</a>,
}));

describe('PageHeader', () => {
  it('renders title as h1', () => {
    render(<PageHeader title="Dashboard" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Dashboard'
    );
  });

  it('renders description as paragraph', () => {
    render(
      <PageHeader title="Dashboard" description="Overview of your data" />
    );
    expect(screen.getByText('Overview of your data')).toBeInTheDocument();
  });

  it('renders actions', () => {
    render(
      <PageHeader
        title="Cases"
        actions={<button>Create Case</button>}
      />
    );
    expect(screen.getByText('Create Case')).toBeInTheDocument();
  });

  it('renders breadcrumbs', () => {
    render(
      <PageHeader
        title="Case Details"
        breadcrumbs={[
          { label: 'Cases', href: '/cases' },
          { label: 'Case #123' },
        ]}
      />
    );
    expect(screen.getByText('Cases')).toBeInTheDocument();
    expect(screen.getByText('Case #123')).toBeInTheDocument();
  });

  it('renders breadcrumb links', () => {
    render(
      <PageHeader
        title="Details"
        breadcrumbs={[{ label: 'Home', href: '/dashboard' }]}
      />
    );
    const link = screen.getByText('Home');
    expect(link).toBeInTheDocument();
  });

  it('renders badge', () => {
    render(<PageHeader title="Settings" badge={<span>Beta</span>} />);
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  it('renders with spacing prop', () => {
    const { container } = render(
      <PageHeader title="Title" spacing="lg" />
    );
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('PageSection', () => {
  it('renders children', () => {
    render(<PageSection>Section content</PageSection>);
    expect(screen.getByText('Section content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(
      <PageSection className="my-section">Content</PageSection>
    );
    expect(container.firstChild).toHaveClass('my-section');
  });
});

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No cases found" />);
    expect(screen.getByText('No cases found')).toBeInTheDocument();
  });

  it('renders action', () => {
    render(
      <EmptyState
        title="No data"
        action={<button>Create</button>}
      />
    );
    expect(screen.getByText('Create')).toBeInTheDocument();
  });

  it('renders icon', () => {
    render(
      <EmptyState
        title="No items"
        icon={<span data-testid="empty-icon">E</span>}
      />
    );
    expect(screen.getByTestId('empty-icon')).toBeInTheDocument();
  });
});

describe('StatCard', () => {
  it('renders label', () => {
    render(<StatCard label="Total Cases" value="142" />);
    expect(screen.getByText('Total Cases')).toBeInTheDocument();
  });

  it('renders value', () => {
    render(<StatCard label="Total Cases" value="142" />);
    expect(screen.getByText('142')).toBeInTheDocument();
  });

  it('renders change indicator', () => {
    render(<StatCard label="Cases" value="100" change="+12%" />);
    expect(screen.getByText('+12%')).toBeInTheDocument();
  });

  it('renders icon', () => {
    render(
      <StatCard
        label="Users"
        value="50"
        icon={<span data-testid="stat-icon">U</span>}
      />
    );
    expect(screen.getByTestId('stat-icon')).toBeInTheDocument();
  });
});
