import React from 'react';
import { render, screen } from '@testing-library/react';

import { Avatar, AvatarGroup } from '@/components/ui/avatar';

describe('Avatar', () => {
  it('renders an img element when src is provided', () => {
    render(<Avatar src="/photo.jpg" alt="John Doe" name="John Doe" />);
    const img = screen.getByRole('img');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', '/photo.jpg');
    expect(img).toHaveAttribute('alt', 'John Doe');
  });

  it('renders initials when no src is provided', () => {
    render(<Avatar name="John Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('generates correct initials for single name', () => {
    render(<Avatar name="Alice" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('generates correct initials for two-word name', () => {
    render(<Avatar name="Jane Smith" />);
    expect(screen.getByText('JS')).toBeInTheDocument();
  });

  it('generates max 2 initials for three-word name', () => {
    render(<Avatar name="Mary Jane Watson" />);
    expect(screen.getByText('MJ')).toBeInTheDocument();
  });

  it('renders with status indicator when status is provided', () => {
    const { container } = render(<Avatar name="John" status="online" />);
    // When status is provided, Avatar wraps in a relative div
    const wrapper = container.querySelector('.relative.inline-flex');
    expect(wrapper).toBeInTheDocument();
    // Status dot should have the success color class
    const statusDot = wrapper?.querySelector('.bg-success-500');
    expect(statusDot).toBeInTheDocument();
  });

  it('renders offline status with correct color', () => {
    const { container } = render(<Avatar name="John" status="offline" />);
    const wrapper = container.querySelector('.relative.inline-flex');
    expect(wrapper).toBeInTheDocument();
    const statusDot = wrapper?.querySelector('.bg-secondary-400');
    expect(statusDot).toBeInTheDocument();
  });

  it('renders away status with correct color', () => {
    const { container } = render(<Avatar name="John" status="away" />);
    const wrapper = container.querySelector('.relative.inline-flex');
    expect(wrapper).toBeInTheDocument();
    const statusDot = wrapper?.querySelector('.bg-warning-500');
    expect(statusDot).toBeInTheDocument();
  });

  it('renders busy status with correct color', () => {
    const { container } = render(<Avatar name="John" status="busy" />);
    const wrapper = container.querySelector('.relative.inline-flex');
    expect(wrapper).toBeInTheDocument();
    const statusDot = wrapper?.querySelector('.bg-danger-500');
    expect(statusDot).toBeInTheDocument();
  });

  it('does not render status indicator when no status', () => {
    const { container } = render(<Avatar name="John" />);
    const wrapper = container.querySelector('.relative.inline-flex');
    expect(wrapper).toBeNull();
  });

  it('renders with xs size', () => {
    render(<Avatar name="John" size="xs" />);
    expect(screen.getByText('J')).toBeInTheDocument();
  });

  it('renders with xl size', () => {
    render(<Avatar name="John" size="xl" />);
    expect(screen.getByText('J')).toBeInTheDocument();
  });
});

describe('AvatarGroup', () => {
  const users = [
    { name: 'Alice Johnson' },
    { name: 'Bob Smith' },
    { name: 'Charlie Brown' },
    { name: 'Diana Prince' },
    { name: 'Eve Adams' },
  ];

  it('renders avatars up to max (default 4)', () => {
    render(
      <AvatarGroup>
        {users.map((user) => (
          <Avatar key={user.name} name={user.name} />
        ))}
      </AvatarGroup>,
    );
    // Default max is 4, so 4 visible + +1 remainder
    expect(screen.getByText('AJ')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('shows +N remainder when max prop is set', () => {
    render(
      <AvatarGroup max={3}>
        {users.map((user) => (
          <Avatar key={user.name} name={user.name} />
        ))}
      </AvatarGroup>,
    );
    expect(screen.getByText('AJ')).toBeInTheDocument();
    expect(screen.getByText('BS')).toBeInTheDocument();
    expect(screen.getByText('CB')).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('does not show remainder when all avatars fit within max', () => {
    render(
      <AvatarGroup max={10}>
        {users.map((user) => (
          <Avatar key={user.name} name={user.name} />
        ))}
      </AvatarGroup>,
    );
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });
});
