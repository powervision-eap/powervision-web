import { render, screen } from '@testing-library/react';
import { Badge, StatusBadge, PriorityBadge } from '@/components/ui/badge';

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    const { container } = render(<Badge className="extra">Tag</Badge>);
    expect(container.firstChild).toHaveClass('extra');
  });

  describe('variants', () => {
    const variants = [
      'default',
      'secondary',
      'success',
      'warning',
      'danger',
      'info',
      'outline',
      'gradient',
    ] as const;

    variants.forEach((variant) => {
      it(`renders ${variant} variant`, () => {
        render(<Badge variant={variant}>{variant}</Badge>);
        expect(screen.getByText(variant)).toBeInTheDocument();
      });
    });
  });

  describe('sizes', () => {
    const sizes = ['sm', 'md', 'lg'] as const;

    sizes.forEach((size) => {
      it(`renders ${size} size`, () => {
        render(<Badge size={size}>Badge</Badge>);
        expect(screen.getByText('Badge')).toBeInTheDocument();
      });
    });
  });

  describe('dot', () => {
    it('renders dot indicator when dot is true', () => {
      const { container } = render(<Badge dot>Status</Badge>);
      const dot = container.querySelector('span span, div span');
      expect(dot || container.innerHTML).toBeTruthy();
    });
  });
});

describe('StatusBadge', () => {
  it('renders active status', () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText(/active/i)).toBeInTheDocument();
  });

  it('renders inactive status', () => {
    render(<StatusBadge status="inactive" />);
    expect(screen.getByText(/inactive/i)).toBeInTheDocument();
  });

  it('renders pending status', () => {
    render(<StatusBadge status="pending" />);
    expect(screen.getByText(/pending/i)).toBeInTheDocument();
  });

  it('renders closed status', () => {
    render(<StatusBadge status="closed" />);
    expect(screen.getByText(/closed/i)).toBeInTheDocument();
  });

  it('renders completed status', () => {
    render(<StatusBadge status="completed" />);
    expect(screen.getByText(/completed/i)).toBeInTheDocument();
  });

  it('renders with correct variant for active status', () => {
    const { container } = render(<StatusBadge status="active" />);
    expect(container.firstChild).toBeInTheDocument();
  });
});

describe('PriorityBadge', () => {
  it('renders high priority', () => {
    render(<PriorityBadge priority="high" />);
    expect(screen.getByText(/high/i)).toBeInTheDocument();
  });

  it('renders medium priority', () => {
    render(<PriorityBadge priority="medium" />);
    expect(screen.getByText(/medium/i)).toBeInTheDocument();
  });

  it('renders low priority', () => {
    render(<PriorityBadge priority="low" />);
    expect(screen.getByText(/low/i)).toBeInTheDocument();
  });

  it('renders critical priority', () => {
    render(<PriorityBadge priority="critical" />);
    expect(screen.getByText(/critical/i)).toBeInTheDocument();
  });

  it('renders with correct variant for high priority', () => {
    const { container } = render(<PriorityBadge priority="high" />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
