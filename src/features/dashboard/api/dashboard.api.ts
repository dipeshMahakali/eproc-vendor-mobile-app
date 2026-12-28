import type { ApiResponse } from '@/services/api/api.types';
import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';

import type {
  DashboardCharts,
  DashboardMetricsBundle,
  DashboardPayload,
  DashboardRange,
} from '../types/dashboard.types';

export const dashboardApi = {
  async getDashboard(range: DashboardRange = '7d'): Promise<DashboardPayload> {
    const response = await apiClient.get<ApiResponse<DashboardPayload>>(
      endpoints.vendor.dashboard,
      { params: { range } }
    );
    return response.data.data;
  },

  async getMetrics(): Promise<DashboardMetricsBundle> {
    const response = await apiClient.get<ApiResponse<DashboardMetricsBundle>>(
      endpoints.vendor.dashboardMetrics
    );
    return response.data.data;
  },

  async getCharts(range: DashboardRange = '7d'): Promise<DashboardCharts> {
    const response = await apiClient.get<ApiResponse<DashboardCharts>>(
      endpoints.vendor.dashboardCharts,
      { params: { range } }
    );
    return response.data.data;
  },
};
