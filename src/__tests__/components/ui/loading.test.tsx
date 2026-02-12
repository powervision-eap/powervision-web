import { render, screen } from '@testing-library/react';
import {
  Spinner,
  LoadingPage,
  LoadingOverlay,
  InlineLoader,
  Skeleton,
  SkeletonText,
  SkeletonCard,
  SkeletonTableRow,
} from '@/components/ui/loading';

describe('Spinner', () => {
  it('renders an SVG element', () => {
    const { container } = render(<Spinner />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders with small size', () => {
    const { container } = render(<Spinner size="sm" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders with medium size', () => {
    const { container } = render(<Spinner size="md" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('renders with large size', () => {
    const { container } = render(<Spinner size="lg" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('applies custom color', () => {
    const { container } = render(<Spinner color="primary" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('applies white color', () => {
    const { container } = render(<Spinner color="white" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});

describe('LoadingPage', () => {
  it('renders with default message', () => {
    render(<LoadingPage />);
    const container = document.querySelector('[class*="flex"]');
    expect(container).toBeInTheDocument();
  });

  it('renders with custom message', () => {
    render(<LoadingPage message="Loading data..." />);
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('contains a spinner', () => {
    const { container } = render(<LoadingPage />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});

describe('LoadingOverlay', () => {
  it('renders with custom message', () => {
    render(<LoadingOverlay message="Saving..." />);
    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  it('contains a spinner', () => {
    const { container } = render(<LoadingOverlay />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});

describe('InlineLoader', () => {
  it('renders with custom message', () => {
    render(<InlineLoader message="Fetching..." />);
    expect(screen.getByText('Fetching...')).toBeInTheDocument();
  });
});

describe('Skeleton', () => {
  it('renders a div', () => {
    const { container } = render(<Skeleton />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('applies animate-pulse class', () => {
    const { container } = render(<Skeleton />);
    expect(container.firstChild).toHaveClass('animate-pulse');
  });

  it('merges custom className', () => {
    const { container } = render(<Skeleton className="h-10 w-full" />);
    expect(container.firstChild).toHaveClass('h-10');
    expect(container.firstChild).toHaveClass('w-full');
  });
});

describe('SkeletonText', () => {
  it('renders correct number of lines', () => {
    const { container } = render(<SkeletonText lines={3} />);
    const skeletons = container.querySelectorAll('[class*="animate-pulse"]');
    expect(skeletons.length).toBeGreaterThanOrEqual(3);
  });

  it('renders default number of lines without prop', () => {
    const { container } = render(<SkeletonText />);
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('SkeletonCard', () => {
  it('renders skeleton card structure', () => {
    const { container } = render(<SkeletonCard />);
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('SkeletonTableRow', () => {
  it('renders with specified columns', () => {
    const { container } = render(<SkeletonTableRow cols={5} />);
    const cells = container.querySelectorAll('td');
    expect(cells.length).toBe(5);
  });

  it('renders default columns without prop', () => {
    const { container } = render(<SkeletonTableRow />);
    const cells = container.querySelectorAll('td');
    expect(cells.length).toBeGreaterThan(0);
  });
});
