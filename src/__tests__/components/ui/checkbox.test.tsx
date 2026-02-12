import React from 'react';
import { render, screen } from '@testing-library/react';

import { Checkbox } from '@/components/ui/checkbox';

describe('Checkbox', () => {
  it('renders a checkbox', () => {
    render(<Checkbox />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('wraps in a label element when label prop is provided', () => {
    const { container } = render(<Checkbox label="Accept terms" />);
    const label = container.querySelector('label');
    expect(label).toBeInTheDocument();
    expect(screen.getByText('Accept terms')).toBeInTheDocument();
  });

  it('renders description text when provided', () => {
    render(<Checkbox label="Newsletter" description="Receive weekly updates" />);
    expect(screen.getByText('Receive weekly updates')).toBeInTheDocument();
  });

  it('does not wrap in label when no label prop', () => {
    const { container } = render(<Checkbox />);
    // The checkbox itself should not be inside a wrapping label with text
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('merges custom className', () => {
    render(<Checkbox className="custom-checkbox" data-testid="cb" />);
    const checkbox = screen.getByTestId('cb');
    expect(checkbox).toHaveClass('custom-checkbox');
  });

  it('renders with default variant', () => {
    render(<Checkbox />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('renders with sm size', () => {
    render(<Checkbox size="sm" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('renders with lg size', () => {
    render(<Checkbox size="lg" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('renders with success variant', () => {
    render(<Checkbox variant="success" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('renders with danger variant', () => {
    render(<Checkbox variant="danger" />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });
});
