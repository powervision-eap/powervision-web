import { renderHook } from '@testing-library/react';
import { useUsersQuery } from '@/hooks/use-users-query';

// ── Mock TanStack Query ───────────────────────────────────────────────────────

jest.mock('@tanstack/react-query', () => ({
  useQuery: jest.fn(),
}));

import { useQuery } from '@tanstack/react-query';
const mockUseQuery = useQuery as jest.Mock;

// ── Mock usersService ─────────────────────────────────────────────────────────

jest.mock('@/lib/services', () => ({
  usersService: {
    list: jest.fn(),
  },
}));

import { usersService } from '@/lib/services';
const mockUsersService = usersService as jest.Mocked<typeof usersService>;

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('useUsersQuery', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls useQuery with correct queryKey when no params provided', () => {
    mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });

    renderHook(() => useUsersQuery());

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['users', undefined],
      }),
    );
  });

  it('calls useQuery with correct queryKey when params are provided', () => {
    mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });
    const params = { page: 1, limit: 20, search: 'test' };

    renderHook(() => useUsersQuery(params));

    expect(mockUseQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ['users', params],
      }),
    );
  });

  it('queryFn calls usersService.list and unwraps .data', async () => {
    const mockData = { data: [], meta: { total: 0, page: 1, limit: 10, totalPages: 1 } };
    mockUsersService.list.mockResolvedValue({ data: mockData } as never);

    let capturedQueryFn!: (ctx: { signal: AbortSignal }) => Promise<unknown>;

    mockUseQuery.mockImplementation((options: { queryFn: typeof capturedQueryFn }) => {
      capturedQueryFn = options.queryFn;
      return { data: undefined };
    });

    renderHook(() => useUsersQuery());

    const signal = new AbortController().signal;
    const result = await capturedQueryFn({ signal });

    expect(mockUsersService.list).toHaveBeenCalledWith(undefined, signal);
    expect(result).toEqual(mockData);
  });

  it('returns result from useQuery', () => {
    const mockResult = { data: { data: [], meta: {} }, isLoading: false, isError: false };
    mockUseQuery.mockReturnValue(mockResult);

    const { result } = renderHook(() => useUsersQuery());

    expect(result.current).toEqual(mockResult);
  });
});
