/**
 * Centralized API endpoint definitions matching Laravel `routes/api.php`.
 */
export const endpoints = {
  vendor: {
    sendLoginOtp: '/vendor/login/send-otp',
    login: '/vendor/login',
    register: '/vendor/register',
    verifyOtp: '/vendor/verify-otp',
    resendOtp: '/vendor/resend-otp',
    checkEmail: (email: string) => `/vendor/check-email/${encodeURIComponent(email)}`,
    lookupVendorCode: '/vendor/lookup-vendor-code',
    sendVendorReset: '/vendor/send-vendor-reset',
    resetPasswordSendOtp: '/vendor/reset-password/send-otp',
    resetPasswordVerifyOtp: '/vendor/reset-password/verify-otp',
    resetPassword: '/vendor/reset-password',
    resetSession: '/vendor/reset-session',
    me: '/vendor/me',
    logout: '/vendor/logout',
    dashboard: '/vendor/dashboard',
    dashboardMetrics: '/vendor/dashboard/metrics',
    dashboardCharts: '/vendor/dashboard/charts',
    rfqs: '/vendor/rfqs',
    rfqDetails: '/vendor/rfqs/details',
    profile: '/vendor/profile',
    initiatePayment: '/vendor/profile/initiate-payment',
    profileLookups: '/vendor/profile/lookups',
    states: '/vendor/states',
    unlockOtpRequest: '/vendor/profile/unlock-otp/request',
    unlockOtpVerify: '/vendor/profile/unlock-otp/verify',
    paymentStatus: (orderId: string | number) =>
      `/vendor/profile/payment-status/${encodeURIComponent(String(orderId))}`,
    invoice: (orderId: string | number) =>
      `/vendor/profile/invoice/${encodeURIComponent(String(orderId))}`,
  },
} as const;
