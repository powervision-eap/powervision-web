import { renderHook } from '@testing-library/react';
import { formatRefValue, useReferenceLabels } from '@/hooks/use-reference-labels';

// ── Mock TanStack Query ───────────────────────────────────────────────────────

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
}));

import { useQuery } from '@tanstack/react-query';
const mockUseQuery = useQuery as jest.Mock;

// ── formatRefValue ────────────────────────────────────────────────────────────

describe('formatRefValue', () => {
  it('capitalises a single word', () => {
    expect(formatRefValue('anxiety')).toBe('Anxiety');
  });

  it('converts snake_case to Title Case', () => {
    expect(formatRefValue('grief_counseling')).toBe('Grief Counseling');
  });

  it('handles multi-word snake_case', () => {
    expect(formatRefValue('full_time_employment')).toBe('Full Time Employment');
  });

  it('passes through already-capitalised single word', () => {
    expect(formatRefValue('Stress')).toBe('Stress');
  });

  it('returns empty string for empty input', () => {
    expect(formatRefValue('')).toBe('');
  });
});

// ── useReferenceLabels ────────────────────────────────────────────────────────

describe('useReferenceLabels', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns isReady=false and empty items when query has no data', () => {
    mockUseQuery.mockReturnValue({ data: undefined });

    const { result } = renderHook(() => useReferenceLabels('specialization'));

    expect(result.current.isReady).toBe(false);
    expect(result.current.items).toEqual([]);
  });

  it('calls useQuery with correct queryKey and staleTime', () => {
    mockUseQuery.mockReturnValue({ data: undefined });

    renderHook(() => useReferenceLabels('employment_type'));

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['reference-data', 'employment_type'],
        staleTime: 600_000, // 10 minutes
      }),
    );
  });

  it('resolve() returns API label when item is loaded', () => {
    mockUseQuery.mockReturnValue({
      data: {
        data: {
          data: [
            { value: 'grief_counseling', label: 'Grief Counseling' },
            { value: 'anxiety', label: 'Anxiety Disorders' },
          ],
        },
      },
    });

    const { result } = renderHook(() => useReferenceLabels('specialization'));

    expect(result.current.resolve('grief_counseling')).toBe('Grief Counseling');
    expect(result.current.resolve('anxiety')).toBe('Anxiety Disorders');
  });

  it('resolve() falls back to formatRefValue when value is not in map', () => {
    mockUseQuery.mockReturnValue({
      data: {
        data: {
          data: [{ value: 'anxiety', label: 'Anxiety Disorders' }],
        },
      },
    });

    const { result } = renderHook(() => useReferenceLabels('specialization'));

    // 'grief_counseling' not in API response → fallback
    expect(result.current.resolve('grief_counseling')).toBe('Grief Counseling');
  });

  it('resolveAll() maps an array of value keys to labels', () => {
    mockUseQuery.mockReturnValue({
      data: {
        data: {
          data: [
            { value: 'anxiety', label: 'Anxiety Disorders' },
            { value: 'stress', label: 'Stress Management' },
          ],
        },
      },
    });

    const { result } = renderHook(() => useReferenceLabels('specialization'));

    expect(result.current.resolveAll(['anxiety', 'stress', 'unknown_key'])).toEqual([
      'Anxiety Disorders',
      'Stress Management',
      'Unknown Key', // fallback via formatRefValue
    ]);
  });

  it('returns isReady=true when items are loaded', () => {
    mockUseQuery.mockReturnValue({
      data: {
        data: {
          data: [{ value: 'anxiety', label: 'Anxiety Disorders' }],
        },
      },
    });

    const { result } = renderHook(() => useReferenceLabels('specialization'));

    expect(result.current.isReady).toBe(true);
    expect(result.current.items).toHaveLength(1);
  });

  it('returns isReady=false and uses fallback when query fails (no data)', () => {
    mockUseQuery.mockReturnValue({ data: undefined });

    const { result } = renderHook(() => useReferenceLabels('specialization'));

    expect(result.current.isReady).toBe(false);
    // Fallback still works
    expect(result.current.resolve('grief_counseling')).toBe('Grief Counseling');
  });
});
