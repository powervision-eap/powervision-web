import React from 'react';
import { render, screen } from '@testing-library/react';
import { SignalRProvider, useSignalRService } from '@/contexts/SignalRContext';

jest.mock('@/lib/services/signalr', () => ({
  signalRService: { connect: jest.fn(), disconnect: jest.fn() },
}));

function TestConsumer() {
  const service = useSignalRService();
  return <div>Service: {service ? 'available' : 'unavailable'}</div>;
}

describe('SignalRContext', () => {
  it('provides signalR service to children', () => {
    render(
      <SignalRProvider>
        <TestConsumer />
      </SignalRProvider>,
    );
    expect(screen.getByText('Service: available')).toBeInTheDocument();
  });

  it('throws when useSignalRService is used outside provider', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    expect(() => render(<TestConsumer />)).toThrow(
      'useSignalRService must be used within SignalRProvider',
    );
    consoleSpy.mockRestore();
  });
});
