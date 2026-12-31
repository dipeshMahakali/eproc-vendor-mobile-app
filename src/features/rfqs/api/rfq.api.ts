import type { ApiResponse } from '@/services/api/api.types';
import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';

import type {
  RfqDetailsPayload,
  RfqDetailsRequest,
  RfqListParams,
  RfqListPayload,
} from '../types/rfq.types';

export const rfqApi = {
  async list(params: RfqListParams = {}): Promise<RfqListPayload> {
    const cleanParams: Record<string, string | number> = {};

    if (params.filter) cleanParams.filter = params.filter;
    if (params.search && params.search.trim().length > 0) {
      cleanParams.search = params.search.trim();
    }
    if (params.sort_by) cleanParams.sort_by = params.sort_by;
    if (params.sort_dir) cleanParams.sort_dir = params.sort_dir;
    if (params.per_page) cleanParams.per_page = params.per_page;
    if (params.page) cleanParams.page = params.page;

    const response = await apiClient.get<ApiResponse<RfqListPayload>>(
      endpoints.vendor.rfqs,
      { params: cleanParams }
    );
    return response.data.data;
  },

  async details(params: RfqDetailsRequest): Promise<RfqDetailsPayload> {
    const response = await apiClient.post<ApiResponse<RfqDetailsPayload>>(
      endpoints.vendor.rfqDetails,
      {
        collective_rfq_number: params.collective_rfq_number,
        mode: params.mode ?? 'view',
      }
    );
    return response.data.data;
  },
};
