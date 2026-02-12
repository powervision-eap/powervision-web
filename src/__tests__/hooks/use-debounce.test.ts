import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '@/hooks/use-debounce';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useDebounce', () => {
  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello'));

    expect(result.current).toBe('hello');
  });

  it('should update value after default delay (300ms)', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value),
      { initialProps: { value: 'initial' } }
    );

    expect(result.current).toBe('initial');

    rerender({ value: 'updated' });

    // Should not update yet
    expect(result.current).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toBe('updated');
  });

  it('should use custom delay', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'initial', delay: 500 } }
    );

    rerender({ value: 'updated', delay: 500 });

    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(result.current).toBe('initial');

    act(() => {
      jest.advanceTimersByTime(200);
    });
    expect(result.current).toBe('updated');
  });

  it('should reset timer on rapid value changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'first' } }
    );

    rerender({ value: 'second' });

    act(() => {
      jest.advanceTimersByTime(200);
    });

    rerender({ value: 'third' });

    act(() => {
      jest.advanceTimersByTime(200);
    });
    // Should still be 'first' because timer restarted
    expect(result.current).toBe('first');

    act(() => {
      jest.advanceTimersByTime(100);
    });
    // Now 300ms after 'third' was set
    expect(result.current).toBe('third');
  });

  it('should clean up on unmount (no update after unmount)', () => {
    const { result, rerender, unmount } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'initial' } }
    );

    rerender({ value: 'updated' });

    unmount();

    // Advancing timers after unmount should not cause errors
    act(() => {
      jest.advanceTimersByTime(300);
    });

    // result.current still holds the last rendered value
    expect(result.current).toBe('initial');
  });

  it('should work with non-string types', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 42 } }
    );

    expect(result.current).toBe(42);

    rerender({ value: 100 });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toBe(100);
  });

  it('should work with object types', () => {
    const initial = { name: 'Alice' };
    const updated = { name: 'Bob' };

    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: initial } }
    );

    expect(result.current).toEqual(initial);

    rerender({ value: updated });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current).toEqual(updated);
  });
});
