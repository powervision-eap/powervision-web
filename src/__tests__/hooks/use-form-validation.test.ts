import { renderHook, act } from '@testing-library/react';
import { useFormValidation } from '@/hooks/use-form-validation';
import { useUIStore } from '@/stores/ui-store';

const initialState = {
  sidebarOpen: false,
  sidebarCollapsed: false,
  activeModal: null,
  modalData: null,
  toasts: [],
  globalLoading: false,
  loadingMessage: null,
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  useUIStore.setState(initialState);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useFormValidation', () => {
  describe('return value', () => {
    it('should return formRef, scrollToFirstError, and onValidationError', () => {
      const { result } = renderHook(() => useFormValidation());

      expect(result.current.formRef).toBeDefined();
      expect(result.current.formRef).toHaveProperty('current');
      expect(typeof result.current.scrollToFirstError).toBe('function');
      expect(typeof result.current.onValidationError).toBe('function');
    });

    it('formRef should be a React ref object (initially null)', () => {
      const { result } = renderHook(() => useFormValidation());
      // formRef.current is null because no DOM element is attached in the test
      expect(result.current.formRef.current).toBeNull();
    });
  });

  describe('onValidationError', () => {
    it('should add an error toast with the standardised message', () => {
      const { result } = renderHook(() => useFormValidation());

      act(() => {
        result.current.onValidationError();
      });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(1);
      expect(toasts[0]?.type).toBe('error');
      expect(toasts[0]?.title).toBe('Missing required fields');
      expect(toasts[0]?.message).toBe(
        'Please fill in all required fields marked with an asterisk.',
      );
    });

    it('should be callable multiple times (e.g. multi-form pages)', () => {
      const { result: hook1 } = renderHook(() => useFormValidation());
      const { result: hook2 } = renderHook(() => useFormValidation());

      act(() => {
        hook1.current.onValidationError();
        hook2.current.onValidationError();
      });

      const toasts = useUIStore.getState().toasts;
      // Both hooks fire independent toasts
      expect(toasts.length).toBeGreaterThanOrEqual(2);
      expect(toasts.every((t) => t.type === 'error')).toBe(true);
    });

    it('should auto-remove toast after default duration (5000ms)', () => {
      const { result } = renderHook(() => useFormValidation());

      act(() => {
        result.current.onValidationError();
      });

      expect(useUIStore.getState().toasts).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(5001);
      });

      expect(useUIStore.getState().toasts).toHaveLength(0);
    });
  });

  describe('scrollToFirstError', () => {
    it('should not throw when formRef has no DOM element attached', () => {
      const { result } = renderHook(() => useFormValidation());

      // No formRef attachment — should be a no-op without throwing
      expect(() => {
        act(() => {
          result.current.scrollToFirstError();
          jest.runAllTimers();
        });
      }).not.toThrow();
    });

    it('should scroll to first aria-invalid element when form is attached', () => {
      const { result } = renderHook(() => useFormValidation());

      // Build a mock form with an invalid input
      const form = document.createElement('form');
      const input = document.createElement('input');
      input.setAttribute('aria-invalid', 'true');
      form.appendChild(input);
      document.body.appendChild(form);

      const mockScrollIntoView = jest.fn();
      input.scrollIntoView = mockScrollIntoView;

      // Manually attach the formRef
      Object.defineProperty(result.current.formRef, 'current', {
        value: form,
        writable: true,
      });

      act(() => {
        result.current.scrollToFirstError();
        jest.runAllTimers();
      });

      expect(mockScrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });

      document.body.removeChild(form);
    });
  });
});
