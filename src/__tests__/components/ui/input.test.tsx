import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { Input, Label, inputVariants, labelVariants } from '@/components/ui/input';

describe('Input', () => {
  it('renders an input element', () => {
    render(<Input />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('applies type prop', () => {
    render(<Input type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');
  });

  it('renders with placeholder', () => {
    render(<Input placeholder="Enter email" />);
    expect(screen.getByPlaceholderText('Enter email')).toBeInTheDocument();
  });

  it('handles value and onChange', async () => {
    const handleChange = jest.fn();
    render(<Input value="" onChange={handleChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'a');
    expect(handleChange).toHaveBeenCalled();
  });

  it('applies disabled state', () => {
    render(<Input disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  describe('error', () => {
    it('displays error message', () => {
      render(<Input error="This field is required" />);
      expect(screen.getByText('This field is required')).toBeInTheDocument();
    });

    it('applies error variant styling', () => {
      const { container } = render(<Input error="Error" />);
      const input = container.querySelector('input');
      expect(input?.className).toMatch(/border-danger|error/i);
    });
  });

  describe('hint', () => {
    it('displays hint text when no error', () => {
      render(<Input hint="Enter your email address" />);
      expect(screen.getByText('Enter your email address')).toBeInTheDocument();
    });

    it('does not display hint when error is present', () => {
      render(<Input hint="Helpful hint" error="Error occurred" />);
      expect(screen.queryByText('Helpful hint')).not.toBeInTheDocument();
      expect(screen.getByText('Error occurred')).toBeInTheDocument();
    });
  });

  describe('label', () => {
    it('renders label when provided', () => {
      render(<Input label="Email" />);
      expect(screen.getByText('Email')).toBeInTheDocument();
    });
  });

  describe('icon', () => {
    it('renders icon element', () => {
      const icon = <span data-testid="search-icon">S</span>;
      render(<Input icon={icon} />);
      expect(screen.getByTestId('search-icon')).toBeInTheDocument();
    });

    it('adds padding class when icon is present', () => {
      const icon = <span>S</span>;
      const { container } = render(<Input icon={icon} />);
      const input = container.querySelector('input');
      expect(input).toHaveClass('pr-12');
    });
  });

  it('forwards ref', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it('merges custom className', () => {
    const { container } = render(<Input className="my-custom-class" />);
    const input = container.querySelector('input');
    expect(input).toHaveClass('my-custom-class');
  });

  describe('sizes', () => {
    it('renders with sm size', () => {
      const { container } = render(<Input inputSize="sm" />);
      expect(container.querySelector('input')).toBeInTheDocument();
    });

    it('renders with md size', () => {
      const { container } = render(<Input inputSize="md" />);
      expect(container.querySelector('input')).toBeInTheDocument();
    });

    it('renders with lg size', () => {
      const { container } = render(<Input inputSize="lg" />);
      expect(container.querySelector('input')).toBeInTheDocument();
    });
  });

  describe('variants', () => {
    it('renders with default variant', () => {
      const { container } = render(<Input variant="default" />);
      expect(container.querySelector('input')).toBeInTheDocument();
    });

    it('renders with error variant', () => {
      const { container } = render(<Input variant="error" />);
      expect(container.querySelector('input')).toBeInTheDocument();
    });

    it('renders with success variant', () => {
      const { container } = render(<Input variant="success" />);
      expect(container.querySelector('input')).toBeInTheDocument();
    });
  });
});

describe('Exported components', () => {
  it('exports Label component', () => {
    expect(Label).toBeDefined();
  });

  it('exports inputVariants function', () => {
    expect(typeof inputVariants).toBe('function');
  });

  it('exports labelVariants function', () => {
    expect(typeof labelVariants).toBe('function');
  });

  it('Label renders label element', () => {
    render(<Label>My Label</Label>);
    expect(screen.getByText('My Label')).toBeInTheDocument();
  });
});
