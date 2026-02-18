/* eslint-disable @typescript-eslint/require-await */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { LiveNotifications } from '@/components/modules/LiveNotifications';

type NotificationCallback = (n: unknown) => void;

let mockOnNotification: (cb: NotificationCallback) => () => void;
const mockMarkAsRead = jest.fn().mockResolvedValue(undefined);

jest.mock('@/hooks/useSignalR', () => ({
  useSignalR: () => ({
    onNotification: (cb: NotificationCallback) => mockOnNotification(cb),
    markNotificationAsRead: mockMarkAsRead,
  }),
}));

jest.mock('lucide-react', () => ({
  Bell: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="bell" {...props} />,
  X: (props: React.SVGProps<SVGSVGElement>) => <svg data-testid="x-icon" {...props} />,
}));

const fakeNotification = {
  id: 'n1',
  title: 'New Case',
  message: 'Case assigned to you',
  type: 'assignment',
  read: false,
  createdAt: new Date().toISOString(),
};

describe('LiveNotifications', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockOnNotification = () => () => {};
  });

  it('renders the bell button', () => {
    render(<LiveNotifications />);
    expect(screen.getByTestId('bell')).toBeInTheDocument();
  });

  it('opens notification panel on click', () => {
    render(<LiveNotifications />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('No notifications yet')).toBeInTheDocument();
  });

  it('shows notifications when received', () => {
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);

    act(() => {
      callback!(fakeNotification);
    });

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('New Case')).toBeInTheDocument();
    expect(screen.getByText('Case assigned to you')).toBeInTheDocument();
  });

  it('shows unread count badge', () => {
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    act(() => {
      callback!(fakeNotification);
    });

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('dismisses notification on X click', () => {
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    act(() => {
      callback!(fakeNotification);
    });

    fireEvent.click(screen.getByRole('button'));

    const xButtons = screen.getAllByTestId('x-icon');
    act(() => {
      fireEvent.click(xButtons[0]!);
    });

    expect(mockMarkAsRead).toHaveBeenCalledWith('n1');
  });

  it('clears all notifications', () => {
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    act(() => {
      callback!(fakeNotification);
    });

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Clear All'));
  });

  it('shows correct icons for notification types', () => {
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    act(() => {
      callback!({ ...fakeNotification, type: 'critical_alert', id: 'n2' });
    });
    act(() => {
      callback!({ ...fakeNotification, type: 'case_update', id: 'n3' });
    });
    act(() => {
      callback!({ ...fakeNotification, type: 'message', id: 'n4' });
    });
    act(() => {
      callback!({ ...fakeNotification, type: 'other', id: 'n5' });
    });

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('🚨')).toBeInTheDocument();
    expect(screen.getByText('📋')).toBeInTheDocument();
    expect(screen.getByText('💬')).toBeInTheDocument();
    expect(screen.getByText('📢')).toBeInTheDocument();
  });

  it('calls markNotificationAsRead on dismiss', () => {
    mockMarkAsRead.mockResolvedValueOnce(undefined);
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    act(() => {
      callback!(fakeNotification);
    });

    fireEvent.click(screen.getByRole('button'));
    const xButtons = screen.getAllByTestId('x-icon');
    fireEvent.click(xButtons[0]!);

    expect(mockMarkAsRead).toHaveBeenCalledWith('n1');
  });

  it('handles error when markNotificationAsRead fails', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    mockMarkAsRead.mockRejectedValueOnce(new Error('Network error'));

    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    act(() => {
      callback!(fakeNotification);
    });

    fireEvent.click(screen.getByRole('button'));
    const xButtons = screen.getAllByTestId('x-icon');

    await act(async () => {
      fireEvent.click(xButtons[0]!);
    });

    expect(consoleSpy).toHaveBeenCalledWith(
      'Failed to mark notification as read:',
      expect.any(Error),
    );
    consoleSpy.mockRestore();
  });

  it('sets up auto-dismiss timer for non-critical notifications', async () => {
    // Capture the setTimeout callback directly
    const origSetTimeout = global.setTimeout;
    let capturedCallback: (() => void) | null = null;
    const setTimeoutSpy = jest
      .spyOn(global, 'setTimeout')
      .mockImplementation((cb: TimerHandler, ms?: number) => {
        if (ms === 5000 && typeof cb === 'function') {
          capturedCallback = cb as () => void;
        }
        return origSetTimeout(cb, ms) as unknown as ReturnType<typeof setTimeout>;
      });

    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);

    act(() => {
      callback!({ ...fakeNotification, type: 'assignment', id: 'auto-dismiss' });
    });

    // Verify setTimeout was called with 5000ms
    expect(capturedCallback).not.toBeNull();

    // Invoke the captured callback manually to cover lines 44-45
    await act(async () => {
      capturedCallback!();
    });

    expect(mockMarkAsRead).toHaveBeenCalledWith('auto-dismiss');

    setTimeoutSpy.mockRestore();
  });

  it('shows 9+ when more than 9 unread', () => {
    let callback: NotificationCallback | null = null;
    mockOnNotification = (cb) => {
      callback = cb;
      return () => {};
    };

    render(<LiveNotifications />);
    for (let i = 0; i < 10; i++) {
      act(() => {
        callback!({ ...fakeNotification, id: `n${i}`, read: false });
      });
    }

    expect(screen.getByText('9+')).toBeInTheDocument();
  });
});
