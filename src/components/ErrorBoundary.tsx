'use client';

import React, { Component, ReactNode } from 'react';
import { appInsightsService } from '@/lib/services/appInsights';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  isExpanded: boolean;
}

/**
 * Error Boundary Component
 * Catches React errors, logs them to Application Insights, and shows a user-friendly error UI
 *
 * Usage:
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      isExpanded: false,
    };
  }

  /* istanbul ignore next -- @preserve React lifecycle: called internally by React error handling */
  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      isExpanded: false,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error details to Application Insights
    this.setState({ errorInfo });

    // Track to Application Insights
    appInsightsService.trackException(error, {
      component: 'ErrorBoundary',
      componentStack:
        /* istanbul ignore next -- @preserve componentStack always provided by React */
        errorInfo.componentStack ?? '',
    });

    // Also log to console in development
    if (process.env.NEXT_PUBLIC_APP_ENV === 'development') {
      console.error('Error boundary caught:', error, errorInfo);
    }
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      isExpanded: false,
    });
  };

  handleReload = (): void => {
    // Clear any error state and reload the page
    this.handleReset();
    window.location.reload();
  };

  toggleDetails = (): void => {
    this.setState((prev) => ({
      isExpanded: !prev.isExpanded,
    }));
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-secondary-50 to-secondary-100 px-4">
          <div className="w-full max-w-md">
            {/* Error Card */}
            <div className="rounded-2xl border-2 border-danger-200 bg-ivory p-6 shadow-lg shadow-danger-500/10">
              {/* Error Icon */}
              <div className="mb-4 flex justify-center">
                <div className="rounded-full bg-danger-100 p-3">
                  <AlertTriangle className="h-6 w-6 text-danger-600" />
                </div>
              </div>

              {/* Error Title */}
              <h1 className="mb-2 text-center text-xl font-bold text-secondary-900">
                Something went wrong
              </h1>

              {/* Error Description */}
              <p className="mb-6 text-center text-secondary-600">
                We&apos;ve been notified of this issue and are working to resolve it. Please try
                reloading the page.
              </p>

              {/* Error Details (Development) */}
              {process.env.NEXT_PUBLIC_APP_ENV === 'development' && this.state.error && (
                <details className="mb-6 rounded-lg border border-secondary-200 bg-secondary-50 p-3">
                  <summary
                    className="cursor-pointer select-none font-mono text-xs text-secondary-700 hover:text-secondary-900"
                    onClick={this.toggleDetails}
                  >
                    {this.state.isExpanded ? '▼' : '▶'} Error Details
                  </summary>
                  {this.state.isExpanded && (
                    <div className="mt-3 space-y-3 border-t border-secondary-200 pt-3">
                      {/* Error Message */}
                      <div>
                        <p className="mb-1 text-xs font-semibold text-secondary-700">Message:</p>
                        <pre className="max-h-32 overflow-auto rounded bg-secondary-100 p-2 font-mono text-xs text-secondary-900">
                          {
                            /* istanbul ignore next -- @preserve error always has message */
                            this.state.error?.message || 'Unknown error'
                          }
                        </pre>
                      </div>

                      {/* Component Stack */}
                      {this.state.errorInfo?.componentStack && (
                        <div>
                          <p className="mb-1 text-xs font-semibold text-secondary-700">
                            Component Stack:
                          </p>
                          <pre className="max-h-32 overflow-auto rounded bg-secondary-100 p-2 font-mono text-xs text-secondary-900">
                            {this.state.errorInfo.componentStack}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </details>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button onClick={this.handleReset} variant="outline" className="flex-1">
                  Try Again
                </Button>
                <Button onClick={this.handleReload} className="flex-1">
                  Reload Page
                </Button>
              </div>

              {/* Support Text */}
              <p className="mt-4 text-center text-xs text-secondary-500">
                If the issue persists, please contact our{' '}
                <a
                  href="mailto:support@powervisioneap.com"
                  className="font-semibold text-primary-600 underline hover:text-primary-700"
                >
                  support team
                </a>{' '}
                for assistance.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
