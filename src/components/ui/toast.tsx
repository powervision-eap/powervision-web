'use client';

import { cva } from 'class-variance-authority';
import { cn } from '@/lib/cn';
import { useUIStore, type Toast as ToastType } from '@/stores/ui-store';

const toastVariants = cva(
  'pointer-events-auto w-full max-w-sm rounded-2xl border-2 shadow-xl overflow-hidden backdrop-blur-sm',
  {
    variants: {
      type: {
        success: 'bg-ivory border-success-200 shadow-success-500/10',
        error: 'bg-ivory border-danger-200 shadow-danger-500/10',
        warning: 'bg-ivory border-warning-200 shadow-warning-500/10',
        info: 'bg-ivory border-info-200 shadow-info-500/10',
      },
    },
    defaultVariants: {
      type: 'info',
    },
  },
);

const iconVariants = {
  success: (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success-100">
      <svg
        className="h-5 w-5 text-success-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    </div>
  ),
  error: (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-100">
      <svg
        className="h-5 w-5 text-danger-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    </div>
  ),
  warning: (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning-100">
      <svg
        className="h-5 w-5 text-warning-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
    </div>
  ),
  info: (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-info-100">
      <svg className="h-5 w-5 text-info-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    </div>
  ),
};

interface ToastItemProps extends ToastType {
  onClose: () => void;
}

function ToastItem({ type, title, message, onClose }: ToastItemProps) {
  return (
    <div className={cn(toastVariants({ type }), 'animate-in slide-in-from-right-full')}>
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">{iconVariants[type]}</div>
          <div className="flex-1 pt-1">
            <p className="text-sm font-semibold text-secondary-900">{title}</p>
            {message && <p className="mt-1 text-sm text-secondary-500">{message}</p>}
          </div>
          <div className="flex-shrink-0">
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-secondary-400 transition-all duration-200 hover:bg-secondary-100 hover:text-secondary-600 focus:outline-none focus:ring-4 focus:ring-primary-500/20"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  const politeToasts = toasts.filter((t) => t.type !== 'error');
  const assertiveToasts = toasts.filter((t) => t.type === 'error');

  const containerClass =
    'pointer-events-none fixed inset-0 z-[100] flex items-end px-4 py-6 sm:items-start sm:p-6';
  const listClass = 'flex w-full flex-col items-center space-y-4 sm:items-end';

  return (
    <>
      {/* success / info / warning — wait for silence before announcing */}
      <div aria-live="polite" aria-atomic="false" className={containerClass}>
        <div className={listClass}>
          {politeToasts.map((toast) => (
            <ToastItem key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </div>
      </div>

      {/* error — interrupt immediately */}
      <div aria-live="assertive" aria-atomic="false" className={containerClass}>
        <div className={listClass}>
          {assertiveToasts.map((toast) => (
            <ToastItem key={toast.id} {...toast} onClose={() => removeToast(toast.id)} />
          ))}
        </div>
      </div>
    </>
  );
}

export { toastVariants };
