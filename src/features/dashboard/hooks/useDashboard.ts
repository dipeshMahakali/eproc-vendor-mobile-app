import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { dashboardApi } from '../api/dashboard.api';
import type {
  DashboardCharts,
  DashboardPayload,
  DashboardRange,
} from '../types/dashboard.types';

export const dashboardQueryKeys = {
  all: ['vendor-dashboard'] as const,
  full: ['vendor-dashboard', 'full'] as const,
  charts: (range: DashboardRange) =>
    ['vendor-dashboard', 'charts', range] as const,
};

/**
 * Coordinates the 3 Laravel dashboard endpoints:
 * - `GET /vendor/dashboard` on initial mount for single-round-trip hydration
 * - `GET /vendor/dashboard/charts?range=...` when switching 7d / 30d / 6m
 * - `GET /vendor/dashboard/metrics` on pull-to-refresh
 */
export function useVendorDashboard(initialRange: DashboardRange = '7d') {
  const queryClient = useQueryClient();
  const [range, setRange] = useState<DashboardRange>(initialRange);
  const [isRefreshingMetrics, setIsRefreshingMetrics] = useState(false);

  const dashboardQuery = useQuery<DashboardPayload>({
    queryKey: dashboardQueryKeys.full,
    queryFn: async () => {
      const data = await dashboardApi.getDashboard(initialRange);
      queryClient.setQueryData(
        dashboardQueryKeys.charts(data.charts.range),
        data.charts
      );
      return data;
    },
    staleTime: 60 * 1000,
  });

  const chartsQuery = useQuery<DashboardCharts>({
    queryKey: dashboardQueryKeys.charts(range),
    queryFn: () => dashboardApi.getCharts(range),
    enabled: Boolean(dashboardQuery.data) && range !== initialRange,
    staleTime: 60 * 1000,
  });

  const activeCharts =
    range === initialRange && !chartsQuery.data
      ? dashboardQuery.data?.charts
      : (chartsQuery.data ?? dashboardQuery.data?.charts);

  const refreshMetrics = useCallback(async () => {
    setIsRefreshingMetrics(true);
    try {
      const bundle = await dashboardApi.getMetrics();
      queryClient.setQueryData<DashboardPayload | undefined>(
        dashboardQueryKeys.full,
        (prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            vendor_summary: bundle.vendor_summary,
            metrics: bundle.metrics,
            closing_soon: bundle.closing_soon,
            recent_activity: bundle.recent_activity,
          };
        }
      );
      return bundle;
    } finally {
      setIsRefreshingMetrics(false);
    }
  }, [queryClient]);

  const changeRange = useCallback((nextRange: DashboardRange) => {
    setRange(nextRange);
  }, []);

  return {
    data: dashboardQuery.data,
    charts: activeCharts,
    range,
    changeRange,
    isLoading: dashboardQuery.isLoading,
    isError: dashboardQuery.isError,
    error: dashboardQuery.error,
    isChartsFetching: chartsQuery.isFetching,
    isRefreshingMetrics,
    refetchAll: dashboardQuery.refetch,
    refreshMetrics,
  };
}
