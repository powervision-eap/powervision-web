import '@testing-library/jest-dom';

// Force auth mode for all tests — middleware tests must verify real auth behaviour.
// NEXT_PUBLIC_DEV_MODE is set to 'true' in .env for local npm run dev convenience,
// but tests should always run against the production code path.
process.env.NEXT_PUBLIC_DEV_MODE = 'false';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => '/dashboard',
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({}),
}));

// Mock ResizeObserver (required by Radix UI primitives in jsdom)
// Mock Element.scrollIntoView (not implemented in jsdom)
if (typeof window !== 'undefined') {
  Element.prototype.scrollIntoView = jest.fn();
}

if (typeof window !== 'undefined' && !window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

// Mock window.matchMedia (only in jsdom environment)
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
}
