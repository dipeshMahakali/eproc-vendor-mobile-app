import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { vendorProfileApi } from '../api/vendor-profile.api';

export const VENDOR_PROFILE_QUERY_KEY = ['vendor', 'profile'] as const;
export const VENDOR_LOOKUPS_QUERY_KEY = ['vendor', 'profile', 'lookups'] as const;

export function useVendorProfileQuery() {
  return useQuery({
    queryKey: VENDOR_PROFILE_QUERY_KEY,
    queryFn: () => vendorProfileApi.getProfile(),
  });
}

export function useProfileLookupsQuery() {
  return useQuery({
    queryKey: VENDOR_LOOKUPS_QUERY_KEY,
    queryFn: () => vendorProfileApi.getLookups(),
    staleTime: 1000 * 60 * 30,
  });
}

export function useStatesInfiniteQuery(countryId: string, search: string) {
  return useInfiniteQuery({
    queryKey: ['vendor', 'states', countryId, search],
    enabled: Boolean(countryId),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      vendorProfileApi.getStates({
        country_id: countryId,
        search: search || undefined,
        page: pageParam,
      }),
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination) {
        const current = lastPage.pagination.current_page ?? 1;
        if (lastPage.pagination.has_more) {
          return current + 1;
        }
        return undefined;
      }

      const currentPage =
        lastPage.current_page ?? lastPage.meta?.current_page ?? 1;
      const lastPageNum = lastPage.last_page ?? lastPage.meta?.last_page;

      if (lastPageNum !== undefined) {
        return currentPage < lastPageNum ? currentPage + 1 : undefined;
      }
      if (lastPage.next_page_url) {
        return currentPage + 1;
      }
      return undefined;
    },
  });
}

export function useRequestUnlockOtpMutation() {
  return useMutation({
    mutationFn: () => vendorProfileApi.requestUnlockOtp(),
  });
}

export function useVerifyUnlockOtpMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (otp: string) => vendorProfileApi.verifyUnlockOtp(otp),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VENDOR_PROFILE_QUERY_KEY });
    },
  });
}

export function useSubmitVendorProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => vendorProfileApi.submitProfile(formData),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: VENDOR_PROFILE_QUERY_KEY });
    },
  });
}

export function useInitiatePaymentMutation() {
  return useMutation({
    mutationFn: (redirectUrl?: string) =>
      vendorProfileApi.initiatePayment(redirectUrl),
  });
}

export function usePaymentStatusMutation() {
  return useMutation({
    mutationFn: (orderId: string | number) =>
      vendorProfileApi.getPaymentStatus(orderId),
  });
}
