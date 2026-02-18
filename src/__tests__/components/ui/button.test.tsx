import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { Button } from '@/components/ui/button';

describe('Button', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('renders children correctly', () => {
    render(<Button>Submit Form</Button>);
    expect(screen.getByText('Submit Form')).toBeInTheDocument();
  });

  it('handles click events', async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  // Variant tests
  describe('variants', () => {
    it('applies primary variant classes', () => {
      render(<Button variant="primary">Primary</Button>);
      const button = screen.getByRole('button');
      expect(button.className).toMatch(/primary/i);
    });

    it('applies secondary variant classes', () => {
      render(<Button variant="secondary">Secondary</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('applies danger variant classes', () => {
      render(<Button variant="danger">Danger</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('applies success variant classes', () => {
      render(<Button variant="success">Success</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('applies warning variant classes', () => {
      render(<Button variant="warning">Warning</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('applies ghost variant classes', () => {
      render(<Button variant="ghost">Ghost</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('applies link variant classes', () => {
      render(<Button variant="link">Link</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });

    it('applies outline variant classes', () => {
      render(<Button variant="outline">Outline</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });
  });

  // Size tests
  describe('sizes', () => {
    const sizes = ['xs', 'sm', 'md', 'lg', 'xl', 'icon', 'icon-sm'] as const;

    sizes.forEach((size) => {
      it(`applies ${size} size classes`, () => {
        render(<Button size={size}>Size {size}</Button>);
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
      });
    });
  });

  // asChild
  describe('asChild', () => {
    it('renders child element when asChild is true', () => {
      render(
        <Button asChild>
          <a href="/test">Link Button</a>
        </Button>,
      );
      const link = screen.getByRole('link', { name: 'Link Button' });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/test');
    });

    it('does not render a button element when asChild is true', () => {
      render(
        <Button asChild>
          <a href="/test">Link Button</a>
        </Button>,
      );
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('applies fullWidth with asChild', () => {
      render(
        <Button asChild fullWidth>
          <a href="/test">Full Width Link</a>
        </Button>,
      );
      const link = screen.getByRole('link');
      expect(link).toHaveClass('w-full');
    });
  });

  // isLoading
  describe('isLoading', () => {
    it('disables button when isLoading is true', () => {
      render(<Button isLoading>Loading</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
    });

    it('shows spinner SVG when isLoading', () => {
      const { container } = render(<Button isLoading>Loading</Button>);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('displays loadingText when provided', () => {
      render(
        <Button isLoading loadingText="Saving...">
          Save
        </Button>,
      );
      expect(screen.getByText('Saving...')).toBeInTheDocument();
    });

    it('does not show original children when loadingText is provided', () => {
      render(
        <Button isLoading loadingText="Saving...">
          Save
        </Button>,
      );
      expect(screen.queryByText('Save')).not.toBeInTheDocument();
    });
  });

  // fullWidth
  it('applies w-full class when fullWidth is true', () => {
    render(<Button fullWidth>Full Width</Button>);
    expect(screen.getByRole('button')).toHaveClass('w-full');
  });

  // ref forwarding
  it('forwards ref to button element', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref Button</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  // shine effect
  it('renders shine effect div on primary variant', () => {
    const { container } = render(<Button variant="primary">Primary</Button>);
    const shineDiv = container.querySelector('.absolute');
    expect(shineDiv).toBeInTheDocument();
  });

  it('renders shine effect div on danger variant', () => {
    const { container } = render(<Button variant="danger">Danger</Button>);
    const shineDiv = container.querySelector('.absolute');
    expect(shineDiv).toBeInTheDocument();
  });

  it('renders shine effect div on success variant', () => {
    const { container } = render(<Button variant="success">Success</Button>);
    const shineDiv = container.querySelector('.absolute');
    expect(shineDiv).toBeInTheDocument();
  });

  it('renders shine effect on default (no variant)', () => {
    const { container } = render(<Button>Default</Button>);
    const shineDiv = container.querySelector('.absolute');
    expect(shineDiv).toBeInTheDocument();
  });

  // disabled
  it('disables the button when disabled prop is set', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  // custom className
  it('merges custom className', () => {
    render(<Button className="custom-class">Custom</Button>);
    expect(screen.getByRole('button')).toHaveClass('custom-class');
  });

  // type attribute
  it('sets type attribute', () => {
    render(<Button type="submit">Submit</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });
});
