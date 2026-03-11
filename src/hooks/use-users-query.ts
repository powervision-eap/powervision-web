'use client';

import { useQuery } from '@tanstack/react-query';
import { usersService } from '@/lib/services';
import type { UsersListParams } from '@/lib/api';

export function useUsersQuery(params?: UsersListParams) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: ({ signal }) => usersService.list(params, signal).then((res) => res.data),
  });
}
