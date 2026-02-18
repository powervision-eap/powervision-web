/* eslint-disable @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment */
import { renderHook } from '@testing-library/react';

const mockInitialize = jest.fn();
const mockTrackPageView = jest.fn();
const mockTrackEvent = jest.fn();
const mockTrackException = jest.fn();
const mockTrackTrace = jest.fn();
const mockTrackAction = jest.fn();
const mockTrackFormSubmission = jest.fn();
const mockTrackApiCall = jest.fn();
const mockTrackNavigation = jest.fn();
const mockIsAvailable = jest.fn().mockReturnValue(true);

jest.mock('@/lib/services/appInsights', () => ({
  appInsightsService: {
    initialize: (...args: any[]) => mockInitialize(...args),
    trackPageView: (...args: any[]) => mockTrackPageView(...args),
    trackEvent: (...args: any[]) => mockTrackEvent(...args),
    trackException: (...args: any[]) => mockTrackException(...args),
    trackTrace: (...args: any[]) => mockTrackTrace(...args),
    trackAction: (...args: any[]) => mockTrackAction(...args),
    trackFormSubmission: (...args: any[]) => mockTrackFormSubmission(...args),
    trackApiCall: (...args: any[]) => mockTrackApiCall(...args),
    trackNavigation: (...args: any[]) => mockTrackNavigation(...args),
    isAvailable: () => mockIsAvailable(),
  },
}));

let mockPathname: string | null = '/dashboard';
jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

import { useAppInsights } from '@/hooks/useAppInsights';

describe('useAppInsights', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPathname = '/dashboard';
  });

  it('initializes on mount', () => {
    renderHook(() => useAppInsights());
    expect(mockInitialize).toHaveBeenCalled();
  });

  it('tracks page view on route change', () => {
    renderHook(() => useAppInsights());
    expect(mockTrackPageView).toHaveBeenCalledWith('/dashboard', expect.any(String));
  });

  it('returns trackEvent function', () => {
    const { result } = renderHook(() => useAppInsights());
    result.current.trackEvent('test', { key: 'value' });
    expect(mockTrackEvent).toHaveBeenCalledWith('test', { key: 'value' }, undefined);
  });

  it('returns trackException function', () => {
    const { result } = renderHook(() => useAppInsights());
    const error = new Error('test');
    result.current.trackException(error, { context: 'test' });
    expect(mockTrackException).toHaveBeenCalledWith(error, { context: 'test' }, undefined);
  });

  it('returns trackTrace function', () => {
    const { result } = renderHook(() => useAppInsights());
    result.current.trackTrace('message', { key: 'val' });
    expect(mockTrackTrace).toHaveBeenCalledWith('message', { key: 'val' }, undefined);
  });

  it('returns trackAction function', () => {
    const { result } = renderHook(() => useAppInsights());
    result.current.trackAction('click_button', 'click', { buttonId: 'save' });
    expect(mockTrackAction).toHaveBeenCalledWith('click_button', 'click', { buttonId: 'save' });
  });

  it('returns trackFormSubmission function', () => {
    const { result } = renderHook(() => useAppInsights());
    result.current.trackFormSubmission('login', true);
    expect(mockTrackFormSubmission).toHaveBeenCalledWith('login', true, undefined);
  });

  it('returns trackApiCall function', () => {
    const { result } = renderHook(() => useAppInsights());
    result.current.trackApiCall('GET', '/api/v1/cases', 150, 200, true);
    expect(mockTrackApiCall).toHaveBeenCalledWith('GET', '/api/v1/cases', 150, 200, true);
  });

  it('returns trackNavigation function', () => {
    const { result } = renderHook(() => useAppInsights());
    result.current.trackNavigation('/a', '/b', 'push');
    expect(mockTrackNavigation).toHaveBeenCalledWith('/a', '/b', 'push');
  });

  it('returns isAvailable', () => {
    const { result } = renderHook(() => useAppInsights());
    expect(result.current.isAvailable).toBe(true);
  });

  it('handles null pathname', () => {
    mockPathname = null;
    renderHook(() => useAppInsights());
    expect(mockTrackPageView).not.toHaveBeenCalled();
  });
});
