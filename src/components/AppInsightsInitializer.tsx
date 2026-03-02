'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { appInsightsService } from '@/lib/services/appInsights';

/**
 * Application Insights Initializer Component
 * Initializes Application Insights SDK and manages user context
 * Must be placed in a client component within the layout
 */
export function AppInsightsInitializer(): null {
  const user = useAuthStore((state) => state.user);

  // Initialize Application Insights on mount
  useEffect(() => {
    appInsightsService.initialize();
  }, []);

  // Update user context when user changes
  useEffect(() => {
    if (user) {
      // Set authenticated user context
      appInsightsService.setAuthenticatedUserContext(user.id, user.accountId ?? undefined, true);

      // Track user login event
      appInsightsService.trackEvent('user_authenticated', {
        userId: user.id,
        role: user.role,
        email: user.email,
        accountId: user.accountId || 'none',
      });
    } else {
      // Clear user context on logout
      appInsightsService.clearAuthenticatedUserContext();
    }
  }, [user]);

  // This is a non-rendering component
  return null;
}
