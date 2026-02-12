import React from 'react';
import { render, screen } from '@testing-library/react';

import { Switch } from '@/components/ui/switch';

describe('Switch', () => {
  it('renders a switch', () => {
    render(<Switch />);
    const switchEl = screen.getByRole('switch');
    expect(switchEl).toBeInTheDocument();
  });

  it('renders label when provided', () => {
    render(<Switch label="Enable notifications" />);
    expect(screen.getByText('Enable notifications')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(
      <Switch
        label="Dark mode"
        description="Toggle dark mode for the application"
      />
    );
    expect(screen.getByText('Dark mode')).toBeInTheDocument();
    expect(screen.getByText('Toggle dark mode for the application')).toBeInTheDocument();
  });

  it('renders without label or description', () => {
    render(<Switch />);
    const switchEl = screen.getByRole('switch');
    expect(switchEl).toBeInTheDocument();
  });

  it('renders with default variant', () => {
    render(<Switch />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('renders with success variant', () => {
    render(<Switch variant="success" />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('renders with danger variant', () => {
    render(<Switch variant="danger" />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('renders with sm size', () => {
    render(<Switch size="sm" />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('renders with lg size', () => {
    render(<Switch size="lg" />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });
});
