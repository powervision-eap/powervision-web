import { cn } from '@/lib/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'elevated' | 'gradient';
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  className,
  variant = 'default',
  hover = false,
  padding = 'none',
  ...props
}: CardProps) {
  const variants = {
    default: 'bg-ivory border-2 border-secondary-100 shadow-sm',
    outlined: 'bg-ivory border-2 border-secondary-200',
    elevated: 'bg-ivory shadow-lg shadow-secondary-200/50',
    gradient: 'bg-gradient-to-br from-white to-secondary-50 border-2 border-secondary-100',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={cn(
        'rounded-2xl transition-all duration-200',
        variants[variant],
        paddings[padding],
        hover && 'hover:border-secondary-200 hover:shadow-lg hover:shadow-secondary-200/50',
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between border-b-2 border-secondary-100 px-6 py-5',
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-semibold text-secondary-900', className)} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('mt-1 text-sm text-secondary-500', className)} {...props} />;
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center rounded-b-2xl border-t-2 border-secondary-100 bg-secondary-50/50 px-6 py-4',
        className,
      )}
      {...props}
    />
  );
}
