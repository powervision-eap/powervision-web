import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { Textarea, textareaVariants } from '@/components/ui/textarea';

describe('Textarea', () => {
  it('renders a textarea element', () => {
    render(<Textarea />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('renders with placeholder', () => {
    render(<Textarea placeholder="Enter description" />);
    expect(screen.getByPlaceholderText('Enter description')).toBeInTheDocument();
  });

  it('handles value and onChange', async () => {
    const handleChange = jest.fn();
    render(<Textarea value="" onChange={handleChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'a');
    expect(handleChange).toHaveBeenCalled();
  });

  it('applies disabled state', () => {
    render(<Textarea disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  describe('error', () => {
    it('displays error message', () => {
      render(<Textarea error="Field required" />);
      expect(screen.getByText('Field required')).toBeInTheDocument();
    });

    it('applies error styling', () => {
      const { container } = render(<Textarea error="Error" />);
      const textarea = container.querySelector('textarea');
      expect(textarea?.className).toMatch(/border-danger|error/i);
    });
  });

  describe('hint', () => {
    it('displays hint text when no error', () => {
      render(<Textarea hint="Max 500 characters" />);
      expect(screen.getByText('Max 500 characters')).toBeInTheDocument();
    });

    it('hides hint when error is present', () => {
      render(<Textarea hint="Hint text" error="Error text" />);
      expect(screen.queryByText('Hint text')).not.toBeInTheDocument();
      expect(screen.getByText('Error text')).toBeInTheDocument();
    });
  });

  describe('charCount', () => {
    it('displays character count', () => {
      render(<Textarea charCount value="Hello" maxLength={100} />);
      expect(screen.getByText(/5/)).toBeInTheDocument();
    });

    it('displays maxLength in character count', () => {
      render(<Textarea charCount value="Hello" maxLength={100} />);
      expect(screen.getByText(/100/)).toBeInTheDocument();
    });

    it('applies danger color when at maxLength', () => {
      const { container } = render(<Textarea charCount value="12345" maxLength={5} />);
      const countEl = container.querySelector('.text-danger-500');
      expect(countEl).toBeInTheDocument();
    });

    it('applies secondary color when under maxLength', () => {
      const { container } = render(<Textarea charCount value="Hi" maxLength={10} />);
      const countEl = container.querySelector('.text-secondary-400');
      expect(countEl).toBeInTheDocument();
    });
  });

  describe('label', () => {
    it('renders label when provided', () => {
      render(<Textarea label="Description" />);
      expect(screen.getByText('Description')).toBeInTheDocument();
    });
  });

  it('forwards ref', () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
  });

  it('merges custom className', () => {
    const { container } = render(<Textarea className="custom-class" />);
    const textarea = container.querySelector('textarea');
    expect(textarea).toHaveClass('custom-class');
  });
});

describe('Exports', () => {
  it('exports textareaVariants function', () => {
    expect(typeof textareaVariants).toBe('function');
  });
});
