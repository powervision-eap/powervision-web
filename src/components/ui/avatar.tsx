import React from 'react';
import { cn } from '@/lib/cn';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'away' | 'busy';
}

const sizes = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const statusSizes = {
  xs: 'w-1.5 h-1.5 border',
  sm: 'w-2 h-2 border',
  md: 'w-2.5 h-2.5 border-2',
  lg: 'w-3 h-3 border-2',
  xl: 'w-4 h-4 border-2',
};

const statusColors = {
  online: 'bg-success-500',
  offline: 'bg-secondary-400',
  away: 'bg-warning-500',
  busy: 'bg-danger-500',
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// Using design system colors
function getColorFromName(name: string): string {
  const colors = [
    'bg-primary-100 text-primary-700',
    'bg-info-100 text-info-700',
    'bg-success-100 text-success-700',
    'bg-warning-100 text-warning-700',
    'bg-danger-100 text-danger-700',
    'bg-violet-100 text-violet-700',
    'bg-pink-100 text-pink-700',
    'bg-cyan-100 text-cyan-700',
    'bg-amber-100 text-amber-700',
    'bg-emerald-100 text-emerald-700',
    'bg-indigo-100 text-indigo-700',
    'bg-rose-100 text-rose-700',
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return colors[Math.abs(hash) % colors.length] || 'bg-secondary-100 text-secondary-700';
}

export function Avatar({
  src,
  alt,
  name = '',
  size = 'md',
  status,
  className,
  ...props
}: AvatarProps) {
  const initials = name ? getInitials(name) : '?';
  const colorClass = name ? getColorFromName(name) : 'bg-secondary-100 text-secondary-700';

  const avatarContent = src ? (
    <div
      className={cn(
        'relative rounded-xl overflow-hidden flex-shrink-0 ring-2 ring-white',
        sizes[size],
        className
      )}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt || name || 'Avatar'}
        className="w-full h-full object-cover"
      />
    </div>
  ) : (
    <div
      className={cn(
        'rounded-xl flex items-center justify-center font-semibold flex-shrink-0 ring-2 ring-white shadow-sm',
        sizes[size],
        colorClass,
        className
      )}
      {...props}
    >
      {initials}
    </div>
  );

  if (status) {
    return (
      <div className="relative inline-flex">
        {avatarContent}
        <span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-white',
            statusSizes[size],
            statusColors[status]
          )}
        />
      </div>
    );
  }

  return avatarContent;
}

// Avatar group for showing multiple avatars
export function AvatarGroup({
  children,
  max = 4,
  size = 'md',
  className,
}: {
  children: React.ReactNode;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const childArray = React.Children.toArray(children);
  const visibleChildren = childArray.slice(0, max);
  const remainingCount = childArray.length - max;

  return (
    <div className={cn('flex -space-x-3', className)}>
      {visibleChildren.map((child, index) => (
        <div key={index} className="relative hover:z-10 transition-transform hover:scale-105">
          {child}
        </div>
      ))}
      {remainingCount > 0 && (
        <div className={cn(
          'rounded-xl bg-secondary-100 text-secondary-600 flex items-center justify-center font-semibold ring-2 ring-white shadow-sm',
          sizes[size]
        )}>
          +{remainingCount}
        </div>
      )}
    </div>
  );
}
