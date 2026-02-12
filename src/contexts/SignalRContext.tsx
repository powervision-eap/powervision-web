'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { signalRService } from '@/lib/services/signalr';

interface SignalRContextType {
  // Expose the service instance for advanced usage
  service: typeof signalRService;
}

const SignalRContext = createContext<SignalRContextType | undefined>(undefined);

/**
 * Provider component for SignalR service
 * Should be wrapped around the app or dashboard layout
 */
export function SignalRProvider({ children }: { children: ReactNode }) {
  return (
    <SignalRContext.Provider value={{ service: signalRService }}>
      {children}
    </SignalRContext.Provider>
  );
}

/**
 * Hook to access the SignalR service from context
 * Use this for advanced usage or when you need direct access to the service
 */
export function useSignalRService() {
  const context = useContext(SignalRContext);
  if (context === undefined) {
    throw new Error('useSignalRService must be used within SignalRProvider');
  }
  return context.service;
}
