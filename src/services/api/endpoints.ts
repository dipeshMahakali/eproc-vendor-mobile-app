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
    me: '/vendor/me',
    logout: '/vendor/logout',
  },
} as const;
