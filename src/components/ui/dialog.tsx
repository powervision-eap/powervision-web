'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-secondary-950/90 backdrop-blur-[2px]',
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const dialogContentVariants = cva(
  // max-h-[90vh] + flex-col + overflow-hidden on the outer shell keeps the close button
  // always visible (it's absolute on the outer layer) while the inner scroll body scrolls.
  // w-[calc(100%-2rem)] ensures 16 px of breathing room on each side on small screens;
  // the max-w-* variants take over on larger viewports.
  'fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%] bg-ivory border-2 border-secondary-100 shadow-2xl shadow-secondary-900/10 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] max-h-[90vh] flex flex-col overflow-hidden',
  {
    variants: {
      size: {
        sm: 'w-[calc(100%-2rem)] max-w-sm rounded-2xl p-6',
        md: 'w-[calc(100%-2rem)] max-w-md rounded-2xl p-6',
        lg: 'w-[calc(100%-2rem)] max-w-lg rounded-2xl p-6',
        xl: 'w-[calc(100%-2rem)] max-w-xl rounded-2xl p-8',
        '2xl': 'w-[calc(100%-2rem)] max-w-2xl rounded-2xl p-8',
        full: 'w-[calc(100%-2rem)] max-w-4xl rounded-2xl p-8',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

export interface DialogContentProps
  extends
    React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {
  showCloseButton?: boolean;
}

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(({ className, children, size, showCloseButton = true, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(dialogContentVariants({ size }), className)}
      {...props}
    >
      {/*
       * Inner scroll body — flex-1 + min-h-0 lets the flex child shrink below its
       * intrinsic height so the parent's max-h-[90vh] cap is respected, and
       * overflow-y-auto kicks in when content is taller than the available space.
       * -m-* + p-* mirrors the outer padding so the scrollable area fills the full
       * padded region without a double-padding gap.
       */}
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>

      {/* Close button lives OUTSIDE the scroll div so it stays anchored to the
          top-right corner of the modal shell regardless of scroll position. */}
      {showCloseButton && (
        <DialogPrimitive.Close className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-xl text-secondary-400 transition-all duration-200 hover:scale-105 hover:bg-secondary-100 hover:text-secondary-700 focus:outline-none focus:ring-4 focus:ring-primary-500/20 disabled:pointer-events-none">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      )}
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      // sticky so the title + description remain visible as the form body scrolls.
      // bg-ivory seals the background so scrolling content doesn't bleed through.
      // pr-10 reserves space for the absolute close button (44 px wide + 12 px gap ≈ 40 px).
      // border-b gives a clean visual break between the fixed header zone and the scroll body.
      'sticky top-0 z-10 mb-4 flex flex-col space-y-2 border-b-2 border-secondary-100 bg-ivory pb-4 pr-10 text-center sm:text-left',
      className,
    )}
    {...props}
  />
);
DialogHeader.displayName = 'DialogHeader';

const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'mt-8 flex flex-col-reverse gap-3 border-t-2 border-secondary-100 pt-6 sm:flex-row sm:justify-end',
      className,
    )}
    {...props}
  />
);
DialogFooter.displayName = 'DialogFooter';

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      'text-xl font-semibold leading-none tracking-tight text-secondary-900',
      className,
    )}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-secondary-500', className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogClose,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
