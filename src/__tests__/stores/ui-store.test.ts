import { useUIStore, useToast } from '@/stores/ui-store';
import { renderHook, act } from '@testing-library/react';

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

describe('ui-store', () => {
  describe('initial state', () => {
    it('should have correct initial values', () => {
      const state = useUIStore.getState();
      expect(state.sidebarOpen).toBe(false);
      expect(state.sidebarCollapsed).toBe(false);
      expect(state.activeModal).toBeNull();
      expect(state.modalData).toBeNull();
      expect(state.toasts).toEqual([]);
      expect(state.globalLoading).toBe(false);
      expect(state.loadingMessage).toBeNull();
    });
  });

  describe('sidebar', () => {
    it('should toggle sidebar open state', () => {
      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarOpen).toBe(true);

      useUIStore.getState().toggleSidebar();
      expect(useUIStore.getState().sidebarOpen).toBe(false);
    });

    it('should set sidebar open', () => {
      useUIStore.getState().setSidebarOpen(true);
      expect(useUIStore.getState().sidebarOpen).toBe(true);

      useUIStore.getState().setSidebarOpen(false);
      expect(useUIStore.getState().sidebarOpen).toBe(false);
    });

    it('should set sidebar collapsed', () => {
      useUIStore.getState().setSidebarCollapsed(true);
      expect(useUIStore.getState().sidebarCollapsed).toBe(true);

      useUIStore.getState().setSidebarCollapsed(false);
      expect(useUIStore.getState().sidebarCollapsed).toBe(false);
    });
  });

  describe('modal', () => {
    it('should open modal with id', () => {
      useUIStore.getState().openModal('confirm-delete');

      expect(useUIStore.getState().activeModal).toBe('confirm-delete');
      expect(useUIStore.getState().modalData).toBeNull();
    });

    it('should open modal with id and data', () => {
      const data = { userId: '123', name: 'Test' };
      useUIStore.getState().openModal('edit-user', data);

      expect(useUIStore.getState().activeModal).toBe('edit-user');
      expect(useUIStore.getState().modalData).toEqual(data);
    });

    it('should close modal and clear data', () => {
      useUIStore.getState().openModal('test', { foo: 'bar' });
      useUIStore.getState().closeModal();

      expect(useUIStore.getState().activeModal).toBeNull();
      expect(useUIStore.getState().modalData).toBeNull();
    });
  });

  describe('toasts', () => {
    it('should add a toast with generated id', () => {
      useUIStore.getState().addToast({
        type: 'success',
        title: 'Done',
        message: 'Operation completed',
      });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(1);
      expect(toasts[0]!.type).toBe('success');
      expect(toasts[0]!.title).toBe('Done');
      expect(toasts[0]!.message).toBe('Operation completed');
      expect(toasts[0]!.id).toBeDefined();
    });

    it('should auto-remove toast after default duration (5000ms)', () => {
      useUIStore.getState().addToast({
        type: 'info',
        title: 'Info',
      });

      expect(useUIStore.getState().toasts).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(5000);
      });

      expect(useUIStore.getState().toasts).toHaveLength(0);
    });

    it('should not auto-remove toast when duration is 0', () => {
      useUIStore.getState().addToast({
        type: 'error',
        title: 'Persistent',
        duration: 0,
      });

      act(() => {
        jest.advanceTimersByTime(10000);
      });

      expect(useUIStore.getState().toasts).toHaveLength(1);
    });

    it('should remove a specific toast by id', () => {
      useUIStore.getState().addToast({ type: 'info', title: 'First' });
      useUIStore.getState().addToast({ type: 'info', title: 'Second' });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(2);

      useUIStore.getState().removeToast(toasts[0]!.id);

      const remaining = useUIStore.getState().toasts;
      expect(remaining).toHaveLength(1);
      expect(remaining[0]!.title).toBe('Second');
    });

    it('should clear all toasts', () => {
      useUIStore.getState().addToast({ type: 'info', title: 'A' });
      useUIStore.getState().addToast({ type: 'info', title: 'B' });
      useUIStore.getState().addToast({ type: 'info', title: 'C' });

      useUIStore.getState().clearToasts();

      expect(useUIStore.getState().toasts).toHaveLength(0);
    });

    it('should use custom duration for auto-removal', () => {
      useUIStore.getState().addToast({
        type: 'warning',
        title: 'Quick',
        duration: 1000,
      });

      act(() => {
        jest.advanceTimersByTime(999);
      });
      expect(useUIStore.getState().toasts).toHaveLength(1);

      act(() => {
        jest.advanceTimersByTime(1);
      });
      expect(useUIStore.getState().toasts).toHaveLength(0);
    });
  });

  describe('global loading', () => {
    it('should set global loading without message', () => {
      useUIStore.getState().setGlobalLoading(true);

      expect(useUIStore.getState().globalLoading).toBe(true);
      expect(useUIStore.getState().loadingMessage).toBeNull();
    });

    it('should set global loading with message', () => {
      useUIStore.getState().setGlobalLoading(true, 'Saving...');

      expect(useUIStore.getState().globalLoading).toBe(true);
      expect(useUIStore.getState().loadingMessage).toBe('Saving...');
    });

    it('should clear global loading and message', () => {
      useUIStore.getState().setGlobalLoading(true, 'Loading...');
      useUIStore.getState().setGlobalLoading(false);

      expect(useUIStore.getState().globalLoading).toBe(false);
      expect(useUIStore.getState().loadingMessage).toBeNull();
    });
  });

  describe('useToast hook', () => {
    it('should return toast utility functions', () => {
      const { result } = renderHook(() => useToast());

      expect(result.current.addToast).toBeDefined();
      expect(result.current.removeToast).toBeDefined();
      expect(result.current.clearToasts).toBeDefined();
      expect(result.current.success).toBeDefined();
      expect(result.current.error).toBeDefined();
      expect(result.current.warning).toBeDefined();
      expect(result.current.info).toBeDefined();
    });

    it('should add success toast via helper', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.success('Success title', 'Success message');
      });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(1);
      expect(toasts[0]!.type).toBe('success');
      expect(toasts[0]!.title).toBe('Success title');
      expect(toasts[0]!.message).toBe('Success message');
    });

    it('should add error toast via helper', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.error('Error title', 'Error message');
      });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(1);
      expect(toasts[0]!.type).toBe('error');
    });

    it('should add warning toast via helper', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.warning('Warning title');
      });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(1);
      expect(toasts[0]!.type).toBe('warning');
    });

    it('should add info toast via helper', () => {
      const { result } = renderHook(() => useToast());

      act(() => {
        result.current.info('Info title');
      });

      const toasts = useUIStore.getState().toasts;
      expect(toasts).toHaveLength(1);
      expect(toasts[0]!.type).toBe('info');
    });
  });
});
