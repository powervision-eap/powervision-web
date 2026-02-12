import {
  useAuth,
  useDebounce,
  useLocalStorage,
  useMediaQuery,
  usePagination,
} from '@/hooks';

describe('hooks barrel exports', () => {
  it('exports useAuth hook', () => {
    expect(useAuth).toBeDefined();
    expect(typeof useAuth).toBe('function');
  });

  it('exports useDebounce hook', () => {
    expect(useDebounce).toBeDefined();
    expect(typeof useDebounce).toBe('function');
  });

  it('exports useLocalStorage hook', () => {
    expect(useLocalStorage).toBeDefined();
    expect(typeof useLocalStorage).toBe('function');
  });

  it('exports useMediaQuery hook', () => {
    expect(useMediaQuery).toBeDefined();
    expect(typeof useMediaQuery).toBe('function');
  });

  it('exports usePagination hook', () => {
    expect(usePagination).toBeDefined();
    expect(typeof usePagination).toBe('function');
  });
});
