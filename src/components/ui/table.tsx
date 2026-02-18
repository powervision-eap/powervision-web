import { cn } from '@/lib/cn';

export interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children: React.ReactNode;
}

export function Table({ className, children, ...props }: TableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border-2 border-secondary-100">
      <table
        className={cn('w-full text-sm text-left', className)}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn('bg-secondary-50/80 text-secondary-600 border-b-2 border-secondary-100', className)}
      {...props}
    />
  );
}

export function TableBody({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={cn('divide-y divide-secondary-100 bg-ivory', className)}
      {...props}
    />
  );
}

export function TableRow({
  className,
  isClickable,
  isSelected,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement> & {
  isClickable?: boolean;
  isSelected?: boolean;
}) {
  return (
    <tr
      className={cn(
        'transition-all duration-150',
        isClickable && 'cursor-pointer hover:bg-primary-50/50',
        isSelected && 'bg-primary-50 hover:bg-primary-100/50',
        className
      )}
      {...props}
    />
  );
}

export function TableHead({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        'px-5 py-4 font-semibold text-xs uppercase tracking-wider text-secondary-500',
        className
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn('px-5 py-4 text-secondary-700', className)}
      {...props}
    />
  );
}

// Empty state for tables
export function TableEmpty({
  message = 'No data available',
  description,
  action,
  icon,
}: {
  message?: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <tr>
      <td colSpan={100} className="px-5 py-16 text-center">
        <div className="flex flex-col items-center">
          {icon || (
            <div className="w-16 h-16 rounded-2xl bg-secondary-100 flex items-center justify-center mb-4">
              <svg
                className="h-8 w-8 text-secondary-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
            </div>
          )}
          <p className="font-semibold text-secondary-900">{message}</p>
          {description && (
            <p className="mt-1 text-sm text-secondary-500 max-w-sm">{description}</p>
          )}
          {action && <div className="mt-4">{action}</div>}
        </div>
      </td>
    </tr>
  );
}

// Table footer for pagination
export function TableFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tfoot
      className={cn('bg-secondary-50/50 border-t-2 border-secondary-100', className)}
      {...props}
    />
  );
}
