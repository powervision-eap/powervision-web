import React from 'react';
import { render, screen } from '@testing-library/react';

import {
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
} from '@/components/ui/dialog';

describe('Dialog', () => {
  it('renders dialog content when open', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>Are you sure you want to proceed?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button>Cancel</button>
            <button>Confirm</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
  });

  it('renders DialogTitle', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>My Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByText('My Title')).toBeInTheDocument();
  });

  it('renders DialogDescription', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogDescription>Some description text</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByText('Some description text')).toBeInTheDocument();
  });

  it('shows close button by default', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    // Radix Dialog renders a close button; look for the accessible close element
    const closeButton = screen.getByRole('button', { name: /close/i });
    expect(closeButton).toBeInTheDocument();
  });

  it('hides close button when showCloseButton is false', () => {
    render(
      <Dialog open>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>,
    );
    const closeButton = screen.queryByRole('button', { name: /close/i });
    expect(closeButton).not.toBeInTheDocument();
  });

  it('renders DialogHeader with children', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <span data-testid="header-child">Header content</span>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId('header-child')).toBeInTheDocument();
  });

  it('renders DialogFooter with children', () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogFooter>
            <button data-testid="footer-btn">OK</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByTestId('footer-btn')).toBeInTheDocument();
  });
});

describe('Exported components', () => {
  it('exports Dialog', () => {
    expect(Dialog).toBeDefined();
  });

  it('exports DialogTrigger', () => {
    expect(DialogTrigger).toBeDefined();
  });

  it('exports DialogContent', () => {
    expect(DialogContent).toBeDefined();
  });

  it('exports DialogPortal', () => {
    expect(DialogPortal).toBeDefined();
  });

  it('exports DialogOverlay', () => {
    expect(DialogOverlay).toBeDefined();
  });

  it('exports DialogClose', () => {
    expect(DialogClose).toBeDefined();
  });

  it('exports DialogTitle', () => {
    expect(DialogTitle).toBeDefined();
  });

  it('exports DialogDescription', () => {
    expect(DialogDescription).toBeDefined();
  });

  it('exports DialogHeader', () => {
    expect(DialogHeader).toBeDefined();
  });

  it('exports DialogFooter', () => {
    expect(DialogFooter).toBeDefined();
  });
});
