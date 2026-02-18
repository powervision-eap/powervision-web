import { renderHook, act } from '@testing-library/react';
import { useMediaQuery, useIsMobile, useIsTablet, useIsDesktop } from '@/hooks/use-media-query';

type MediaQueryListener = (event: { matches: boolean }) => void;

function createMockMatchMedia(matches: boolean) {
  const listeners: MediaQueryListener[] = [];

  const mql = {
    matches,
    media: '',
    onchange: null,
    addListener: jest.fn((cb: MediaQueryListener) => listeners.push(cb)),
    removeListener: jest.fn((cb: MediaQueryListener) => {
      const idx = listeners.indexOf(cb);
      if (idx > -1) listeners.splice(idx, 1);
    }),
    addEventListener: jest.fn((event: string, cb: MediaQueryListener) => {
      if (event === 'change') listeners.push(cb);
    }),
    removeEventListener: jest.fn((event: string, cb: MediaQueryListener) => {
      if (event === 'change') {
        const idx = listeners.indexOf(cb);
        if (idx > -1) listeners.splice(idx, 1);
      }
    }),
    dispatchEvent: jest.fn(),
    _listeners: listeners,
    _fireChange(newMatches: boolean) {
      mql.matches = newMatches;
      listeners.forEach((cb) => cb({ matches: newMatches }));
    },
  };

  return mql;
}

describe('useMediaQuery', () => {
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(() => {
    originalMatchMedia = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('should return false initially', () => {
    const mockMql = createMockMatchMedia(false);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { result } = renderHook(() => useMediaQuery('(min-width: 1024px)'));

    expect(result.current).toBe(false);
  });

  it('should return true when media query matches', () => {
    const mockMql = createMockMatchMedia(true);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { result } = renderHook(() => useMediaQuery('(min-width: 1024px)'));

    expect(result.current).toBe(true);
  });

  it('should update when matchMedia event fires', () => {
    const mockMql = createMockMatchMedia(false);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { result } = renderHook(() => useMediaQuery('(min-width: 1024px)'));

    expect(result.current).toBe(false);

    act(() => {
      mockMql._fireChange(true);
    });

    expect(result.current).toBe(true);
  });

  it('should clean up listener on unmount', () => {
    const mockMql = createMockMatchMedia(false);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { unmount } = renderHook(() => useMediaQuery('(min-width: 1024px)'));

    unmount();

    // Should have called removeEventListener or removeListener
    const removeCalled =
      mockMql.removeEventListener.mock.calls.length > 0 ||
      mockMql.removeListener.mock.calls.length > 0;
    expect(removeCalled).toBe(true);
  });

  it('should pass the correct query string', () => {
    const mockMql = createMockMatchMedia(false);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    renderHook(() => useMediaQuery('(max-width: 639px)'));

    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 639px)');
  });

  it('should handle SSR (no window) gracefully', () => {
    const origWindow = globalThis.window;
    // @ts-expect-error Testing SSR
    delete globalThis.window;

    const { result } = renderHook(() => useMediaQuery('(min-width: 1024px)'));
    expect(result.current).toBe(false);

    globalThis.window = origWindow;
  });
});

describe('useIsMobile', () => {
  it('should use max-width: 639px query', () => {
    const mockMql = createMockMatchMedia(true);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { result } = renderHook(() => useIsMobile());

    expect(window.matchMedia).toHaveBeenCalledWith('(max-width: 639px)');
    expect(result.current).toBe(true);
  });
});

describe('useIsTablet', () => {
  it('should use min-width: 640px and max-width: 1023px query', () => {
    const mockMql = createMockMatchMedia(true);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { result } = renderHook(() => useIsTablet());

    expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 640px) and (max-width: 1023px)');
    expect(result.current).toBe(true);
  });
});

describe('useIsDesktop', () => {
  it('should use min-width: 1024px query', () => {
    const mockMql = createMockMatchMedia(true);
    window.matchMedia = jest.fn().mockReturnValue(mockMql);

    const { result } = renderHook(() => useIsDesktop());

    expect(window.matchMedia).toHaveBeenCalledWith('(min-width: 1024px)');
    expect(result.current).toBe(true);
  });
});
