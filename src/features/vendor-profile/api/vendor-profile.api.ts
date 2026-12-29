import type { ApiResponse } from '@/services/api/api.types';
import { apiClient } from '@/services/api/client';
import { endpoints } from '@/services/api/endpoints';

import type {
  InitiatePaymentResponse,
  PaymentStatusResponse,
  ProfileLookupsResponse,
  ProfileSubmitResponse,
  StatesPaginatedResponse,
  UnlockOtpRequestResponse,
  UnlockOtpVerifyResponse,
  VendorProfileResponse,
} from '../types/vendor-profile.types';

export const vendorProfileApi = {
  async getProfile(): Promise<VendorProfileResponse> {
    const response = await apiClient.get<ApiResponse<VendorProfileResponse>>(
      endpoints.vendor.profile
    );
    return response.data.data;
  },

  async getLookups(): Promise<ProfileLookupsResponse> {
    const response = await apiClient.get<ApiResponse<ProfileLookupsResponse>>(
      endpoints.vendor.profileLookups
    );
    return response.data.data;
  },

  async getStates(params: {
    country_id: string;
    search?: string;
    page?: number;
  }): Promise<StatesPaginatedResponse> {
    const response = await apiClient.get<ApiResponse<StatesPaginatedResponse>>(
      endpoints.vendor.states,
      { params }
    );
    return response.data.data;
  },

  async requestUnlockOtp(): Promise<UnlockOtpRequestResponse> {
    const response = await apiClient.post<ApiResponse<UnlockOtpRequestResponse>>(
      endpoints.vendor.unlockOtpRequest
    );
    return response.data.data;
  },

  async verifyUnlockOtp(profileUpdateOtp: string): Promise<UnlockOtpVerifyResponse> {
    const response = await apiClient.post<ApiResponse<UnlockOtpVerifyResponse>>(
      endpoints.vendor.unlockOtpVerify,
      { profile_update_otp: profileUpdateOtp }
    );
    return response.data.data;
  },

  async submitProfile(formData: FormData): Promise<ProfileSubmitResponse> {
    const response = await apiClient.post<ApiResponse<ProfileSubmitResponse>>(
      endpoints.vendor.profile,
      formData
    );
    return response.data.data;
  },

  async initiatePayment(redirectUrl?: string): Promise<InitiatePaymentResponse> {
    const response = await apiClient.post<ApiResponse<InitiatePaymentResponse>>(
      endpoints.vendor.initiatePayment,
      redirectUrl ? { redirect_url: redirectUrl } : undefined
    );
    return response.data.data;
  },

  async getPaymentStatus(orderId: string | number): Promise<PaymentStatusResponse> {
    const response = await apiClient.get<ApiResponse<PaymentStatusResponse>>(
      endpoints.vendor.paymentStatus(orderId)
    );
    return response.data.data;
  },
};
