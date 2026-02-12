'use client';

import { useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { appInsightsService } from '@/lib/services/appInsights';
import { SeverityLevel } from '@microsoft/applicationinsights-web';

/**
 * Hook for Application Insights telemetry
 * Automatically tracks page views and provides methods for custom tracking
 * Must be used in client components
 */
export function useAppInsights() {
  const pathname = usePathname();

  // Initialize on first mount
  useEffect(() => {
    appInsightsService.initialize();
  }, []);

  // Track page views on route change
  useEffect(() => {
    if (pathname) {
      appInsightsService.trackPageView(pathname, window.location.href);
    }
  }, [pathname]);

  // Wrap tracking methods to ensure they're bound correctly
  const trackEvent = useCallback(
    (
      name: string,
      properties?: Record<string, string | number | boolean>,
      measurements?: Record<string, number>,
    ) => {
      appInsightsService.trackEvent(name, properties, measurements);
    },
    [],
  );

  const trackException = useCallback(
    (
      error: unknown,
      properties?: Record<string, string | number | boolean>,
      severityLevel?: SeverityLevel,
    ) => {
      appInsightsService.trackException(error, properties, severityLevel);
    },
    [],
  );

  const trackTrace = useCallback(
    (
      message: string,
      properties?: Record<string, string | number | boolean>,
      severityLevel?: SeverityLevel,
    ) => {
      appInsightsService.trackTrace(message, properties, severityLevel);
    },
    [],
  );

  const trackAction = useCallback(
    (
      actionName: string,
      actionType?: 'click' | 'submit' | 'change' | 'custom',
      properties?: Record<string, string | number | boolean>,
    ) => {
      appInsightsService.trackAction(actionName, actionType, properties);
    },
    [],
  );

  const trackFormSubmission = useCallback(
    (formName: string, success: boolean, errorMessage?: string) => {
      appInsightsService.trackFormSubmission(formName, success, errorMessage);
    },
    [],
  );

  const trackApiCall = useCallback(
    (method: string, url: string, duration: number, statusCode?: number, success?: boolean) => {
      appInsightsService.trackApiCall(method, url, duration, statusCode, success);
    },
    [],
  );

  const trackNavigation = useCallback((from: string, to: string, type?: 'push' | 'replace') => {
    appInsightsService.trackNavigation(from, to, type);
  }, []);

  return {
    trackEvent,
    trackException,
    trackTrace,
    trackAction,
    trackFormSubmission,
    trackApiCall,
    trackNavigation,
    isAvailable: appInsightsService.isAvailable(),
  };
}
