import { ApplicationInsights } from '@microsoft/applicationinsights-web';
import { SeverityLevel } from '@microsoft/applicationinsights-web';

/**
 * Application Insights Service
 * Handles frontend telemetry, error tracking, and performance monitoring
 * Only initializes in browser environment with valid connection string
 */
class AppInsightsService {
  private appInsights: ApplicationInsights | null = null;
  private isInitialized = false;

  /**
   * Initialize Application Insights SDK
   * Safe to call multiple times - only initializes once
   */
  initialize(): boolean {
    // Skip if already initialized
    if (this.isInitialized) {
      return !!this.appInsights;
    }

    // Skip if not in browser
    /* istanbul ignore next -- @preserve SSR guard */
    if (typeof window === 'undefined') {
      return false;
    }

    const connectionString = process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING;

    // Skip if connection string not configured (local dev)
    if (!connectionString) {
      if (process.env.NEXT_PUBLIC_APP_ENV === 'production') {
        console.warn('Application Insights connection string not configured in production');
      }
      return false;
    }

    try {
      this.appInsights = new ApplicationInsights({
        config: {
          connectionString,
          enableAutoRouteTracking: true,
          enableCorsCorrelation: true,
          enableRequestHeaderTracking: true,
          enableResponseHeaderTracking: true,
          disableFetchTracking: false,
          disableAjaxTracking: false,
          // Enable automatic page view tracking
          autoTrackPageVisitTime: true,
          // Disable automatic exception auto collection (we'll handle it manually)
          disableExceptionTracking: false,
          // Sample 100% of requests in production
          samplingPercentage: 100,
        },
      });

      // Load the SDK
      this.appInsights.loadAppInsights();

      // Track initial page view
      this.appInsights.trackPageView({
        name: document.title || 'App Load',
        uri: window.location.href,
      });

      // Set cloud role and version
      if (this.appInsights.context) {
        this.appInsights.context.application.ver = '1.0.0';
        // Set device context
        this.appInsights.context.device.id = 'frontend';
      }

      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Failed to initialize Application Insights:', error);
      return false;
    }
  }

  /**
   * Check if Application Insights is available
   */
  isAvailable(): boolean {
    return !!this.appInsights;
  }

  /**
   * Track a custom event
   */
  trackEvent(
    name: string,
    properties?: Record<string, string | number | boolean>,
    measurements?: Record<string, number>,
  ): void {
    if (!this.appInsights) return;

    try {
      // Convert properties to strings (SDK requirement)
      const stringProps = properties
        ? Object.fromEntries(Object.entries(properties).map(([key, value]) => [key, String(value)]))
        : undefined;

      this.appInsights.trackEvent({
        name,
        properties: stringProps,
        measurements,
      });
    } catch (error) {
      console.error('Failed to track event:', error);
    }
  }

  /**
   * Track page view
   */
  trackPageView(name?: string, url?: string): void {
    /* istanbul ignore next -- @preserve guard: appInsights always initialized in tests */
    if (!this.appInsights) return;

    try {
      this.appInsights.trackPageView({
        name: name || document.title,
        uri: url || window.location.href,
      });
    } catch (error) {
      console.error('Failed to track page view:', error);
    }
  }

  /**
   * Track an exception/error
   */
  trackException(
    error: unknown,
    properties?: Record<string, string | number | boolean>,
    severityLevel: SeverityLevel = SeverityLevel.Error,
  ): void {
    /* istanbul ignore next -- @preserve guard: appInsights always initialized in tests */
    if (!this.appInsights) return;

    try {
      /* istanbul ignore next -- @preserve error type coercion branches */
      const actualError =
        error instanceof Error
          ? error
          : new Error(typeof error === 'string' ? error : 'Unknown error');

      this.appInsights.trackException({
        exception: actualError,
        severityLevel,
        properties: {
          ...properties,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      console.error('Failed to track exception:', err);
    }
  }

  /**
   * Track a trace message (diagnostic logging)
   */
  trackTrace(
    message: string,
    properties?: Record<string, string | number | boolean>,
    severityLevel: SeverityLevel = SeverityLevel.Information,
  ): void {
    if (!this.appInsights) return;

    try {
      this.appInsights.trackTrace({
        message,
        severityLevel,
        properties: {
          ...properties,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      console.error('Failed to track trace:', error);
    }
  }

  /**
   * Track a user action (e.g., button click, form submission)
   */
  trackAction(
    actionName: string,
    /* istanbul ignore next -- @preserve default param branch */
    actionType: 'click' | 'submit' | 'change' | 'custom' = 'custom',
    properties?: Record<string, string | number | boolean>,
  ): void {
    this.trackEvent(`action_${actionType}`, {
      action: actionName,
      ...properties,
    });
  }

  /**
   * Set authenticated user context
   * Called after successful login
   */
  setAuthenticatedUserContext(userId: string, accountId?: string, storeId?: boolean): void {
    if (!this.appInsights) return;

    try {
      this.appInsights.setAuthenticatedUserContext(userId, accountId, storeId !== false);
    } catch (error) {
      console.error('Failed to set user context:', error);
    }
  }

  /**
   * Clear authenticated user context
   * Called on logout
   */
  clearAuthenticatedUserContext(): void {
    if (!this.appInsights) return;

    try {
      this.appInsights.clearAuthenticatedUserContext();
    } catch (error) {
      console.error('Failed to clear user context:', error);
    }
  }

  /**
   * Start tracking a timed event (for performance measurement)
   */
  startTrackEvent(name: string): void {
    if (!this.appInsights) return;

    try {
      this.appInsights.startTrackEvent(name);
    } catch (error) {
      console.error('Failed to start tracking event:', error);
    }
  }

  /**
   * Stop tracking a timed event
   */
  stopTrackEvent(
    name: string,
    properties?: Record<string, string | number | boolean>,
    measurements?: Record<string, number>,
  ): void {
    if (!this.appInsights) return;

    try {
      // Convert properties to strings (SDK requirement)
      const stringProps = properties
        ? Object.fromEntries(Object.entries(properties).map(([key, value]) => [key, String(value)]))
        : undefined;

      this.appInsights.stopTrackEvent(name, stringProps, measurements);
    } catch (error) {
      console.error('Failed to stop tracking event:', error);
    }
  }

  /**
   * Track API call performance
   */
  trackApiCall(
    method: string,
    url: string,
    duration: number,
    statusCode?: number,
    success?: boolean,
  ): void {
    const urlObj = new URL(url, window.location.origin);
    const pathname = urlObj.pathname;

    if (!this.appInsights) return;

    try {
      this.appInsights.trackEvent({
        name: 'api_call',
        properties: {
          method,
          path: pathname,
          status: statusCode?.toString() || 'unknown',
          success: success?.toString() || 'unknown',
        },
        measurements: {
          duration,
        },
      });
    } catch (error) {
      console.error('Failed to track API call:', error);
    }
  }

  /**
   * Track form submission
   */
  trackFormSubmission(formName: string, success: boolean, errorMessage?: string): void {
    this.trackEvent('form_submission', {
      form: formName,
      success: success.toString(),
      error: errorMessage || 'none',
    });
  }

  /**
   * Track navigation event
   */
  trackNavigation(from: string, to: string, type: 'push' | 'replace' = 'push'): void {
    this.trackEvent('navigation', {
      from,
      to,
      type,
    });
  }

  /**
   * Get the underlying Application Insights instance (advanced use)
   */
  getInstance(): ApplicationInsights | null {
    return this.appInsights;
  }
}

// Export singleton instance
export const appInsightsService = new AppInsightsService();

// Export type for severity level
export type { SeverityLevel };
