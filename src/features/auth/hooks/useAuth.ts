import { useMutation, useQueryClient } from '@tanstack/react-query';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { setUnauthorizedHandler } from '@/services/api/client';
import { secureStorage } from '@/services/storage/secure-storage';

import { authApi } from '../api/auth.api';
import type {
  LoginPayload,
  RegisterPayload,
  ResendOtpPayload,
  ResetPasswordPayload,
  ResetSessionPayload,
  SendLoginOtpPayload,
  SendPasswordResetOtpPayload,
  VendorUser,
  VerifyEmailOtpPayload,
  VerifyPasswordResetOtpPayload,
} from '../types/auth.types';

interface AuthContextValue {
  user: VendorUser | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  setSession: (token: string, user: VendorUser) => Promise<void>;
  clearSession: () => Promise<void>;
  refreshUser: () => Promise<VendorUser | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mergeVendorFlags(
  user: VendorUser,
  isProfileUpdate?: number | boolean | null,
  paymentDone?: boolean | number | null
): VendorUser {
  return {
    ...user,
    is_profile_update:
      isProfileUpdate ??
      user.is_profile_update ??
      user.vendor_details?.is_profile_update ??
      user.vendorDetails?.is_profile_update ??
      0,
    payment_done:
      paymentDone ??
      user.payment_done ??
      user.vendor_details?.payment_done ??
      user.vendorDetails?.payment_done ??
      false,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<VendorUser | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const clearSession = useCallback(async () => {
    await secureStorage.clearAuthToken();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const setSession = useCallback(
    async (token: string, nextUser: VendorUser) => {
      await secureStorage.setAuthToken(token);
      setUser(nextUser);
      queryClient.setQueryData(['auth', 'me'], nextUser);
    },
    [queryClient]
  );

  const refreshUser = useCallback(async (): Promise<VendorUser | null> => {
    try {
      const meData = await authApi.me();
      const mergedUser = mergeVendorFlags(
        meData.user,
        meData.is_profile_update,
        meData.payment_done
      );
      setUser(mergedUser);
      queryClient.setQueryData(['auth', 'me'], mergedUser);
      return mergedUser;
    } catch {
      await clearSession();
      return null;
    }
  }, [clearSession, queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const token = await secureStorage.getAuthToken();
        if (!token) {
          return;
        }
        const meData = await authApi.me();
        const mergedUser = mergeVendorFlags(
          meData.user,
          meData.is_profile_update,
          meData.payment_done
        );
        if (active) {
          setUser(mergedUser);
          queryClient.setQueryData(['auth', 'me'], mergedUser);
        }
      } catch {
        await secureStorage.clearAuthToken();
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsHydrated(true);
        }
      }
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, [queryClient]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isHydrated,
      setSession,
      clearSession,
      refreshUser,
    }),
    [user, isHydrated, setSession, clearSession, refreshUser]
  );

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useSession(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useSession must be used within AuthProvider.');
  }
  return ctx;
}

export function useSendLoginOtpMutation() {
  return useMutation({
    mutationFn: (payload: SendLoginOtpPayload) => authApi.sendLoginOtp(payload),
  });
}

export function useLoginMutation() {
  const { setSession } = useSession();

  return useMutation({
    mutationFn: (payload: Omit<LoginPayload, 'device_name'>) =>
      authApi.login({
        ...payload,
        device_name: `eproc-mobile-${Platform.OS}`,
      }),
    onSuccess: async (data) => {
      const mergedUser = mergeVendorFlags(
        data.user,
        data.is_profile_update,
        data.payment_done
      );
      await setSession(data.token, mergedUser);
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
  });
}

export function useVerifyEmailOtpMutation() {
  return useMutation({
    mutationFn: (payload: VerifyEmailOtpPayload) => authApi.verifyEmailOtp(payload),
  });
}

export function useResendEmailOtpMutation() {
  return useMutation({
    mutationFn: (payload: ResendOtpPayload) => authApi.resendEmailOtp(payload),
  });
}

export function useLogoutMutation() {
  const { clearSession } = useSession();

  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout();
      } finally {
        await clearSession();
      }
    },
  });
}

export function useSendPasswordResetOtpMutation() {
  return useMutation({
    mutationFn: (payload: SendPasswordResetOtpPayload) =>
      authApi.sendPasswordResetOtp(payload),
  });
}

export function useVerifyPasswordResetOtpMutation() {
  return useMutation({
    mutationFn: (payload: VerifyPasswordResetOtpPayload) =>
      authApi.verifyPasswordResetOtp(payload),
  });
}

export function useResetPasswordMutation() {
  const { clearSession } = useSession();

  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => authApi.resetPassword(payload),
    onSuccess: async () => {
      await clearSession();
    },
  });
}

export function useResetSessionMutation() {
  const { clearSession } = useSession();

  return useMutation({
    mutationFn: (payload: ResetSessionPayload) => authApi.resetSession(payload),
    onSuccess: async () => {
      await clearSession();
    },
  });
}
