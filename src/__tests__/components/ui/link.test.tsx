/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import { TextLink, CardLink, textLinkVariants, cardLinkVariants } from '@/components/ui/link';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, ...props }: any) => <a {...props}>{children}</a>,
}));

describe('TextLink', () => {
  it('renders a link with href', () => {
    render(<TextLink href="/dashboard">Dashboard</TextLink>);
    const link = screen.getByRole('link', { name: 'Dashboard' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/dashboard');
  });

  it('renders children text', () => {
    render(<TextLink href="/test">Link Text</TextLink>);
    expect(screen.getByText('Link Text')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    render(
      <TextLink href="/test" className="extra-class">
        Link
      </TextLink>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('extra-class');
  });

  describe('variants', () => {
    it('renders primary variant', () => {
      render(
        <TextLink href="/test" variant="primary">
          Primary
        </TextLink>,
      );
      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('renders secondary variant', () => {
      render(
        <TextLink href="/test" variant="secondary">
          Secondary
        </TextLink>,
      );
      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('renders muted variant', () => {
      render(
        <TextLink href="/test" variant="muted">
          Muted
        </TextLink>,
      );
      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('renders arrow variant with arrow character', () => {
      const { container } = render(
        <TextLink href="/test" variant="arrow">
          View all
        </TextLink>,
      );
      expect(container.innerHTML).toMatch(/→|arrow|ArrowRight/);
    });
  });

  describe('sizes', () => {
    const sizes = ['sm', 'md', 'lg'] as const;

    sizes.forEach((size) => {
      it(`renders with ${size} size`, () => {
        render(
          <TextLink href="/test" size={size}>
            Link
          </TextLink>,
        );
        expect(screen.getByRole('link')).toBeInTheDocument();
      });
    });
  });

  describe('direction', () => {
    it('renders with right direction (default)', () => {
      const { container } = render(
        <TextLink href="/test" variant="arrow">
          Next
        </TextLink>,
      );
      expect(container.innerHTML).toMatch(/→|right|ArrowRight/i);
    });

    it('renders with left direction showing left arrow', () => {
      const { container } = render(
        <TextLink href="/test" variant="arrow" direction="left">
          Back
        </TextLink>,
      );
      expect(container.innerHTML).toMatch(/←|left|ArrowLeft/i);
    });
  });
});

describe('CardLink', () => {
  it('renders a link with href', () => {
    render(<CardLink href="/cases">Cases Card</CardLink>);
    const link = screen.getByRole('link', { name: 'Cases Card' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/cases');
  });

  it('renders children', () => {
    render(<CardLink href="/test">Card Content</CardLink>);
    expect(screen.getByText('Card Content')).toBeInTheDocument();
  });

  it('merges custom className', () => {
    render(
      <CardLink href="/test" className="custom-card">
        Card
      </CardLink>,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveClass('custom-card');
  });

  describe('variants', () => {
    it('renders default variant', () => {
      render(
        <CardLink href="/test" variant="default">
          Default Card
        </CardLink>,
      );
      expect(screen.getByRole('link')).toBeInTheDocument();
    });

    it('renders outline variant', () => {
      render(
        <CardLink href="/test" variant="outline">
          Outline Card
        </CardLink>,
      );
      expect(screen.getByRole('link')).toBeInTheDocument();
    });
  });

  describe('padding', () => {
    const paddings = ['none', 'sm', 'md', 'lg'] as const;

    paddings.forEach((padding) => {
      it(`renders with ${padding} padding`, () => {
        render(
          <CardLink href="/test" padding={padding}>
            Card
          </CardLink>,
        );
        expect(screen.getByRole('link')).toBeInTheDocument();
      });
    });
  });
});

describe('Exported variant functions', () => {
  it('exports textLinkVariants function', () => {
    expect(typeof textLinkVariants).toBe('function');
  });

  it('exports cardLinkVariants function', () => {
    expect(typeof cardLinkVariants).toBe('function');
  });
});
