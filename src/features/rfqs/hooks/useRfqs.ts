import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { rfqApi } from '../api/rfq.api';
import type {
  RfqDetailsMode,
  RfqFilterTab,
  RfqItem,
  RfqSortBy,
  RfqSortDir,
} from '../types/rfq.types';

export interface UseVendorRfqsOptions {
  filter: RfqFilterTab;
  search: string;
  sortBy: RfqSortBy;
  sortDir: RfqSortDir;
  perPage?: number;
}

export const rfqQueryKeys = {
  all: ['vendor-rfqs'] as const,
  list: (options: UseVendorRfqsOptions) =>
    [
      'vendor-rfqs',
      'list',
      options.filter,
      options.search,
      options.sortBy,
      options.sortDir,
      options.perPage ?? 5,
    ] as const,
  details: (collectiveRfqNumber: string, mode: RfqDetailsMode) =>
    ['vendor-rfqs', 'details', collectiveRfqNumber, mode] as const,
};

export function useRfqDetails(
  collectiveRfqNumber: string,
  mode: RfqDetailsMode = 'view',
  enabled = true
) {
  return useQuery({
    queryKey: rfqQueryKeys.details(collectiveRfqNumber, mode),
    queryFn: () =>
      rfqApi.details({
        collective_rfq_number: collectiveRfqNumber,
        mode,
      }),
    enabled: enabled && collectiveRfqNumber.trim().length > 0,
    staleTime: 15 * 1000,
  });
}

export function useVendorRfqs(options: UseVendorRfqsOptions) {
  const perPage = options.perPage ?? 5;

  const query = useInfiniteQuery({
    queryKey: rfqQueryKeys.list({ ...options, perPage }),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      rfqApi.list({
        filter: options.filter,
        search: options.search,
        sort_by: options.sortBy,
        sort_dir: options.sortDir,
        per_page: perPage,
        page: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      const { current_page, last_page } = lastPage.pagination;
      return current_page < last_page ? current_page + 1 : undefined;
    },
    staleTime: 30 * 1000,
  });

  const items: RfqItem[] = useMemo(() => {
    if (!query.data?.pages) return [];
    const seen = new Set<number>();
    const merged: RfqItem[] = [];
    for (const page of query.data.pages) {
      for (const item of page.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
    }
    return merged;
  }, [query.data]);

  const totalCount = query.data?.pages[0]?.pagination.total ?? 0;

  return {
    items,
    totalCount,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isRefetching: query.isRefetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: query.hasNextPage,
    isError: query.isError,
    error: query.error,
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
}
