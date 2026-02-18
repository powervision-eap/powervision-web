import React from 'react';
import { render, screen } from '@testing-library/react';
import { SignalRStatusIndicator } from '@/components/modules/SignalRStatusIndicator';

let mockStatus = 'connected';
let mockError: Error | null = null;

jest.mock('@/hooks/useSignalR', () => ({
  useSignalR: () => ({
    status: mockStatus,
    error: mockError,
  }),
}));

describe('SignalRStatusIndicator', () => {
  beforeEach(() => {
    mockStatus = 'connected';
    mockError = null;
  });

  it('shows Live when connected', () => {
    render(<SignalRStatusIndicator />);
    expect(screen.getByText('Live')).toBeInTheDocument();
    expect(screen.getByText('●')).toBeInTheDocument();
  });

  it('shows Connecting when connecting', () => {
    mockStatus = 'connecting';
    render(<SignalRStatusIndicator />);
    expect(screen.getByText('Connecting...')).toBeInTheDocument();
  });

  it('shows Reconnecting when reconnecting', () => {
    mockStatus = 'reconnecting';
    render(<SignalRStatusIndicator />);
    expect(screen.getByText('Reconnecting...')).toBeInTheDocument();
  });

  it('shows Offline when disconnected', () => {
    mockStatus = 'disconnected';
    render(<SignalRStatusIndicator />);
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('shows error message when error exists', () => {
    mockError = new Error('fail');
    render(<SignalRStatusIndicator />);
    expect(screen.getByText('Connection error')).toBeInTheDocument();
  });

  it('does not show error message when no error', () => {
    render(<SignalRStatusIndicator />);
    expect(screen.queryByText('Connection error')).not.toBeInTheDocument();
  });
});
