import { apiClient } from '@/services/api/client';
import type { ApiResponse } from '@/services/api/api.types';
import { endpoints } from '@/services/api/endpoints';

import type {
  CheckEmailResponse,
  LoginPayload,
  LoginResponse,
  MeResponse,
  RegisterPayload,
  RegisterResponse,
  ResendOtpPayload,
  ResendOtpResponse,
  ResetPasswordPayload,
  ResetSessionPayload,
  ResetSessionResponse,
  SendLoginOtpPayload,
  SendLoginOtpResponse,
  SendPasswordResetOtpPayload,
  SendPasswordResetOtpResponse,
  VerifyEmailOtpPayload,
  VerifyEmailOtpResponse,
  VerifyPasswordResetOtpPayload,
  VerifyPasswordResetOtpResponse,
} from '../types/auth.types';

export const authApi = {
  async checkEmail(email: string): Promise<CheckEmailResponse> {
    const response = await apiClient.get<ApiResponse<CheckEmailResponse>>(
      endpoints.vendor.checkEmail(email)
    );
    return response.data.data;
  },

  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    const response = await apiClient.post<ApiResponse<RegisterResponse>>(
      endpoints.vendor.register,
      payload
    );
    return response.data.data;
  },

  async verifyEmailOtp(payload: VerifyEmailOtpPayload): Promise<VerifyEmailOtpResponse> {
    const response = await apiClient.post<ApiResponse<VerifyEmailOtpResponse>>(
      endpoints.vendor.verifyOtp,
      payload
    );
    return response.data.data;
  },

  async resendEmailOtp(payload: ResendOtpPayload): Promise<ResendOtpResponse> {
    const response = await apiClient.post<ApiResponse<ResendOtpResponse>>(
      endpoints.vendor.resendOtp,
      payload
    );
    return response.data.data;
  },

  async sendLoginOtp(payload: SendLoginOtpPayload): Promise<SendLoginOtpResponse> {
    const response = await apiClient.post<ApiResponse<SendLoginOtpResponse>>(
      endpoints.vendor.sendLoginOtp,
      payload
    );
    return response.data.data;
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>(
      endpoints.vendor.login,
      payload
    );
    return response.data.data;
  },

  async me(): Promise<MeResponse> {
    const response = await apiClient.get<ApiResponse<MeResponse>>(endpoints.vendor.me);
    return response.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post<ApiResponse<null>>(endpoints.vendor.logout);
  },

  async sendPasswordResetOtp(
    payload: SendPasswordResetOtpPayload
  ): Promise<SendPasswordResetOtpResponse> {
    const response = await apiClient.post<ApiResponse<SendPasswordResetOtpResponse>>(
      endpoints.vendor.resetPasswordSendOtp,
      payload
    );
    return response.data.data;
  },

  async verifyPasswordResetOtp(
    payload: VerifyPasswordResetOtpPayload
  ): Promise<VerifyPasswordResetOtpResponse> {
    const response = await apiClient.post<ApiResponse<VerifyPasswordResetOtpResponse>>(
      endpoints.vendor.resetPasswordVerifyOtp,
      payload
    );
    return response.data.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<string> {
    const response = await apiClient.post<ApiResponse<null>>(
      endpoints.vendor.resetPassword,
      payload
    );
    return response.data.message || 'Password reset successfully.';
  },

  async resetSession(payload: ResetSessionPayload): Promise<ResetSessionResponse> {
    const response = await apiClient.post<ApiResponse<ResetSessionResponse>>(
      endpoints.vendor.resetSession,
      payload
    );
    return response.data.data;
  },
} as const;
