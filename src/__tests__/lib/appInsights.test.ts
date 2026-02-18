/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-explicit-any */
import { appInsightsService } from '@/lib/services/appInsights';
import { ApplicationInsights } from '@microsoft/applicationinsights-web';

// Mock Application Insights
jest.mock('@microsoft/applicationinsights-web', () => ({
  ApplicationInsights: jest.fn(() => ({
    loadAppInsights: jest.fn(),
    trackEvent: jest.fn(),
    trackPageView: jest.fn(),
    trackException: jest.fn(),
    trackTrace: jest.fn(),
    setAuthenticatedUserContext: jest.fn(),
    clearAuthenticatedUserContext: jest.fn(),
    startTrackEvent: jest.fn(),
    stopTrackEvent: jest.fn(),
    context: {
      application: { ver: '1.0.0' },
      device: { id: 'test' },
    },
  })),
  SeverityLevel: {
    Verbose: 0,
    Information: 1,
    Warning: 2,
    Error: 3,
    Critical: 4,
  },
}));

describe('AppInsightsService', () => {
  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    // Reset service state
    (appInsightsService as any).appInsights = null;
    (appInsightsService as any).isInitialized = false;
  });

  describe('initialize', () => {
    it('should initialize Application Insights when connection string is provided', () => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';

      const result = appInsightsService.initialize();

      expect(result).toBe(true);
      expect(appInsightsService.isAvailable()).toBe(true);
    });

    it('should return false when connection string is not configured', () => {
      // Reset state for this test
      (appInsightsService as any).appInsights = null;
      (appInsightsService as any).isInitialized = false;
      delete process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING;

      const result = appInsightsService.initialize();

      expect(result).toBe(false);
      expect(appInsightsService.isAvailable()).toBe(false);
    });

    it('should warn in production when no connection string', () => {
      (appInsightsService as any).appInsights = null;
      (appInsightsService as any).isInitialized = false;
      delete process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING;
      process.env.NEXT_PUBLIC_APP_ENV = 'production';

      const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const result = appInsightsService.initialize();

      expect(result).toBe(false);
      expect(warnSpy).toHaveBeenCalledWith(
        'Application Insights connection string not configured in production',
      );

      warnSpy.mockRestore();
      delete process.env.NEXT_PUBLIC_APP_ENV;
    });

    it('should only initialize once', () => {
      // Reset state for this test
      (appInsightsService as any).appInsights = null;
      (appInsightsService as any).isInitialized = false;
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      jest.clearAllMocks();

      // First initialization should return true and set isInitialized
      const result1 = appInsightsService.initialize();
      const callCountAfterFirst = (ApplicationInsights as jest.Mock).mock.calls.length;

      // Second initialization should return true but not create new SDK instance
      const result2 = appInsightsService.initialize();
      const callCountAfterSecond = (ApplicationInsights as jest.Mock).mock.calls.length;

      expect(result1).toBe(true);
      expect(result2).toBe(true);
      expect(callCountAfterFirst).toBe(1);
      expect(callCountAfterSecond).toBe(1); // Should still be 1, not incremented
    });

    it('should handle initialization errors gracefully', () => {
      // Reset state for this test
      (appInsightsService as any).appInsights = null;
      (appInsightsService as any).isInitialized = false;
      jest.clearAllMocks();
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      (ApplicationInsights as jest.Mock).mockImplementationOnce(() => {
        throw new Error('Initialization failed');
      });

      const result = appInsightsService.initialize();

      expect(result).toBe(false);
    });
  });

  describe('isAvailable', () => {
    it('should return false when not initialized', () => {
      expect(appInsightsService.isAvailable()).toBe(false);
    });

    it('should return true after successful initialization', () => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();

      expect(appInsightsService.isAvailable()).toBe(true);
    });
  });

  describe('trackEvent', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track event with properties and measurements', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackEvent('test_event', { key: 'value' }, { duration: 100 });

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'test_event',
        properties: { key: 'value' },
        measurements: { duration: 100 },
      });
    });

    it('should handle tracking when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.trackEvent('test_event');
      }).not.toThrow();
    });

    it('should gracefully handle tracking errors', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.trackEvent = jest.fn(() => {
        throw new Error('Track failed');
      });

      expect(() => {
        appInsightsService.trackEvent('test_event');
      }).not.toThrow();
    });
  });

  describe('trackPageView', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track page view', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackPageView('Test Page', 'http://localhost/test');

      expect(mockAppInsights.trackPageView).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test Page',
          uri: 'http://localhost/test',
        }),
      );
    });

    it('should handle page view errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.trackPageView = jest.fn(() => {
        throw new Error('Track failed');
      });

      expect(() => {
        appInsightsService.trackPageView();
      }).not.toThrow();
    });
  });

  describe('trackException', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track Error instance', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      const error = new Error('Test error');

      appInsightsService.trackException(error);

      expect(mockAppInsights.trackException).toHaveBeenCalledWith(
        expect.objectContaining({
          exception: error,
        }),
      );
    });

    it('should track string error', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackException('Test error message');

      expect(mockAppInsights.trackException).toHaveBeenCalledWith(
        expect.objectContaining({
          exception: expect.any(Error),
        }),
      );
    });

    it('should track exception with custom properties', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      const error = new Error('Test error');

      appInsightsService.trackException(error, { userId: '123', action: 'login' });

      expect(mockAppInsights.trackException).toHaveBeenCalledWith(
        expect.objectContaining({
          properties: expect.objectContaining({
            userId: '123',
            action: 'login',
          }),
        }),
      );
    });

    it('should handle exception tracking errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.trackException = jest.fn(() => {
        throw new Error('Track failed');
      });

      expect(() => {
        appInsightsService.trackException(new Error('Test'));
      }).not.toThrow();
    });
  });

  describe('trackTrace', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track trace message', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackTrace('Test trace message');

      expect(mockAppInsights.trackTrace).toHaveBeenCalledWith({
        message: 'Test trace message',
        severityLevel: expect.any(Number),
        properties: expect.objectContaining({
          timestamp: expect.any(String),
        }),
      });
    });

    it('should track trace with properties', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackTrace('Test message', { context: 'login' });

      expect(mockAppInsights.trackTrace).toHaveBeenCalledWith({
        message: 'Test message',
        severityLevel: expect.any(Number),
        properties: expect.objectContaining({
          context: 'login',
          timestamp: expect.any(String),
        }),
      });
    });

    it('should handle trace tracking errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.trackTrace = jest.fn(() => {
        throw new Error('Trace failed');
      });

      expect(() => {
        appInsightsService.trackTrace('message');
      }).not.toThrow();
    });

    it('should handle tracking when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.trackTrace('message');
      }).not.toThrow();
    });
  });

  describe('trackAction', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track click action', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackAction('submit_button', 'click');

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'action_click',
        properties: expect.objectContaining({
          action: 'submit_button',
        }),
        measurements: undefined,
      });
    });

    it('should track submit action with properties', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackAction('login_form', 'submit', { formId: 'auth' });

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'action_submit',
        properties: expect.objectContaining({
          action: 'login_form',
          formId: 'auth',
        }),
        measurements: undefined,
      });
    });
  });

  describe('setAuthenticatedUserContext', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should set authenticated user context', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.setAuthenticatedUserContext('user123', 'account456');

      expect(mockAppInsights.setAuthenticatedUserContext).toHaveBeenCalledWith(
        'user123',
        'account456',
        true,
      );
    });

    it('should handle missing account ID', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.setAuthenticatedUserContext('user123');

      expect(mockAppInsights.setAuthenticatedUserContext).toHaveBeenCalledWith(
        'user123',
        undefined,
        true,
      );
    });

    it('should handle set user context errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.setAuthenticatedUserContext = jest.fn(() => {
        throw new Error('Set context failed');
      });

      expect(() => {
        appInsightsService.setAuthenticatedUserContext('user123');
      }).not.toThrow();
    });

    it('should handle when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.setAuthenticatedUserContext('user123');
      }).not.toThrow();
    });
  });

  describe('clearAuthenticatedUserContext', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should clear authenticated user context', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.clearAuthenticatedUserContext();

      expect(mockAppInsights.clearAuthenticatedUserContext).toHaveBeenCalled();
    });

    it('should handle clear user context errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.clearAuthenticatedUserContext = jest.fn(() => {
        throw new Error('Clear context failed');
      });

      expect(() => {
        appInsightsService.clearAuthenticatedUserContext();
      }).not.toThrow();
    });

    it('should handle when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.clearAuthenticatedUserContext();
      }).not.toThrow();
    });
  });

  describe('trackApiCall', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track API call with all details', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackApiCall(
        'GET',
        'http://localhost:3001/api/v1/accounts',
        150,
        200,
        true,
      );

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'api_call',
        properties: expect.objectContaining({
          method: 'GET',
          path: '/api/v1/accounts',
          status: '200',
          success: 'true',
        }),
        measurements: { duration: 150 },
      });
    });

    it('should track failed API call', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackApiCall(
        'POST',
        'http://localhost:3001/api/v1/login',
        300,
        401,
        false,
      );

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'api_call',
        properties: expect.objectContaining({
          method: 'POST',
          status: '401',
          success: 'false',
        }),
        measurements: { duration: 300 },
      });
    });
  });

  describe('trackFormSubmission', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track successful form submission', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackFormSubmission('login_form', true);

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'form_submission',
        properties: expect.objectContaining({
          form: 'login_form',
          success: 'true',
          error: 'none',
        }),
        measurements: undefined,
      });
    });

    it('should track failed form submission with error', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackFormSubmission('login_form', false, 'Invalid credentials');

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'form_submission',
        properties: expect.objectContaining({
          form: 'login_form',
          success: 'false',
          error: 'Invalid credentials',
        }),
        measurements: undefined,
      });
    });
  });

  describe('trackNavigation', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should track navigation event', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackNavigation('/dashboard', '/cases', 'push');

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'navigation',
        properties: expect.objectContaining({
          from: '/dashboard',
          to: '/cases',
          type: 'push',
        }),
        measurements: undefined,
      });
    });

    it('should track navigation with default type', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackNavigation('/page1', '/page2');

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'navigation',
        properties: expect.objectContaining({
          from: '/page1',
          to: '/page2',
          type: 'push',
        }),
        measurements: undefined,
      });
    });
  });

  describe('getInstance', () => {
    it('should return null when not initialized', () => {
      expect(appInsightsService.getInstance()).toBeNull();
    });

    it('should return Application Insights instance when initialized', () => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();

      expect(appInsightsService.getInstance()).not.toBeNull();
    });
  });

  describe('startTrackEvent and stopTrackEvent', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should start and stop tracking event', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.startTrackEvent('operation');
      appInsightsService.stopTrackEvent('operation', { result: 'success' });

      expect(mockAppInsights.startTrackEvent).toHaveBeenCalledWith('operation');
      expect(mockAppInsights.stopTrackEvent).toHaveBeenCalledWith(
        'operation',
        { result: 'success' },
        undefined,
      );
    });

    it('should handle start tracking errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.startTrackEvent = jest.fn(() => {
        throw new Error('Start failed');
      });

      expect(() => {
        appInsightsService.startTrackEvent('operation');
      }).not.toThrow();
    });

    it('should handle stop tracking errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.stopTrackEvent = jest.fn(() => {
        throw new Error('Stop failed');
      });

      expect(() => {
        appInsightsService.stopTrackEvent('operation');
      }).not.toThrow();
    });

    it('should handle start when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.startTrackEvent('operation');
      }).not.toThrow();
    });

    it('should handle stop when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.stopTrackEvent('operation');
      }).not.toThrow();
    });

    it('should stop tracking with measurements', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.stopTrackEvent('operation', undefined, { duration: 500 });

      expect(mockAppInsights.stopTrackEvent).toHaveBeenCalledWith('operation', undefined, {
        duration: 500,
      });
    });
  });

  describe('trackApiCall', () => {
    beforeEach(() => {
      process.env.NEXT_PUBLIC_APPINSIGHTS_CONNECTION_STRING = 'test-connection-string';
      appInsightsService.initialize();
    });

    it('should handle API call tracking errors gracefully', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;
      mockAppInsights.trackEvent = jest.fn(() => {
        throw new Error('Track API call failed');
      });

      expect(() => {
        appInsightsService.trackApiCall('GET', 'http://localhost/api/test', 100, 200, true);
      }).not.toThrow();
    });

    it('should handle when not initialized', () => {
      (appInsightsService as any).appInsights = null;

      expect(() => {
        appInsightsService.trackApiCall('GET', 'http://localhost/api/test', 100, 200, true);
      }).not.toThrow();
    });

    it('should handle missing status and success', () => {
      const mockAppInsights = (appInsightsService as any).appInsights;

      appInsightsService.trackApiCall('GET', 'http://localhost/api/test', 100);

      expect(mockAppInsights.trackEvent).toHaveBeenCalledWith({
        name: 'api_call',
        properties: expect.objectContaining({
          method: 'GET',
          status: 'unknown',
          success: 'unknown',
        }),
        measurements: { duration: 100 },
      });
    });
  });
});
