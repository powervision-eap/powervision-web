import { renderHook, act } from '@testing-library/react';
import { usePagination } from '@/hooks/use-pagination';

describe('usePagination', () => {
  describe('initial state', () => {
    it('should have default page=1 and pageSize=10', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 100 }));

      expect(result.current.page).toBe(1);
      expect(result.current.pageSize).toBe(10);
    });

    it('should use custom initial page and page size', () => {
      const { result } = renderHook(() =>
        usePagination({ totalItems: 100, initialPage: 3, initialPageSize: 25 }),
      );

      expect(result.current.page).toBe(3);
      expect(result.current.pageSize).toBe(25);
    });
  });

  describe('totalPages', () => {
    it('should calculate totalPages correctly', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 100 }));

      expect(result.current.totalPages).toBe(10); // ceil(100/10)
    });

    it('should handle non-divisible total items', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 55, initialPageSize: 10 }));

      expect(result.current.totalPages).toBe(6); // ceil(55/10)
    });

    it('should return 0 totalPages for 0 items', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 0 }));

      expect(result.current.totalPages).toBe(0);
    });
  });

  describe('startIndex and endIndex', () => {
    it('should calculate startIndex and endIndex for first page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      expect(result.current.startIndex).toBe(0); // (1-1)*10
      expect(result.current.endIndex).toBe(10); // min(0+10, 50)
    });

    it('should calculate for middle pages', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50, initialPage: 3 }));

      expect(result.current.startIndex).toBe(20); // (3-1)*10
      expect(result.current.endIndex).toBe(30); // min(20+10, 50)
    });

    it('should cap endIndex at totalItems on last page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 25, initialPage: 3 }));

      expect(result.current.startIndex).toBe(20); // (3-1)*10
      expect(result.current.endIndex).toBe(25); // min(20+10, 25)
    });
  });

  describe('hasNextPage and hasPrevPage', () => {
    it('should have hasNextPage=true on first page with multiple pages', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      expect(result.current.hasNextPage).toBe(true);
      expect(result.current.hasPrevPage).toBe(false);
    });

    it('should have hasPrevPage=true on last page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50, initialPage: 5 }));

      expect(result.current.hasNextPage).toBe(false);
      expect(result.current.hasPrevPage).toBe(true);
    });

    it('should have both false for single page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 5 }));

      expect(result.current.hasNextPage).toBe(false);
      expect(result.current.hasPrevPage).toBe(false);
    });
  });

  describe('setPage', () => {
    it('should set page to valid value', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      act(() => {
        result.current.setPage(3);
      });

      expect(result.current.page).toBe(3);
    });

    it('should clamp page to minimum of 1', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      act(() => {
        result.current.setPage(0);
      });

      expect(result.current.page).toBe(1);
    });

    it('should clamp page to maximum totalPages', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      act(() => {
        result.current.setPage(999);
      });

      expect(result.current.page).toBe(5);
    });
  });

  describe('setPageSize', () => {
    it('should update page size and reset to page 1', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 100, initialPage: 5 }));

      act(() => {
        result.current.setPageSize(25);
      });

      expect(result.current.pageSize).toBe(25);
      expect(result.current.page).toBe(1);
      expect(result.current.totalPages).toBe(4);
    });
  });

  describe('nextPage and prevPage', () => {
    it('should go to next page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(2);
    });

    it('should not go past last page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50, initialPage: 5 }));

      act(() => {
        result.current.nextPage();
      });

      expect(result.current.page).toBe(5);
    });

    it('should go to previous page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50, initialPage: 3 }));

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(2);
    });

    it('should not go before first page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50, initialPage: 1 }));

      act(() => {
        result.current.prevPage();
      });

      expect(result.current.page).toBe(1);
    });
  });

  describe('firstPage and lastPage', () => {
    it('should go to first page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50, initialPage: 4 }));

      act(() => {
        result.current.firstPage();
      });

      expect(result.current.page).toBe(1);
    });

    it('should go to last page', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 50 }));

      act(() => {
        result.current.lastPage();
      });

      expect(result.current.page).toBe(5);
    });
  });

  describe('edge cases', () => {
    it('should handle 0 totalItems', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 0 }));

      expect(result.current.page).toBe(1);
      expect(result.current.totalPages).toBe(0);
      expect(result.current.startIndex).toBe(0);
      expect(result.current.endIndex).toBe(0);
      expect(result.current.hasNextPage).toBe(false);
      expect(result.current.hasPrevPage).toBe(false);
    });

    it('should handle totalItems equal to pageSize', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 10, initialPageSize: 10 }));

      expect(result.current.totalPages).toBe(1);
      expect(result.current.hasNextPage).toBe(false);
      expect(result.current.hasPrevPage).toBe(false);
    });

    it('should handle totalItems less than pageSize', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 3, initialPageSize: 10 }));

      expect(result.current.totalPages).toBe(1);
      expect(result.current.endIndex).toBe(3);
    });

    it('setPage with 0 totalItems uses fallback of 1', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 0 }));

      act(() => {
        result.current.setPage(5);
      });

      // With 0 items, totalPages is 0, fallback is 1
      expect(result.current.page).toBe(1);
    });

    it('lastPage with 0 totalItems uses fallback of 1', () => {
      const { result } = renderHook(() => usePagination({ totalItems: 0 }));

      act(() => {
        result.current.lastPage();
      });

      expect(result.current.page).toBe(1);
    });
  });
});
