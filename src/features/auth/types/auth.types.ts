export type OtpPurpose = 'login' | 'signup' | 'reset';

export interface CredentialsFormValues {
  email: string;
  password: string;
  acceptTerms: boolean;
}

export interface RegisterFormValues {
  name: string;
  contact_number: string;
  email: string;
  password: string;
  password_confirmation: string;
  acceptTerms: boolean;
}

export interface OtpFormValues {
  otp: string;
}

export interface VendorDetails {
  id: number;
  user_id: number;
  vendor_code?: string | null;
  vendor_email?: string | null;
  keypersonname?: string | null;
  keypersoncontact?: string | null;
  keypersonemail?: string | null;
  is_email_verified?: number | boolean;
  is_profile_update?: number | boolean | null;
  payment_done?: boolean | number | null;
  activated_date?: string | null;
}

export interface VendorUser {
  id: number;
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  email: string;
  phone?: string | null;
  status?: number;
  is_active?: number | boolean | null;
  is_block?: number;
  is_profile_update?: number | boolean | null;
  payment_done?: boolean | number | null;
  vendor_details?: VendorDetails | null;
  vendorDetails?: VendorDetails | null;
}

export interface SendLoginOtpPayload {
  email: string;
  password: string;
}

export interface SendLoginOtpResponse {
  masked_email: string;
  expires_in: number;
}

export interface LoginPayload {
  email: string;
  password: string;
  otp: string;
  device_name?: string;
}

export interface LoginResponse {
  token: string;
  token_type: string;
  user: VendorUser;
  is_profile_update?: number | boolean | null;
  payment_done?: boolean | number | null;
}

export interface RegisterPayload {
  name: string;
  email: string;
  contact_number: string;
  password: string;
  password_confirmation: string;
}

export interface RegisterResponse {
  user_id: number;
  email: string;
  masked_email: string;
  expires_in: number;
}

export interface VerifyEmailOtpPayload {
  email: string;
  email_otp: string;
}

export interface VerifyEmailOtpResponse {
  email: string;
  is_email_verified: boolean;
}

export interface ResendOtpPayload {
  email: string;
}

export interface ResendOtpResponse {
  masked_email: string;
  expires_in: number;
}

export interface CheckEmailResponse {
  exists: boolean;
}

export interface MeResponse {
  user: VendorUser;
  is_profile_update?: number | boolean | null;
  payment_done?: boolean | number | null;
}

export interface SendPasswordResetOtpPayload {
  login: string;
  vendor_code?: string;
  new_email?: string;
}

export interface SendPasswordResetOtpResponse {
  email: string;
  masked_email: string;
  expires_in: number;
}

export interface VerifyPasswordResetOtpPayload {
  login: string;
  otp: string;
}

export interface VerifyPasswordResetOtpResponse {
  verified: boolean;
}

export interface ResetPasswordPayload {
  login: string;
  otp: string;
  password: string;
  password_confirmation: string;
}

export interface ResetSessionPayload {
  login: string;
  password: string;
}

export interface ResetSessionResponse {
  revoked_tokens: number;
}

export interface ForgotPasswordStep1FormValues {
  login: string;
  vendor_code: string;
  new_email: string;
}

export interface ResetPasswordStep3FormValues {
  password: string;
  password_confirmation: string;
}

export interface ResetSessionFormValues {
  login: string;
  password: string;
}
