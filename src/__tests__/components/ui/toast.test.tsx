/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

const mockRemoveToast = jest.fn();
let mockToasts: any[] = [];

jest.mock('@/stores/ui-store', () => ({
  useUIStore: (selector?: any) => {
    const state = {
      toasts: mockToasts,
      removeToast: mockRemoveToast,
    };
    if (typeof selector === 'function') return selector(state);
    return state;
  },
}));

import { ToastContainer } from '@/components/ui/toast';

describe('ToastContainer', () => {
  beforeEach(() => {
    mockToasts = [];
    mockRemoveToast.mockClear();
  });

  it('renders nothing when there are no toasts', () => {
    mockToasts = [];
    const { container } = render(<ToastContainer />);
    // Returns null when no toasts
    expect(container.innerHTML).toBe('');
  });

  it('renders toast items when toasts exist', () => {
    mockToasts = [
      { id: '1', type: 'success', title: 'Success!', message: 'Operation completed.' },
      { id: '2', type: 'error', title: 'Error', message: 'Something went wrong.' },
    ];
    render(<ToastContainer />);
    expect(screen.getByText('Success!')).toBeInTheDocument();
    expect(screen.getByText('Operation completed.')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
  });

  it('renders toast with warning type', () => {
    mockToasts = [{ id: '3', type: 'warning', title: 'Warning', message: 'Please review.' }];
    render(<ToastContainer />);
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('Please review.')).toBeInTheDocument();
  });

  it('renders toast with info type', () => {
    mockToasts = [{ id: '4', type: 'info', title: 'Info', message: 'For your information.' }];
    render(<ToastContainer />);
    expect(screen.getByText('Info')).toBeInTheDocument();
    expect(screen.getByText('For your information.')).toBeInTheDocument();
  });

  it('calls removeToast when close button is clicked', () => {
    mockToasts = [{ id: '1', type: 'success', title: 'Done', message: 'All good.' }];
    render(<ToastContainer />);
    const closeButton = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeButton);
    expect(mockRemoveToast).toHaveBeenCalledWith('1');
  });

  it('renders title and message for each toast', () => {
    mockToasts = [{ id: '1', type: 'error', title: 'Oops', message: 'Something broke.' }];
    render(<ToastContainer />);
    expect(screen.getByText('Oops')).toBeInTheDocument();
    expect(screen.getByText('Something broke.')).toBeInTheDocument();
  });
});
